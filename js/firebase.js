import { drawPotionPackItems, potionPackById } from "./potionPacks.js?v=20261217-10";
import { alexSpeedrunUpdate, alexTimeBoards } from "./alexSpeedrunState.js?v=20261118-20";
import { consumePotion, equipmentById } from "./equipment.js?v=20261217-10";
import { isPresent, onlinePresenceIds, presenceTtlMs } from "./presenceActivity.js?v=20261202-5";

const ACCOUNTS_KEY = "udowodnij_prototype_accounts_v1";
const SESSION_KEY = "udowodnij_session_v1";
const LOCAL_ROOMS_KEY = "udowodnij_local_rooms_v1";
const MODERATION_KEY = "udowodnij_moderation_v1";
const WOULD_YOU_RATHER_VOTES_KEY = "udowodnij_would_you_rather_votes_v1";
const WOULD_YOU_RATHER_ANSWERS_KEY = "udowodnij_would_you_rather_answers_v1";
const LOCAL_PRESENCE_KEY = "udowodnij_local_presence_v1";
const LOCAL_HONOR_KEY = "udowodnij_honor_votes_v1";
const HONOR_TYPE_IDS = new Set(["nicePlayer", "goodOpponent", "greatHost", "notVerySmart", "poorSport"]);
const LOCAL_SITE_STATS_KEY = "udowodnij_site_stats_v1";
const SITE_STAT_EVENT_TYPES = new Set(["gameFinished", "roomCreated", "userRegistered", "coinsEarned", "onlinePeak"]);
const POPULARITY_SOLO_METRICS = ["views", "listeners", "artistListeners"];
const POPULARITY_SOLO_REGIONS = ["global", "polish"];
let remoteAuth;
let firebaseAuthApi;
let remoteDatabase;
let firebaseDatabaseApi;
let remoteFunctions;
let firebaseFunctionsApi;
let remoteFunctionsUnavailable = false;
let getStatsIdentity;
let statsIdentity;
let serverTimeOffset = 0;
let localPresenceTimer;
let remotePresenceStop = () => {};

const clientPresenceId = () => {
  let id = sessionStorage.getItem("udowodnij_presence_client");
  if (!id) { id = `tab_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; sessionStorage.setItem("udowodnij_presence_client", id); }
  return id;
};

export function nickToEmail(nick) {
  return `${nick}@udowodnij.local`;
}

export async function initFirebaseAuth() {
  const config = window.__UDOWODNIJ_FIREBASE_CONFIG__;
  if (!config?.apiKey) return false;
  const [{ initializeApp }, authApi, databaseApi, functionsApi] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js"),
  ]);
  firebaseAuthApi = authApi;
  firebaseDatabaseApi = databaseApi;
  firebaseFunctionsApi = functionsApi;
  const app = initializeApp(config);
  remoteAuth = authApi.getAuth(app);
  if (remoteAuth.authStateReady) await remoteAuth.authStateReady();
  if (config.databaseURL) {
    remoteDatabase = databaseApi.getDatabase(app);
    databaseApi.onValue(databaseApi.ref(remoteDatabase, ".info/serverTimeOffset"), snapshot => {
      serverTimeOffset = Number(snapshot.val()) || 0;
    });
    // A separate Firebase app keeps guest stats independent of the game's sign-in session.
    getStatsIdentity = async () => {
      const statsApp = initializeApp(config, "site-statistics");
      const auth = authApi.getAuth(statsApp);
      if (auth.authStateReady) await auth.authStateReady();
      const user = auth.currentUser || (await authApi.signInAnonymously(auth)).user;
      return { uid:user.uid, database:databaseApi.getDatabase(statsApp) };
    };
    void flushSoloSiteEvents();
    window.addEventListener("online", flushSoloSiteEvents);
  }
  remoteFunctions = functionsApi.getFunctions(app);
  return true;
}

export function serverNow() {
  return Date.now() + serverTimeOffset;
}

export async function authenticateNick(nick, password, { create = true } = {}) {
  const email = nickToEmail(nick);
  if (!remoteAuth) return { uid: nick, email, provider: "local" };
  try {
    const credentials = await firebaseAuthApi.signInWithEmailAndPassword(remoteAuth, email, password);
    return { uid: credentials.user.uid, email, provider: "firebase" };
  } catch (error) {
    if (!create || !["auth/invalid-credential", "auth/user-not-found"].includes(error.code)) throw error;
    const credentials = await firebaseAuthApi.createUserWithEmailAndPassword(remoteAuth, email, password);
    return { uid: credentials.user.uid, email, provider: "firebase" };
  }
}

export async function authenticateGuest() {
  if (!remoteAuth) return { uid:`guest_${Date.now()}`, provider:"local" };
  if(remoteAuth.currentUser?.isAnonymous)return { uid:remoteAuth.currentUser.uid, provider:"firebase-anonymous" };
  const credentials=await firebaseAuthApi.signInAnonymously(remoteAuth);
  return { uid:credentials.user.uid, provider:"firebase-anonymous" };
}

export async function upgradeGuestAuth(guestId, nick, password) {
  const email = nickToEmail(nick);
  if (!remoteAuth || !remoteDatabase) {
    if (window.__UDOWODNIJ_FIREBASE_CONFIG__?.apiKey) throw new Error("Backend unavailable");
    return { uid:nick, email, provider:"local" };
  }
  const user = remoteAuth.currentUser;
  if (user?.uid !== guestId) throw new Error("Guest session changed");
  if (user.isAnonymous) {
    const credential = firebaseAuthApi.EmailAuthProvider.credential(email, password);
    const linked = await firebaseAuthApi.linkWithCredential(user, credential);
    return { uid:linked.user.uid, email, provider:"firebase" };
  }
  if (user.email?.toLowerCase() !== email.toLowerCase()) throw new Error("Guest already upgraded");
  const signedIn = await firebaseAuthApi.signInWithEmailAndPassword(remoteAuth, email, password);
  return { uid:signedIn.user.uid, email, provider:"firebase" };
}

export function getFirebaseSession() {
  return remoteAuth?.currentUser ? { uid:remoteAuth.currentUser.uid, email:remoteAuth.currentUser.email || "", isAnonymous:Boolean(remoteAuth.currentUser.isAnonymous) } : null;
}

export function getFirebaseIdToken() {
  return remoteAuth?.currentUser?.getIdToken();
}

export async function updateAuthPassword(password) {
  if (remoteAuth?.currentUser) await firebaseAuthApi.updatePassword(remoteAuth.currentUser, password);
}

export async function logoutAuth() {
  if (remoteAuth) await firebaseAuthApi.signOut(remoteAuth);
}

export function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}");
  } catch {
    return {};
  }
}

let lastAccountsSnapshot = null;
export function saveAccounts(accounts) {
  const snapshot = JSON.stringify(accounts);
  if (snapshot === lastAccountsSnapshot) return false;
  localStorage.setItem(ACCOUNTS_KEY, snapshot);
  lastAccountsSnapshot = snapshot;
  return true;
}
export function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "{}"); } catch { return {}; }
}
export function saveSession(session) { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); }
export function clearSession() { localStorage.removeItem(SESSION_KEY); }
const canUseRemote = () => Boolean(remoteDatabase && remoteAuth?.currentUser);
export function hasOnlineBackend() { return canUseRemote(); }

export function loadSiteStats() {
  const data = readLocal(LOCAL_SITE_STATS_KEY);
  const accounts = readLocal(ACCOUNTS_KEY);
  const localRegistered = Object.values(accounts).filter(account => account && !account.nickOnly).length;
  return { gamesPlayed:0, roomsCreated:0, registeredUsers:localRegistered, coinsEarned:0, playedMinutes:0, peakOnline:0, modeCounts:{}, ...data, registeredUsers:Math.max(localRegistered, Number(data.registeredUsers) || 0) };
}

export function aggregateSiteStatEvents(events = {}) {
  const stats = { gamesPlayed:0, roomsCreated:0, registeredUsers:0, coinsEarned:0, playedMinutes:0, peakOnline:0, modeCounts:{} };
  const solo = {gamesPlayed:0, playedMinutes:0, modeCounts:{}};
  const soloIds = new Set();
  Object.values(events || {}).forEach(userEvents => Object.values(userEvents || {}).forEach(event => {
    if (!SITE_STAT_EVENT_TYPES.has(event?.type)) return;
    if (event.type === "gameFinished") {
      const modeId = String(event.modeId || "unknown").slice(0, 80);
      const isSolo = String(event.eventId || "").startsWith(`solo:${modeId}:`);
      if (isSolo && soloIds.has(event.eventId)) return;
      if (isSolo) soloIds.add(event.eventId);
      const total = isSolo ? solo : stats;
      total.gamesPlayed += 1;
      total.playedMinutes += Math.max(0, Number(event.minutes) || 0);
      total.modeCounts[modeId] = (Number(total.modeCounts[modeId]) || 0) + 1;
    }
    if (event.type === "roomCreated") stats.roomsCreated += 1;
    if (event.type === "userRegistered") stats.registeredUsers += 1;
    if (event.type === "coinsEarned") stats.coinsEarned += Math.max(0, Number(event.amount) || 0);
    if (event.type === "onlinePeak") stats.peakOnline = Math.max(stats.peakOnline, Number(event.value) || 0);
  }));
  return {stats, solo};
}

export function mergeSiteStats(globalStats = {}, eventStats = {}, solo = {}) {
  const counters = ["gamesPlayed", "roomsCreated", "registeredUsers", "coinsEarned", "playedMinutes", "peakOnline"];
  const stats = { ...globalStats, ...eventStats };
  counters.forEach(key => {
    stats[key] = Math.max(Number(globalStats[key]) || 0, Number(eventStats[key]) || 0);
  });
  stats.modeCounts = { ...(globalStats.modeCounts || {}), ...(eventStats.modeCounts || {}) };
  Object.keys(globalStats.modeCounts || {}).forEach(modeId => {
    stats.modeCounts[modeId] = Math.max(Number(globalStats.modeCounts[modeId]) || 0, Number(eventStats.modeCounts?.[modeId]) || 0);
  });
  Object.keys(eventStats.modeCounts || {}).forEach(modeId => {
    stats.modeCounts[modeId] = Math.max(Number(globalStats.modeCounts?.[modeId]) || 0, Number(eventStats.modeCounts[modeId]) || 0);
  });
  stats.gamesPlayed += Number(solo.gamesPlayed) || 0;
  stats.playedMinutes += Number(solo.playedMinutes) || 0;
  for (const [modeId, count] of Object.entries(solo.modeCounts || {})) {
    stats.modeCounts[modeId] = (Number(stats.modeCounts[modeId]) || 0) + count;
  }
  return stats;
}

export function subscribeSiteStats(callback) {
  if (remoteDatabase) {
    const globalRef = firebaseDatabaseApi.ref(remoteDatabase, "siteStats/global");
    let eventStats = {};
    let soloStats = {};
    let globalStats = {};
    let registeredUsers = 0;
    let profilesLoadedAt = 0;
    let profilesRequest = null;
    let emitSequence = 0;
    let disposed = false;
    let stopEvents = () => {};
    const refreshRegisteredUsers = async database => {
      if (profilesLoadedAt && Date.now() - profilesLoadedAt < 60000) return;
      if (!profilesRequest) profilesRequest = firebaseDatabaseApi.get(firebaseDatabaseApi.ref(database, "publicProfiles"))
        .then(snapshot => { registeredUsers = Object.values(snapshot.val() || {}).filter(profile => profile && !profile.nickOnly).length; profilesLoadedAt = Date.now(); })
        .catch(() => { profilesLoadedAt = Date.now(); })
        .finally(() => { profilesRequest = null; });
      await profilesRequest;
    };
    const emit = async database => {
      const sequence = ++emitSequence;
      const stats = mergeSiteStats(globalStats, eventStats, soloStats);
      if (database) await refreshRegisteredUsers(database);
      if (disposed || sequence !== emitSequence) return;
      stats.registeredUsers = Math.max(Number(stats.registeredUsers) || 0, registeredUsers);
      callback(stats);
    };
    let statsDatabase;
    const stopGlobal = firebaseDatabaseApi.onValue(globalRef, snapshot => { globalStats = snapshot.val() || {}; void emit(statsDatabase); }, () => void emit(statsDatabase));
    const identity = siteStatsIdentity().catch(() => canUseRemote() ? {database:remoteDatabase} : null);
    void identity.then(connection => {
      if (disposed || !connection) return;
      statsDatabase = connection.database;
      const eventsRef = firebaseDatabaseApi.ref(statsDatabase, "siteStatEvents");
      stopEvents = firebaseDatabaseApi.onValue(eventsRef, snapshot => {
        ({stats:eventStats, solo:soloStats} = aggregateSiteStatEvents(snapshot.val()));
        void emit(statsDatabase);
      }, () => void emit(statsDatabase));
    }).catch(() => {});
    return () => { disposed = true; stopEvents(); stopGlobal(); };
  }
  const emit = () => callback(loadSiteStats());
  window.addEventListener("storage", emit);
  return () => window.removeEventListener("storage", emit);
}

function siteStatsIdentity() {
  if (!getStatsIdentity) return Promise.resolve(null);
  statsIdentity ||= getStatsIdentity().catch(error => { statsIdentity = null; throw error; });
  return statsIdentity;
}

const SOLO_EVENT_PREFIX = "udowodnij_solo_event:";
const pendingSoloEvents = new Map();
let flushSoloEvents;

export function recordSoloSiteEvent(event) {
  if (!event || pendingSoloEvents.has(event.eventId)) return;
  pendingSoloEvents.set(event.eventId, event);
  try { localStorage.setItem(SOLO_EVENT_PREFIX + event.eventId, JSON.stringify(event)); } catch {}
  void flushSoloSiteEvents();
}

function flushSoloSiteEvents() {
  if (!getStatsIdentity || flushSoloEvents || navigator.onLine === false) return flushSoloEvents;
  flushSoloEvents = (async () => {
    try {
      for (const key of Object.keys(localStorage).filter(key => key.startsWith(SOLO_EVENT_PREFIX))) {
        const event = JSON.parse(localStorage.getItem(key));
        if (event?.eventId) pendingSoloEvents.set(event.eventId, event);
      }
    } catch {}
    if (!pendingSoloEvents.size) return;
    const { uid, database } = await siteStatsIdentity();
    for (const [id, event] of pendingSoloEvents) {
      const ref = firebaseDatabaseApi.ref(database, `siteStatEvents/${uid}/${id.replace(/[.#$\[\]/]/g, "_")}`);
      try { await firebaseDatabaseApi.set(ref, {...event, eventId:ref.key, createdAt:Math.floor(serverNow())}); }
      catch (error) {
        if (!(await firebaseDatabaseApi.get(ref)).exists()) throw error;
      }
      pendingSoloEvents.delete(id);
      try { localStorage.removeItem(SOLO_EVENT_PREFIX + id); } catch {}
    }
  })().catch(() => {}).finally(() => { flushSoloEvents = null; });
  return flushSoloEvents;
}

async function recordSiteEventInDatabase(event) {
  if (!canUseRemote() || !SITE_STAT_EVENT_TYPES.has(event.type)) return false;
  const uid = remoteAuth.currentUser.uid;
  const eventId = String(event.eventId).replace(/[.#$\[\]/]/g, "_").slice(0, 180);
  if (!eventId) return false;
  const claimToken = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const payload = { type:event.type, eventId, claimToken, createdAt:Math.floor(serverNow()) };
  if (event.modeId) payload.modeId = String(event.modeId).slice(0, 80);
  if (event.minutes != null) payload.minutes = Math.max(0, Math.min(1440, Number(event.minutes) || 0));
  if (event.amount != null) payload.amount = Math.max(0, Math.min(100000000, Number(event.amount) || 0));
  if (event.value != null) payload.value = Math.max(0, Math.min(1000000, Number(event.value) || 0));
  const eventRef = firebaseDatabaseApi.ref(remoteDatabase, `siteStatEvents/${uid}/${eventId}`);
  const result = await firebaseDatabaseApi.runTransaction(eventRef, current => current || payload);
  return Boolean(result?.committed && result.snapshot?.val()?.claimToken === claimToken || result?.snapshot?.val()?.eventId === eventId);
}

export async function recordSiteEvent(event = {}) {
  if (!event.type || !event.eventId) return false;
  if (!remoteFunctionsUnavailable && remoteFunctions && firebaseFunctionsApi?.httpsCallable) {
    try { await firebaseFunctionsApi.httpsCallable(remoteFunctions, "recordSiteEvent")({ ...event }); return true; } catch (error) {
      const code = error?.code || "";
      if (["functions/internal", "functions/not-found", "functions/unavailable"].includes(code)) remoteFunctionsUnavailable = true;
      console.warn("Nie udało się zapisać statystyki online; używam lokalnego bufora.", code || error?.message || error);
    }
  }
  try {
    if (await recordSiteEventInDatabase(event)) return true;
  } catch (error) {
    console.warn("Nie udało się zapisać zdarzenia w bazie statystyk.", error?.message || error);
  }
  const stats = loadSiteStats(), events = readLocal(`${LOCAL_SITE_STATS_KEY}_events`), key = String(event.eventId);
  if (events[key]) return true;
  events[key] = Date.now();
  if (event.type === "gameFinished") { stats.gamesPlayed += 1; stats.playedMinutes += Math.max(0, Number(event.minutes) || 0); stats.modeCounts[event.modeId] = (Number(stats.modeCounts[event.modeId]) || 0) + 1; }
  if (event.type === "roomCreated") stats.roomsCreated += 1;
  if (event.type === "userRegistered") stats.registeredUsers += 1;
  if (event.type === "coinsEarned") stats.coinsEarned += Math.max(0, Number(event.amount) || 0);
  if (event.type === "onlinePeak") stats.peakOnline = Math.max(Number(stats.peakOnline) || 0, Number(event.value) || 0);
  saveLocal(LOCAL_SITE_STATS_KEY, stats); saveLocal(`${LOCAL_SITE_STATS_KEY}_events`, events); window.dispatchEvent(new Event("storage"));
  return true;
}

function localPresenceUserKey(userKey) {
  return String(userKey || remoteAuth?.currentUser?.uid || clientPresenceId());
}

function localPresenceIds() {
  const now = Date.now(), data = readLocal(LOCAL_PRESENCE_KEY), users = new Set();
  Object.entries(data).forEach(([userKey, clients]) => {
    const activeClients = Object.fromEntries(Object.entries(clients || {}).filter(([, item]) => isPresent(item, now)));
    if (Object.keys(activeClients).length) { data[userKey] = activeClients; users.add(userKey); }
    else delete data[userKey];
  });
  saveLocal(LOCAL_PRESENCE_KEY, data);
  return [...users];
}

export function startPresence(userKey, meta = {}) {
  const clientId = clientPresenceId(), key = localPresenceUserKey(userKey);
  remotePresenceStop();
  clearInterval(localPresenceTimer);
  if (canUseRemote()) {
    const uid = remoteAuth.currentUser.uid;
    const clientRef = firebaseDatabaseApi.ref(remoteDatabase, `presence/${uid}/clients/${clientId}`);
    const disconnect = firebaseDatabaseApi.onDisconnect(clientRef);
    let connected = false, stopped = false, revision = 0;
    const touch = () => {
      if (!stopped && connected) void firebaseDatabaseApi.set(clientRef, {
        nick:meta.nick || "", seenAt:firebaseDatabaseApi.serverTimestamp(),
      }).catch(() => {});
    };
    const stopConnection = firebaseDatabaseApi.onValue(firebaseDatabaseApi.ref(remoteDatabase, ".info/connected"), async snapshot => {
      const attempt = ++revision;
      connected = false;
      if (!snapshot.val()) return;
      try { await disconnect.remove(); } catch { return; }
      if (stopped || attempt !== revision) return;
      connected = true;
      touch();
    });
    const onVisible = () => { if (!document.hidden) touch(); };
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(touch, 15000);
    remotePresenceStop = () => {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      stopConnection();
      document.removeEventListener("visibilitychange", onVisible);
      if (!connected) return;
      return firebaseDatabaseApi.remove(clientRef).then(() => disconnect.cancel()).catch(() => {});
    };
    return remotePresenceStop;
  }
  const touch = () => {
    const data = readLocal(LOCAL_PRESENCE_KEY);
    data[key] = { ...(data[key] || {}), [clientId]:{ nick:meta.nick || "", seenAt:Date.now() } };
    saveLocal(LOCAL_PRESENCE_KEY, data);
    window.dispatchEvent(new CustomEvent("udowodnij-presence-change"));
  };
  touch();
  localPresenceTimer = setInterval(touch, 15000);
  const stop = () => {
    window.removeEventListener("beforeunload", stop);
    clearInterval(localPresenceTimer);
    const data=readLocal(LOCAL_PRESENCE_KEY);
    if(data[key]){delete data[key][clientId]; if(!Object.keys(data[key]).length)delete data[key]; saveLocal(LOCAL_PRESENCE_KEY,data);}
  };
  remotePresenceStop = stop;
  window.addEventListener("beforeunload", stop);
  return remotePresenceStop;
}

export function startRoomPresence(roomId, userId) {
  if (!canUseRemote() || !roomId || !userId) return () => {};
  const clientId = clientPresenceId();
  const presenceRef = firebaseDatabaseApi.ref(remoteDatabase, `rooms/${roomId}/presence/${userId}/${clientId}`);
  const transactionOptions = {applyLocally:false};
  let stopped = false, writing = false, timer;
  // Gra zapisuje /rooms/{id} transakcją. Bezpośrednie set/remove na
  // podścieżce obecności przerywały oczekującą transakcję tej samej karty.
  const touch = () => {
    if (stopped || writing) return;
    writing = true;
    void firebaseDatabaseApi.runTransaction(presenceRef, () => stopped ? undefined : {
      seenAt:firebaseDatabaseApi.serverTimestamp?.() || Date.now(), online:true,
    }, transactionOptions).catch(() => {}).finally(() => { writing = false; });
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    void firebaseDatabaseApi.runTransaction(presenceRef, () => null, transactionOptions).catch(() => {});
  };
  // Rejestruj obecność od razu. Sprawdzanie /players przed pierwszym heartbeatem
  // powodowało wyścig przy dołączaniu: drugi klient był już na liście graczy,
  // ale nie zdążył jeszcze pojawić się w obecności i pokój zamykał się błędnie.
  // Przy zamknięciu karty zostaw znacznik offline zamiast usuwać wpis. Dzięki
  // temu inne klienty mogą odróżnić nieaktywny pokój od świeżo utworzonego
  // lobby, a po krótkim odświeżeniu nadal działa bezpieczny okres tolerancji.
  Promise.resolve(firebaseDatabaseApi.onDisconnect?.(presenceRef)?.set?.({ seenAt:firebaseDatabaseApi.serverTimestamp?.() || Date.now(), online:false })).catch(() => {});
  touch();
  timer = setInterval(touch, 10000);
  return stop;
}

export function subscribeOnlineCount(callback) {
  let users = null;
  const emit = () => callback(users === null ? localPresenceIds() : onlinePresenceIds(users, serverNow()), users !== null);
  if (remoteDatabase) {
    const presenceRef = firebaseDatabaseApi.ref(remoteDatabase, "presence");
    const handleSnapshot = snapshot => {
      users = snapshot.val() || {};
      const uid = remoteAuth?.currentUser?.uid;
      const now = serverNow();
      for (const [clientId, item] of Object.entries(users[uid]?.clients || {})) {
        if (clientId !== clientPresenceId() && now - Number(item?.seenAt || 0) >= presenceTtlMs * 2)
          void firebaseDatabaseApi.remove(firebaseDatabaseApi.ref(remoteDatabase, `presence/${uid}/clients/${clientId}`)).catch(() => {});
      }
      emit();
    };
    const stopRemote = firebaseDatabaseApi.onValue(presenceRef, handleSnapshot, emit);
    const timer = setInterval(emit, 15000);
    return () => { clearInterval(timer); stopRemote(); };
  }
  emit();
  const storage = event => { if (event.key === LOCAL_PRESENCE_KEY) emit(); };
  const timer = setInterval(emit, 15000);
  window.addEventListener("storage", storage);
  window.addEventListener("udowodnij-presence-change", emit);
  return () => { clearInterval(timer); window.removeEventListener("storage", storage); window.removeEventListener("udowodnij-presence-change", emit); };
}

export function hasVoiceSignaling(uid) { return canUseRemote() && remoteAuth.currentUser.uid === uid; }

export async function setVoiceSignal(roomId, fromUid, toUid, key, value) {
  if (!hasVoiceSignaling(fromUid) || !roomId || !toUid || !key) return false;
  try {
    await firebaseDatabaseApi.set(firebaseDatabaseApi.ref(remoteDatabase, `voiceSignaling/${roomId}/${fromUid}/${toUid}/${key}`), value);
    return true;
  } catch { return false; }
}

export function subscribeVoiceSignals(roomId, uid, callback, onError) {
  if (!hasVoiceSignaling(uid) || !roomId) return () => {};
  return firebaseDatabaseApi.onValue(firebaseDatabaseApi.ref(remoteDatabase, `voiceSignaling/${roomId}`), snapshot => callback(snapshot.val() || {}), onError);
}

export async function clearVoiceSession(roomId, uid, session) {
  if (!hasVoiceSignaling(uid) || !roomId) return;
  try {
    const ref=firebaseDatabaseApi.ref(remoteDatabase,`voiceSignaling/${roomId}/${uid}/${uid}/session`);
    await firebaseDatabaseApi.runTransaction(ref,current=>current===session?null:undefined);
  } catch {}
}
export async function loadPresenceUsers() {
  if (canUseRemote()) {
    try { const data=(await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase,"presence"))).val(); return Object.fromEntries(onlinePresenceIds(data,serverNow()).map(uid=>[uid,true])); } catch { return {}; }
  }
  return Object.fromEntries(localPresenceIds().map(uid=>[uid,true]));
}

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
}
function saveLocal(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function adultStatusForProfile(profile = {}) {
  if (!profile || profile.nickOnly || !profile.birthDate) return profile.adultStatus || "unknown";
  const birth = new Date(`${profile.birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return profile.adultStatus || "unknown";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const month = today.getMonth() - birth.getMonth();
  if (month < 0 || month === 0 && today.getDate() < birth.getDate()) age -= 1;
  return age >= 18 ? "adult" : "minor";
}
const privacyDefaults = { historyPublic:true, statsPublic:true, friendsPublic:true };
const honorDefaults = { nicePlayer:0, goodOpponent:0, greatHost:0, notVerySmart:0, poorSport:0 };
const profilePrivacy = profile => ({ ...privacyDefaults, ...(profile?.privacy || {}) });
const publicProfile = profile => {
  const privacy = profilePrivacy(profile), result = { nick:profile.nick, avatarImage:profile.avatarImage || "", nickOnly:Boolean(profile.nickOnly), adultStatus:adultStatusForProfile(profile), xp:Number(profile.xp)||0, sessionXp:Number(profile.sessionXp)||0, honorCounts:{...honorDefaults,...(profile.honorCounts||{})}, selectedNickEffect:profile.selectedNickEffect || "defaultNick", selectedAvatarFrame:profile.selectedAvatarFrame || "defaultFrame", selectedAura:profile.selectedAura || "noAura", selectedCandySkin:profile.selectedCandySkin || "defaultCandy", selectedBombSkin:profile.selectedBombSkin || "defaultBomb", selectedClockSkin:profile.selectedClockSkin || "defaultClock", selectedMarkerSkin:profile.selectedMarkerSkin || "defaultMarker", selectedSequenceSkin:profile.selectedSequenceSkin || "defaultSequence", selectedBoardLudoSkin:profile.selectedBoardLudoSkin || "defaultLudoBoard", selectedBoardMemorySkin:profile.selectedBoardMemorySkin || "defaultMemoryBoard", selectedIdleAnimation:profile.selectedIdleAnimation || "", selectedWinAnimation:profile.selectedWinAnimation || "", selectedLoseAnimation:profile.selectedLoseAnimation || "", privacy, updatedAt:Date.now() };
  if (privacy.historyPublic) result.gameHistory = Array.isArray(profile.gameHistory) ? profile.gameHistory.slice(-50) : [];
  if (privacy.statsPublic) { result.gameStats = profile.gameStats || {}; result.stats = profile.stats || {}; }
  if (privacy.friendsPublic) result.friends = Array.isArray(profile.friends) ? profile.friends : [];
  return result;
};
const sanitizePublicProfile = profile => {
  const privacy = profilePrivacy(profile), result = { nick:profile.nick || "Gracz", avatarImage:profile.avatarImage || "", nickOnly:Boolean(profile.nickOnly), adultStatus:profile.adultStatus || "unknown", xp:Number(profile.xp)||0, sessionXp:Number(profile.sessionXp)||0, honorCounts:{...honorDefaults,...(profile.honorCounts||{})}, selectedNickEffect:profile.selectedNickEffect || "defaultNick", selectedAvatarFrame:profile.selectedAvatarFrame || "defaultFrame", selectedAura:profile.selectedAura || "noAura", selectedCandySkin:profile.selectedCandySkin || "defaultCandy", selectedBombSkin:profile.selectedBombSkin || "defaultBomb", selectedClockSkin:profile.selectedClockSkin || "defaultClock", selectedMarkerSkin:profile.selectedMarkerSkin || "defaultMarker", selectedSequenceSkin:profile.selectedSequenceSkin || "defaultSequence", selectedBoardLudoSkin:profile.selectedBoardLudoSkin || "defaultLudoBoard", selectedBoardMemorySkin:profile.selectedBoardMemorySkin || "defaultMemoryBoard", selectedIdleAnimation:profile.selectedIdleAnimation || "", selectedWinAnimation:profile.selectedWinAnimation || "", selectedLoseAnimation:profile.selectedLoseAnimation || "", privacy, updatedAt:Number(profile.updatedAt)||0 };
  if (privacy.historyPublic) result.gameHistory = Array.isArray(profile.gameHistory) ? profile.gameHistory.slice(-50) : [];
  if (privacy.statsPublic) { result.gameStats = profile.gameStats || {}; result.stats = profile.stats || {}; }
  if (privacy.friendsPublic) result.friends = Array.isArray(profile.friends) ? profile.friends : [];
  return result;
};
function publicProfileUpdate(profile) {
  const data = publicProfile(profile);
  // These values come from honor counters and room cosmetics, respectively.
  delete data.honorCounts;
  delete data.selectedMarkerSkin;
  delete data.selectedSequenceSkin;
  delete data.selectedBoardLudoSkin;
  delete data.selectedBoardMemorySkin;
  for (const field of ["friends","gameHistory","gameStats","stats"]) {
    if (!Object.hasOwn(data, field)) data[field] = null;
  }
  return data;
}
const savedProfile = profile => ({ nick:profile.nick, birthDate:profile.birthDate || "", inbox:profile.inbox || [], friends:Array.isArray(profile.friends) ? profile.friends : [], friendRequests:profile.friendRequests || { incoming:{}, outgoing:{} }, avatarImage:profile.avatarImage || "", money:profile.money || 0, xp:Number(profile.xp)||0, sessionMoney:Number(profile.sessionMoney)||0, sessionXp:Number(profile.sessionXp)||0, luckySpin:profile.luckySpin || null, honorCounts:{...honorDefaults,...(profile.honorCounts||{})}, claimedLevelRewards:profile.claimedLevelRewards || {}, ownedCosmetics:{ defaultNick:true, defaultFrame:true, noAura:true, defaultCandy:true, defaultBomb:true, defaultClock:true, defaultMarker:true, defaultSequence:true, ...(profile.ownedCosmetics || {}) }, gamePasses:profile.gamePasses || {}, minecraftHints:profile.minecraftHints || {}, selectedNickEffect:profile.selectedNickEffect || "defaultNick", selectedAvatarFrame:profile.selectedAvatarFrame || "defaultFrame", selectedAura:profile.selectedAura || "noAura", selectedCandySkin:profile.selectedCandySkin || "defaultCandy", selectedBombSkin:profile.selectedBombSkin || "defaultBomb", selectedClockSkin:profile.selectedClockSkin || "defaultClock", selectedMarkerSkin:profile.selectedMarkerSkin || "defaultMarker", selectedSequenceSkin:profile.selectedSequenceSkin || "defaultSequence", selectedBoardLudoSkin:profile.selectedBoardLudoSkin || "defaultLudoBoard", selectedBoardMemorySkin:profile.selectedBoardMemorySkin || "defaultMemoryBoard", selectedIdleAnimation:profile.selectedIdleAnimation || "", selectedWinAnimation:profile.selectedWinAnimation || "", selectedLoseAnimation:profile.selectedLoseAnimation || "", potionInventory:profile.potionInventory || {}, coinBooster:profile.coinBooster || null, xpBooster:profile.xpBooster || null, privacy:profilePrivacy(profile), gameHistory:Array.isArray(profile.gameHistory) ? profile.gameHistory : [], answeredWouldYouRather:profile.answeredWouldYouRather || {}, stats:profile.stats || {}, createdAt:profile.createdAt || Date.now(), updatedAt:Date.now() });
export async function loadRemoteProfile(uid) {
  return (await loadRemoteProfileState(uid)).profile;
}
export async function loadRemoteProfileState(uid) {
  if (!canUseRemote() || !uid) return { ok:false, missing:false, profile:null };
  try {
    const snapshot = await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`));
    return { ok:true, missing:!snapshot.exists(), profile:snapshot.val() || null };
  } catch { return { ok:false, missing:false, profile:null }; }
}
export async function syncFigureRecords(uid, records) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid || remoteAuth.currentUser.isAnonymous) return null;
  const best = scores => Object.fromEntries(["circle","square","triangle"].map(figure => {
    const value = Number(scores?.[figure]) || 0;
    return [figure, Math.round(Math.max(0, Math.min(100, value)) * 10) / 10];
  }));
  const local = best(records);
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}/figureRecords`);
  try {
    if (!Object.values(local).some(Boolean)) return best((await firebaseDatabaseApi.get(ref)).val());
    const result = await firebaseDatabaseApi.runTransaction(ref, current =>
      Object.fromEntries(Object.entries(best(current)).map(([figure, score]) =>
        [figure, Math.max(score, local[figure])])), { applyLocally:false });
    return result.committed ? best(result.snapshot.val()) : null;
  } catch { return null; }
}
export async function claimAdventDatabase(uid, applyReward) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid || remoteAuth.currentUser.isAnonymous) {
    throw new Error("Advent claim requires the signed-in profile");
  }
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`);
  // Prime the transaction with the saved profile before checking eligibility.
  await firebaseDatabaseApi.get(ref);
  const result = await firebaseDatabaseApi.runTransaction(ref, current =>
    current ? applyReward(current, serverNow()) || undefined : null, { applyLocally:false });
  const profile = result.snapshot.val();
  if (result.committed && profile) {
    void firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `publicProfiles/${uid}`), publicProfileUpdate(profile)).catch(() => {});
  }
  return { claimed:result.committed && Boolean(profile), profile };
}
export async function saveGuestUpgrade(uid, profile, coins) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid || remoteAuth.currentUser.isAnonymous) throw new Error("Guest is not upgraded");
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`);
  const initial = savedProfile(profile);
  const result = await firebaseDatabaseApi.runTransaction(ref, current => {
    if (current?.guestWalletTransferred) return;
    const next = { ...initial, ...current, money:(Number(current?.money) || 0) + coins, sessionMoney:0, guestWalletTransferred:true };
    if (profile.adventClaims) next.adventClaims = { ...profile.adventClaims, ...current?.adventClaims };
    return next;
  }, { applyLocally:false });
  const saved = result.snapshot.val();
  if (!saved?.guestWalletTransferred) throw new Error("Guest wallet transfer was not confirmed");
  const publicData = publicProfileUpdate({ ...profile, ...saved });
  void firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `publicProfiles/${uid}`), publicData).catch(() => {});
  return saved;
}

export async function syncPlayerProfile(uid, profile, { restorePotions = false, spinReward } = {}) {
  if (!canUseRemote() || !uid || !profile || profile.nickOnly) return false;
  try {
    const publicData = publicProfileUpdate(profile);
    const privateData = savedProfile(profile);
    // Friend requests and the private roster are synchronized independently of profile saves.
    delete privateData.friendRequests;
    delete privateData.friends;
    if (!restorePotions) {
      delete privateData.potionInventory;
      delete privateData.coinBooster;
      delete privateData.xpBooster;
      if (spinReward?.type === "potion" && Object.hasOwn(equipmentById,spinReward.itemId)) {
        privateData[`potionInventory/${spinReward.itemId}`] = firebaseDatabaseApi.increment(1);
      }
      if (spinReward?.type === "coinBooster" || spinReward?.type === "xpBooster") {
        privateData[spinReward.type] = profile[spinReward.type];
      }
    }
    await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`), privateData);
    await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `publicProfiles/${uid}`), publicData);
    return true;
  } catch { return false; }
}
export async function setRemoteBirthDateForNick(nick, birthDate) {
  const key = normalizeNickKey(nick);
  if (!canUseRemote() || !key || !birthDate) return false;
  try {
    const snapshot = await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "profiles"));
    const match = Object.entries(snapshot.val() || {}).find(([, item]) => normalizeNickKey(item?.nick) === key);
    if (!match) return false;
    await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${match[0]}`), { birthDate, updatedAt:Date.now() });
    return true;
  } catch { return false; }
}
export function hashRoomPassword(value = "") {
  let hash = 2166136261;
  for (const char of String(value)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return (hash >>> 0).toString(36);
}
const isWyrChoice = value => value === "a" || value === "b";

export function getLocalWouldYouRatherAnswers(playerId = "guest") {
  const answers=readLocal(WOULD_YOU_RATHER_ANSWERS_KEY) || {};
  const previousGuestAnswers=playerId==="guest" ? answers.anonymous : null;
  return {...previousGuestAnswers,...answers[playerId]};
}

function rememberWyrAnswer(playerId,questionId,choice) {
  const answers=readLocal(WOULD_YOU_RATHER_ANSWERS_KEY) || {};
  answers[playerId]={...answers[playerId],[questionId]:choice};
  saveLocal(WOULD_YOU_RATHER_ANSWERS_KEY,answers);
}

export async function loadWouldYouRatherHistory(playerId) {
  const user=remoteAuth?.currentUser;
  if(!canUseRemote() || user.isAnonymous || user.uid!==playerId) return;
  try {
    const ref=firebaseDatabaseApi.ref(remoteDatabase,`profiles/${user.uid}/answeredWouldYouRather`);
    const recorded=(await wyrRequest(firebaseDatabaseApi.get(ref),1400)).val();
    const answers=readLocal(WOULD_YOU_RATHER_ANSWERS_KEY) || {};
    const history=Object.fromEntries(Object.entries(recorded||{}).filter(([,choice])=>isWyrChoice(choice)));
    answers[playerId]={...answers[playerId],...history};
    saveLocal(WOULD_YOU_RATHER_ANSWERS_KEY,answers);
  } catch {}
}

async function wyrRequest(request,timeout=2200) {
  let timer;
  try {
    return await Promise.race([request,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error("Vote request timed out")),timeout);
    })]);
  } finally { clearTimeout(timer); }
}

export async function getWouldYouRatherAnswer(questionId,playerId="guest",remotePlayerId="") {
  const local=getLocalWouldYouRatherAnswers(playerId)[questionId];
  if(isWyrChoice(local)) return local;
  const uid=remoteAuth?.currentUser?.uid;
  if(!canUseRemote() || !remotePlayerId || uid!==remotePlayerId) return null;
  try {
    const ref=firebaseDatabaseApi.ref(remoteDatabase,`wouldYouRatherVotes/${questionId}/voters/${uid}`);
    const answer=(await wyrRequest(firebaseDatabaseApi.get(ref),1400)).val();
    if(isWyrChoice(answer)){rememberWyrAnswer(playerId,questionId,answer);return answer;}
  } catch {}
  return null;
}

const wyrTotals=(entry,source)=>({a:Number(entry?.a)||0,b:Number(entry?.b)||0,source});
const localWyrTotals=questionId=>wyrTotals(readLocal(WOULD_YOU_RATHER_VOTES_KEY)?.[questionId],"demo");
export async function getWouldYouRatherVotes(questionId) {
  if(remoteDatabase){
    try {
      const ref=firebaseDatabaseApi.ref(remoteDatabase,`wouldYouRatherVotes/${questionId}`);
      return wyrTotals((await wyrRequest(firebaseDatabaseApi.get(ref),1400)).val(),"firebase");
    } catch {}
  }
  return localWyrTotals(questionId);
}

export function subscribeWouldYouRatherVotes(questionId,callback) {
  if(!remoteDatabase) return ()=>{};
  const ref=firebaseDatabaseApi.ref(remoteDatabase,`wouldYouRatherVotes/${questionId}`);
  return firebaseDatabaseApi.onValue(ref,snapshot=>callback(wyrTotals(snapshot.val(),"firebase")),()=>{});
}

export async function voteWouldYouRather({questionId,choice,playerId}) {
  if(!isWyrChoice(choice)) return {accepted:false};
  const existing=getLocalWouldYouRatherAnswers(playerId)[questionId];
  if(isWyrChoice(existing)) return {accepted:false,choice:existing,votes:await getWouldYouRatherVotes(questionId)};
  const uid=remoteAuth?.currentUser?.uid;
  if(canUseRemote()){
    const ref=firebaseDatabaseApi.ref(remoteDatabase,`wouldYouRatherVotes/${questionId}`);
    try {
      const result=await wyrRequest(firebaseDatabaseApi.runTransaction(ref,current=>{
        if(isWyrChoice(current?.voters?.[uid])) return;
        // Even the first vote needs both counters for the database rules.
        const {a,b}=wyrTotals(current,"firebase");
        return {a:a+Number(choice==="a"),b:b+Number(choice==="b"),voters:{...current?.voters,[uid]:choice}};
      },{applyLocally:false}),3000);
      const snapshot=result.snapshot.val();
      const recorded=snapshot?.voters?.[uid];
      if(isWyrChoice(recorded)){
        rememberWyrAnswer(playerId,questionId,recorded);
        return {accepted:result.committed,choice:recorded,votes:wyrTotals(snapshot,"firebase")};
      }
    } catch {
      // A competing tab may have won the transaction. Recover its choice first.
      const recorded=await getWouldYouRatherAnswer(questionId,playerId,uid);
      if(isWyrChoice(recorded)) return {accepted:false,choice:recorded,votes:await getWouldYouRatherVotes(questionId)};
    }
  }
  const concurrentAnswer=getLocalWouldYouRatherAnswers(playerId)[questionId];
  if(isWyrChoice(concurrentAnswer)) return {accepted:false,choice:concurrentAnswer,votes:localWyrTotals(questionId)};
  rememberWyrAnswer(playerId,questionId,choice);
  const votes=readLocal(WOULD_YOU_RATHER_VOTES_KEY) || {};
  const {a,b}=wyrTotals(votes[questionId],"demo");
  votes[questionId]={a:a+Number(choice==="a"),b:b+Number(choice==="b")};
  saveLocal(WOULD_YOU_RATHER_VOTES_KEY,votes);
  return {accepted:true,choice,votes:localWyrTotals(questionId)};
}
export async function loadPublicProfiles() {
  if (!remoteDatabase) return {};
  try { const profiles = (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "publicProfiles"))).val() || {}; return Object.fromEntries(Object.entries(profiles).map(([uid, profile]) => [uid, sanitizePublicProfile(profile || {})])); } catch { return {}; }
}
function sanitizePopularitySoloRecord(uid, entry = {}) {
  const source = entry && typeof entry === "object" && !Array.isArray(entry) ? entry : {};
  const sourceRecords = source.records && typeof source.records === "object" ? source.records : {};
  const records = Object.fromEntries(POPULARITY_SOLO_REGIONS.map(region => {
    const regionRecords = sourceRecords[region] && typeof sourceRecords[region] === "object" ? sourceRecords[region] : region === "global" ? sourceRecords : {};
    return [region, Object.fromEntries(POPULARITY_SOLO_METRICS.map(metric => [metric, Math.max(0, Math.min(100000, Number(regionRecords[metric]) || 0))]))];
  }));
  return {
    uid,
    nick: String(source.nick || "Gracz").slice(0, 40),
    avatarImage: String(source.avatarImage || "").slice(0, 200000),
    selectedAvatarFrame: String(source.selectedAvatarFrame || "defaultFrame").slice(0, 80),
    selectedAura: String(source.selectedAura || "noAura").slice(0, 80),
    records,
    updatedAt: Number(source.updatedAt) || 0,
  };
}
export async function loadPopularitySoloLeaderboard() {
  if (!canUseRemote()) return {};
  try {
    const snapshot = await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "popularitySoloRecords"));
    return Object.fromEntries(Object.entries(snapshot.val() || {}).map(([uid, entry]) => [uid, sanitizePopularitySoloRecord(uid, entry)]));
  } catch { return {}; }
}
export async function savePopularitySoloLeaderboard(uid, metricStats = {}, profile = {}) {
  if (!canUseRemote() || !uid || remoteAuth.currentUser.uid !== uid || profile?.nickOnly) return null;
  try {
    const recordRef = firebaseDatabaseApi.ref(remoteDatabase, `popularitySoloRecords/${uid}`);
    const existing = sanitizePopularitySoloRecord(uid, (await firebaseDatabaseApi.get(recordRef)).val() || {});
    const incoming = metricStats && typeof metricStats === "object" ? metricStats : {};
    const records = Object.fromEntries(POPULARITY_SOLO_REGIONS.map(region => {
      const incomingRegion = incoming[region] && typeof incoming[region] === "object" ? incoming[region] : region === "global" ? incoming : {};
      const existingRegion = existing.records?.[region] || {};
      return [region, Object.fromEntries(POPULARITY_SOLO_METRICS.map(metric => [metric, Math.max(Number(existingRegion[metric]) || 0, Math.min(100000, Math.max(0, Number(incomingRegion[metric]?.best) || 0)))]))];
    }));
    const payload = {
      nick: String(profile?.nick || existing.nick || "Gracz").slice(0, 40),
      avatarImage: String(profile?.avatarImage || existing.avatarImage || "").slice(0, 200000),
      selectedAvatarFrame: String(profile?.selectedAvatarFrame || existing.selectedAvatarFrame || "defaultFrame").slice(0, 80),
      selectedAura: String(profile?.selectedAura || existing.selectedAura || "noAura").slice(0, 80),
      records,
      updatedAt: Math.floor(serverNow()),
    };
    // Rules for popularitySoloRecords grant writes to the individual leaf
    // fields. A parent update at /$uid is rejected by RTDB even when every
    // nested value would be valid, so flatten the patch to the authorized
    // paths instead of silently losing every leaderboard submission.
    const updatePayload = {
      nick: payload.nick,
      avatarImage: payload.avatarImage,
      selectedAvatarFrame: payload.selectedAvatarFrame,
      selectedAura: payload.selectedAura,
      updatedAt: payload.updatedAt,
    };
    POPULARITY_SOLO_REGIONS.forEach(region => POPULARITY_SOLO_METRICS.forEach(metric => {
      updatePayload[`records/${region}/${metric}`] = records[region][metric];
    }));
    await firebaseDatabaseApi.update(recordRef, updatePayload);
    return sanitizePopularitySoloRecord(uid, payload);
  } catch { return null; }
}
function sanitizeLyricsSoloRecord(uid, entry = {}) {
  const source = entry && typeof entry === "object" && !Array.isArray(entry) ? entry : {};
  return {
    uid,
    nick: String(source.nick || "Gracz").slice(0, 40),
    avatarImage: String(source.avatarImage || "").slice(0, 200000),
    selectedAvatarFrame: String(source.selectedAvatarFrame || "defaultFrame").slice(0, 80),
    selectedAura: String(source.selectedAura || "noAura").slice(0, 80),
    best: Math.max(0, Math.min(100000, Number(source.best) || 0)),
    updatedAt: Number(source.updatedAt) || 0,
  };
}
export async function loadLyricsSoloLeaderboard() {
  if (!canUseRemote()) return {};
  try {
    const snapshot = await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "lyricsSoloRecords"));
    return Object.fromEntries(Object.entries(snapshot.val() || {}).map(([uid, entry]) => [uid, sanitizeLyricsSoloRecord(uid, entry)]));
  } catch { return {}; }
}
export async function saveLyricsSoloLeaderboard(uid, best = 0, profile = {}) {
  if (!canUseRemote() || !uid || remoteAuth.currentUser.uid !== uid || profile?.nickOnly) return null;
  try {
    const recordRef = firebaseDatabaseApi.ref(remoteDatabase, `lyricsSoloRecords/${uid}`);
    const existing = sanitizeLyricsSoloRecord(uid, (await firebaseDatabaseApi.get(recordRef)).val() || {});
    const payload = {
      nick: String(profile?.nick || existing.nick || "Gracz").slice(0, 40),
      avatarImage: String(profile?.avatarImage || existing.avatarImage || "").slice(0, 200000),
      selectedAvatarFrame: String(profile?.selectedAvatarFrame || existing.selectedAvatarFrame || "defaultFrame").slice(0, 80),
      selectedAura: String(profile?.selectedAura || existing.selectedAura || "noAura").slice(0, 80),
      best: Math.max(existing.best, Math.min(100000, Math.max(0, Number(best) || 0))),
      updatedAt: Math.floor(serverNow()),
    };
    await firebaseDatabaseApi.update(recordRef, payload);
    return sanitizeLyricsSoloRecord(uid, payload);
  } catch { return null; }
}
export async function loadSongSpotLeaderboard() {
  if(!canUseRemote()) return null;
  try { return (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase,'songSpotSoloRecords'))).val() || {}; } catch { return null; }
}
export async function saveSongSpotLeaderboard(uid, records = {}, profile = {}) {
  if(!canUseRemote() || !uid || remoteAuth.currentUser.uid!==uid || profile.nickOnly) return null;
  try {
    const result=await firebaseDatabaseApi.runTransaction(firebaseDatabaseApi.ref(remoteDatabase,`songSpotSoloRecords/${uid}`), current=>({
      nick:String(profile.nick || 'Gracz').slice(0,40),
      records:Object.fromEntries(['global','polish'].map(region=>[region,Math.max(Number(current?.records?.[region])||0,Math.min(100000,Math.max(0,Math.floor(Number(records[region])||0))))])),
      updatedAt:Math.floor(serverNow()),
    }),{applyLocally:false});
    return result.committed?result.snapshot.val():null;
  } catch {return null;}
}
const alexRankPath = "alexSpeedrunRecords";

export async function alexRankStatus(uid) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid) throw Error("Zaloguj się, żeby połączyć się z rankingiem.");
  return (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase,`${alexRankPath}/${uid}`))).val();
}

export async function alexRankMove(uid, nick, move) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid || remoteAuth.currentUser.isAnonymous) {
    throw Error("Do podejścia rankingowego potrzebujesz zalogowanego konta.");
  }
  const ref = firebaseDatabaseApi.ref(remoteDatabase,`${alexRankPath}/${uid}`);
  const current = (await firebaseDatabaseApi.get(ref)).val();
  const result = await firebaseDatabaseApi.runTransaction(ref, record =>
    alexSpeedrunUpdate(record ?? current,move,serverNow(),firebaseDatabaseApi.serverTimestamp(),String(nick || "Gracz").slice(0,40)),
  {applyLocally:false});
  return result.snapshot.val() ?? current;
}

export async function alexRankLeaders(board) {
  if (!canUseRemote() || !alexTimeBoards.includes(board)) throw Error("Zaloguj się, żeby zobaczyć ranking.");
  const api = firebaseDatabaseApi;
  const query = api.query(api.ref(remoteDatabase,alexRankPath),api.orderByChild(`best/${board}`),api.startAt(1),api.limitToFirst(10));
  const rows = [];
  (await api.get(query)).forEach(entry => {
    const data = entry.val();
    rows.push({uid:entry.key,nick:data.nick,time:data.best[board]});
  });
  return rows;
}

export async function updateRemoteProfileFields(uid, patch = {}) {
  if (!canUseRemote() || !uid || !Object.keys(patch).length) return false;
  try { await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`), { ...patch, updatedAt:Date.now() }); return true; } catch { return false; }
}
export async function claimLuckySpinDatabase(uid, proposal) {
  if (!remoteDatabase || !remoteAuth?.currentUser || remoteAuth.currentUser.uid !== uid || !proposal?.claimId) return null;
  try {
    const spinRef = firebaseDatabaseApi.ref(remoteDatabase, `luckySpins/${uid}`);
    const result = await firebaseDatabaseApi.runTransaction(spinRef, current => {
      const now = serverNow();
      const windowActive = current && Number(current.nextSpinAt) > now;
      const currentUsed = windowActive ? (Number(current.spinsUsed) || (current.lastSpinAt ? 1 : 0)) : 0;
      const proposalLimit = Math.max(1, Math.min(2, Number(proposal.spinLimit) || 1));
      if (windowActive && (currentUsed >= proposalLimit || proposal.spinsUsed !== currentUsed + 1
        || proposal.nextSpinAt !== Number(current.nextSpinAt))) return;
      // A cold transaction cache may initially return null. Let Firebase
      // retry with the stored claim before rejecting a second spin.
      if (current && !windowActive && proposal.spinsUsed !== 1) return;
      return proposal;
    }, { applyLocally:false });
    const state = result.snapshot.val() || {};
    if (state.claimId !== proposal.claimId) return { ok:false, code:"functions/resource-exhausted", error:"Spin będzie dostępny ponownie później.", nextSpinAt:Number(state.nextSpinAt) || 0, spinsUsed:Number(state.spinsUsed) || (state.lastSpinAt ? 1 : 0), spinsRemaining:Number(state.spinLimit) > Number(state.spinsUsed) ? Number(state.spinLimit) - Number(state.spinsUsed) : 0 };
    return { ok:true, state };
  } catch (error) {
    return { ok:false, code:error?.code || "database/error", error:error?.message || "Nie udało się zarezerwować spinu." };
  }
}
export async function usePotionDatabase(uid, itemId) {
  if (!canUseRemote() || !uid || remoteAuth?.currentUser?.uid !== uid || !Object.hasOwn(equipmentById,itemId)) return null;
  try {
    const profileRef = firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`);
    let consumed = false;
    const now = serverNow();
    const result = await firebaseDatabaseApi.runTransaction(profileRef, current => {
      const next = consumePotion(current,itemId,now);
      consumed = Boolean(next);
      // RTDB may start from an empty cache. Returning the input lets the
      // server confirm it or retry with the real profile before rejecting.
      return next ?? current;
    }, { applyLocally:false });
    const profile = result.snapshot.val();
    if (!result.committed || !consumed) return { ok:false, code:"failed-precondition", error:"Nie masz tej potki w ekwipunku.", profile:profile || {} };
    return { ok:true, message:`Użyto potki ${equipmentById[itemId].name}. Boost jest aktywny.`, profile };
  } catch (error) {
    return { ok:false, code:error?.code || "database/error", error:"Nie udało się połączyć z ekwipunkiem. Spróbuj ponownie." };
  }
}
export async function claimLuckySpin() {
  if (!remoteFunctions || !firebaseFunctionsApi?.httpsCallable) {
    return { ok:false, error:"Lucky Spin wymaga połączenia z serwerem." };
  }
  try {
    const callable = firebaseFunctionsApi.httpsCallable(remoteFunctions, "luckySpin");
    const result = await callable({});
    return { ok:true, ...(result.data || {}) };
  } catch (error) {
    const details = error?.details && typeof error.details === "object" ? error.details : {};
    return {
      ok:false,
      code:error?.code || "unknown",
      error:error?.code === "functions/internal" || error?.message === "internal"
        ? "Lucky Spin jest chwilowo niedostępny — serwer nagród wymaga wdrożenia nowej wersji."
        : error?.message || "Nie udało się uruchomić Lucky Spin.",
      nextSpinAt:Number(details.nextSpinAt) || 0,
    };
  }
}
export async function buyPotionPackDatabase(uid, packId) {
  const pack = potionPackById(packId);
  if (!canUseRemote() || !uid || remoteAuth?.currentUser?.uid !== uid || !pack) return null;
  const rewards = drawPotionPackItems(pack);
  try {
    const profileRef = firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`);
    const result = await firebaseDatabaseApi.runTransaction(profileRef, current => {
      const profile = current && typeof current === "object" ? { ...current } : {};
      if (profile.nickOnly || (Number(profile.money) || 0) < pack.price) return;
      const inventory = profile.potionInventory && typeof profile.potionInventory === "object" ? { ...profile.potionInventory } : {};
      rewards.forEach(itemId => { inventory[itemId] = (Number(inventory[itemId]) || 0) + 1; });
      profile.money = (Number(profile.money) || 0) - pack.price;
      profile.potionInventory = inventory;
      profile.updatedAt = serverNow();
      return profile;
    }, { applyLocally:false });
    if (!result.committed) return { ok:false, code:"failed-precondition", error:"Nie masz wystarczająco monet albo nie możesz kupić tego zestawu." };
    return { ok:true, databaseFallback:true, packId, profile:result.snapshot.val() || {} };
  } catch (error) {
    return { ok:false, code:error?.code || "database/error", error:error?.message || "Nie udało się kupić zestawu potek." };
  }
}
export async function buyPotionPack(packId) {
  if (!remoteFunctions || !firebaseFunctionsApi?.httpsCallable) return { ok:false, error:"Zakup zestawu wymaga połączenia z serwerem." };
  try {
    const result = await firebaseFunctionsApi.httpsCallable(remoteFunctions, "buyPotionPack")({ packId });
    return { ok:true, ...(result.data || {}) };
  } catch (error) {
    return { ok:false, code:error?.code || "unknown", error:error?.message || "Nie udało się kupić zestawu potek." };
  }
}
export async function submitHonor({ roomId, fromUid, targetUid, type }) {
  if (!roomId || !fromUid || !targetUid || !type || fromUid === targetUid) return { ok:false, error:"Nie można wyróżnić siebie." };
  if (remoteFunctions && firebaseFunctionsApi?.httpsCallable) {
    try {
      const result = await firebaseFunctionsApi.httpsCallable(remoteFunctions, "giveHonor")({ roomId, targetUid, type });
      return { ok:true, ...(result.data || {}) };
    } catch (error) {
      const unavailable = ["functions/internal", "functions/not-found", "functions/unavailable"].includes(error?.code);
      if (!unavailable) return { ok:false, error:error?.message || "Nie udało się zapisać wyróżnienia." };
      if (canUseRemote()) {
        const fallback = await submitHonorDatabase({ roomId, fromUid, targetUid, type });
        if (fallback.ok) return fallback;
      }
      return { ok:false, error:"Nie udało się zapisać wyróżnienia online. Spróbuj ponownie." };
    }
  }
  if (canUseRemote()) return submitHonorDatabase({ roomId, fromUid, targetUid, type });
  const votes = readLocal(LOCAL_HONOR_KEY), key = `${roomId}/${fromUid}`;
  if (votes[key]) return { ok:false, error:"Możesz wyróżnić tylko jedną osobę w tym meczu." };
  votes[key] = { targetUid, type, createdAt:Date.now() }; saveLocal(LOCAL_HONOR_KEY, votes);
  return { ok:true, local:true, targetUid, type };
}
async function submitHonorDatabase({ roomId, fromUid, targetUid, type }) {
  const authenticatedUid = remoteAuth?.currentUser?.uid;
  if (!canUseRemote() || !authenticatedUid || authenticatedUid !== fromUid) return { ok:false, error:"Nie udało się zweryfikować gracza. Odśwież stronę i spróbuj ponownie." };
  if (String(targetUid).startsWith("bot:") || !HONOR_TYPE_IDS.has(type) || targetUid === authenticatedUid) return { ok:false, error:"Nieprawidłowe wyróżnienie." };
  try {
    const voteRef = firebaseDatabaseApi.ref(remoteDatabase, `honorVotes/${roomId}/${authenticatedUid}`);
    if ((await firebaseDatabaseApi.get(voteRef)).val()) return { ok:false, error:"Możesz wyróżnić tylko jedną osobę w tym meczu." };
    const createdAt = serverNow();
    const updates = {
      [`honorVotes/${roomId}/${authenticatedUid}`]: { targetUid, type, createdAt },
      [`honorReceived/${targetUid}/${roomId}/${authenticatedUid}`]: { type, createdAt },
    };
    await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase), updates);
    return { ok:true, database:true, targetUid, type };
  } catch (error) {
    if (["PERMISSION_DENIED", "permission_denied"].includes(error?.code)) {
      const existing = (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `honorVotes/${roomId}/${authenticatedUid}`))).val();
      if (existing) return { ok:false, error:"Możesz wyróżnić tylko jedną osobę w tym meczu." };
    }
    return { ok:false, error:"Nie udało się zapisać wyróżnienia online. Spróbuj ponownie." };
  }
}
export async function loadHonorCounts(uid) {
  const counts = { nicePlayer:0, goodOpponent:0, greatHost:0, notVerySmart:0, poorSport:0 };
  if (!canUseRemote() || !uid) return counts;
  try {
    const [receivedSnapshot, publicSnapshot, ownSnapshot] = await Promise.all([
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `honorReceived/${uid}`)).catch(() => null),
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `publicProfiles/${uid}`)).catch(() => null),
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}`)).catch(() => null),
    ]);
    const received = receivedSnapshot?.val() || {};
    Object.values(received).forEach(roomVotes => Object.values(roomVotes || {}).forEach(vote => { if (HONOR_TYPE_IDS.has(vote?.type)) counts[vote.type] += 1; }));
    [publicSnapshot?.val()?.honorCounts, ownSnapshot?.val()?.honorCounts].forEach(source => Object.entries(source || {}).forEach(([type, value]) => {
      if (HONOR_TYPE_IDS.has(type)) counts[type] = Math.max(counts[type], Number(value) || 0);
    }));
  } catch {}
  return counts;
}
export async function loadOutgoingFriendRequests(uid) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid) return null;
  try { return (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `profiles/${uid}/friendRequests/outgoing`))).val() || {}; } catch { return null; }
}
export async function publishFriendIdentity(uid, profile) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid || !profile?.nick || profile.nickOnly) return;
  const api = firebaseDatabaseApi;
  const ref = api.ref(remoteDatabase, `publicProfiles/${uid}/nick`);
  try {
    if ((await api.get(ref)).val() !== profile.nick) await api.set(ref, profile.nick);
  } catch {
    // The usual profile sync can retry when a connection is restored.
  }
}
export async function loadFriendRequest(targetUid, requestId) {
  if (!canUseRemote() || !targetUid || !requestId) return undefined;
  try { return (await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `friendRequests/${targetUid}/${requestId}`))).val() || null; } catch { return undefined; }
}
export async function setFriendRequest(request, saveOutgoing = false) {
  if (!canUseRemote() || !request?.id || remoteAuth.currentUser.uid !== request.fromUid) return false;
  const updates = { [`friendRequests/${request.toUid}/${request.id}`]:request };
  if (saveOutgoing) updates[`profiles/${request.fromUid}/friendRequests/outgoing/${request.id}`] = request;
  try { await firebaseDatabaseApi.update(firebaseDatabaseApi.ref(remoteDatabase), updates); return true; } catch { return false; }
}
export async function updateFriendRequest(request, status) {
  if (!canUseRemote() || !request?.id) return false;
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `friendRequests/${request.toUid}/${request.id}`);
  try {
    const snapshot = await firebaseDatabaseApi.get(ref);
    if (!snapshot.exists()) return false;
    let firstPass = true;
    const result = await firebaseDatabaseApi.runTransaction(ref, current => {
      // A one-shot read does not guarantee a warm transaction cache.
      if (firstPass && current === null) current = snapshot.val();
      firstPass = false;
      if (!current || current.createdAt !== request.createdAt || current.fromUid !== request.fromUid || current.type !== request.type || current.status) return;
      return { ...current, status, updatedAt:Date.now() };
    }, { applyLocally:false });
    const saved = result.snapshot.val();
    return result.committed || (saved?.createdAt === request.createdAt && saved.status === status);
  } catch { return false; }
}
export async function syncFriendRoster(uid, additions, completed, friendsPublic) {
  if (!canUseRemote() || remoteAuth.currentUser.uid !== uid) return null;
  const api = firebaseDatabaseApi;
  try {
    const roster = api.ref(remoteDatabase, `profiles/${uid}/friends`);
    const read = await api.get(roster);
    const result = additions.length ? await api.runTransaction(roster, current =>
      [...new Set([...(Array.isArray(current) ? current : []), ...additions])], { applyLocally:false }) : null;
    const friends = (result?.snapshot || read).val() || [];
    await Promise.all(completed.map(request => {
      let firstPass = true;
      return api.runTransaction(api.ref(remoteDatabase, `profiles/${uid}/friendRequests/outgoing/${request.id}`), current => {
        const cold = firstPass && current === null;
        firstPass = false;
        return cold || current?.createdAt === request.createdAt ? null : undefined;
      }, { applyLocally:false });
    }));
    if (result?.committed && friendsPublic) {
      void api.set(api.ref(remoteDatabase, `publicProfiles/${uid}/friends`), friends).catch(() => {});
    }
    return friends;
  } catch { return null; }
}
export function subscribeFriendRequests(uid, onChange) {
  if (!canUseRemote() || !uid || typeof onChange !== "function") return () => {};
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `friendRequests/${uid}`);
  return firebaseDatabaseApi.onValue(ref, snapshot => onChange(snapshot.val() || {}));
}

const pollVoterKey = voterId => hashRoomPassword(`poll:${voterId || "anonymous"}`);
const pollOptionIds = ["cosmetics", "new-mode", "questions"];
export async function getRemotePollVotes(pollId, voterId = "anonymous", optionIds = pollOptionIds) {
  if (!remoteDatabase) return null;
  try {
    const [votesSnapshot, resultsSnapshot, voteSnapshot] = await Promise.all([
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `pollVotes/${pollId}`)).catch(() => null),
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `pollResults/${pollId}`)),
      firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `pollVotes/${pollId}/${pollVoterKey(voterId)}`)).catch(() => null),
    ]);
    const votes = votesSnapshot?.val?.() || {}, savedTotals = resultsSnapshot.val() || {};
    const totals = {};
    Object.values(votes).forEach(optionId => {
      if (optionIds.includes(optionId)) totals[optionId] = (totals[optionId] || 0) + 1;
    });
    optionIds.forEach(optionId => totals[optionId] = Math.max(Number(totals[optionId] || 0), Number(savedTotals[optionId] || 0)));
    return { totals, vote:voteSnapshot?.val?.() || null, source:"firebase" };
  } catch {
    return null;
  }
}
export async function voteRemotePoll({ pollId, voterId, optionId, optionIds = pollOptionIds }) {
  if (!remoteDatabase || !optionIds.includes(optionId)) return false;
  try {
    const voteRef = firebaseDatabaseApi.ref(remoteDatabase, `pollVotes/${pollId}/${pollVoterKey(voterId)}`);
    const previous = await firebaseDatabaseApi.get(voteRef).catch(() => null);
    if (previous?.exists?.()) return false;
    await firebaseDatabaseApi.set(voteRef, optionId);
    await firebaseDatabaseApi.runTransaction(firebaseDatabaseApi.ref(remoteDatabase, `pollResults/${pollId}/${optionId}`), current => (Number(current) || 0) + 1);
    return true;
  } catch {
    return false;
  }
}

function moderationLocal() {
  return readLocal(MODERATION_KEY);
}
function saveModerationLocal(value) {
  saveLocal(MODERATION_KEY, value);
}
const moderationId = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const normalizeNickKey = nick => String(nick || "").toLowerCase().trim();

export async function submitModerationReport(report) {
  const item = { ...report, id:report.id || moderationId("rep"), status:report.status || "open", createdAt:report.createdAt || Date.now() };
  const local = moderationLocal(); local.reports = { ...(local.reports || {}), [item.id]:item }; saveModerationLocal(local);
  if (canUseRemote()) {
    try { await firebaseDatabaseApi.set(firebaseDatabaseApi.ref(remoteDatabase, `moderation/reports/${item.id}`), item); } catch {}
  }
  return item;
}

export async function loadModerationReports() {
  const local = moderationLocal().reports || {};
  if (canUseRemote()) {
    try { return { ...local, ...((await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "moderation/reports"))).val() || {}) }; } catch {}
  }
  return local;
}

export async function readImpostorPairVote(pairId) {
  const uid = remoteAuth?.currentUser?.uid;
  if (!canUseRemote() || !pairId) throw new Error("Brak połączenia z Firebase.");
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `impostorPairFeedback/${pairId}/${uid}`);
  return (await firebaseDatabaseApi.get(ref)).val()?.reason ?? null;
}

export async function saveImpostorPairVote(pairId, roomId, reason) {
  const uid = remoteAuth?.currentUser?.uid;
  if (!canUseRemote() || !pairId || !roomId) throw new Error("Brak połączenia z Firebase.");
  const ref = firebaseDatabaseApi.ref(remoteDatabase, `impostorPairFeedback/${pairId}/${uid}`);
  await firebaseDatabaseApi.set(ref, { roomId, reason });
}

export async function loadImpostorPairFeedback() {
  if (!canUseRemote()) throw new Error("Brak połączenia z Firebase.");
  const ref = firebaseDatabaseApi.ref(remoteDatabase, "impostorPairFeedback");
  return (await firebaseDatabaseApi.get(ref)).val() || {};
}

export async function saveModerationBan(ban) {
  const item = { ...ban, id:ban.id || moderationId("ban"), createdAt:ban.createdAt || Date.now() };
  const local = moderationLocal(); local.bans = { ...(local.bans || {}), [item.id]:item }; saveModerationLocal(local);
  if (canUseRemote()) {
    try { await firebaseDatabaseApi.set(firebaseDatabaseApi.ref(remoteDatabase, `moderation/bans/${item.id}`), item); } catch {}
  }
  return item;
}

export async function loadModerationBans() {
  const local = moderationLocal().bans || {};
  if (canUseRemote()) {
    try { return { ...local, ...((await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, "moderation/bans"))).val() || {}) }; } catch {}
  }
  return local;
}

export async function sendInboxMessageToNick(nick, message) {
  const key = normalizeNickKey(nick), item = { ...message, id:message.id || moderationId("msg"), toNick:key, createdAt:message.createdAt || Date.now(), read:false };
  const local = moderationLocal(); local.mail = { ...(local.mail || {}) }; local.mail[key] = { ...(local.mail[key] || {}), [item.id]:item }; saveModerationLocal(local);
  if (canUseRemote()) {
    try { await firebaseDatabaseApi.set(firebaseDatabaseApi.ref(remoteDatabase, `mail/${key}/${item.id}`), item); } catch {}
  }
  return item;
}

export async function loadInboxForNick(nick) {
  const key = normalizeNickKey(nick), local = moderationLocal().mail?.[key] || {};
  if (canUseRemote()) {
    try { return { ...local, ...((await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `mail/${key}`))).val() || {}) }; } catch {}
  }
  return local;
}

const roomPlayerIds = room => Array.isArray(room?.players)
  ? room.players.filter(Boolean)
  : Object.keys(room?.players || {}).filter(Boolean);

export async function syncRoomState(room) {
  if (!room?.roomId) return { ok:false, error:"Brak kodu pokoju." };
  try {
    const players = roomPlayerIds(room);
    const payload = {
      roomId:room.roomId, gameMode:room.gameMode, maxPlayers:room.maxPlayers == null ? null : Math.max(1, Number(room.maxPlayers) || 1), name:room.name || "Pokój dla ekipy", isPrivate:Boolean(room.isPrivate), passwordHash:room.passwordHash || "", hostUid:room.hostUid || null,
      roomType:room.roomType === "betting" ? "betting" : "standard", entryFee:room.roomType === "betting" ? Math.max(0, Number(room.entryFee) || 0) : 0,
      players:Object.fromEntries(players.map(uid=>[uid,{ nick:room.playerProfiles?.[uid]?.nick || "Gracz", avatarImage:room.playerProfiles?.[uid]?.avatarImage || "", nickOnly:Boolean(room.playerProfiles?.[uid]?.nickOnly), adultStatus:room.playerProfiles?.[uid]?.adultStatus || "unknown", money:Number(room.playerProfiles?.[uid]?.money)||0, sessionMoney:Number(room.playerProfiles?.[uid]?.sessionMoney)||0, xp:Number(room.playerProfiles?.[uid]?.xp)||0, sessionXp:Number(room.playerProfiles?.[uid]?.sessionXp)||0, joinedAt:room.joinedAt?.[uid] || room.createdAt, connected:true, selectedNickEffect:room.playerProfiles?.[uid]?.selectedNickEffect || "defaultNick", selectedAvatarFrame:room.playerProfiles?.[uid]?.selectedAvatarFrame || "defaultFrame", selectedAura:room.playerProfiles?.[uid]?.selectedAura || "noAura", selectedCandySkin:room.playerProfiles?.[uid]?.selectedCandySkin || "defaultCandy", selectedBombSkin:room.playerProfiles?.[uid]?.selectedBombSkin || "defaultBomb", selectedClockSkin:room.playerProfiles?.[uid]?.selectedClockSkin || "defaultClock", selectedMarkerSkin:room.playerProfiles?.[uid]?.selectedMarkerSkin || "defaultMarker", selectedSequenceSkin:room.playerProfiles?.[uid]?.selectedSequenceSkin || "defaultSequence", selectedIdleAnimation:room.playerProfiles?.[uid]?.selectedIdleAnimation || "", selectedWinAnimation:room.playerProfiles?.[uid]?.selectedWinAnimation || "", selectedLoseAnimation:room.playerProfiles?.[uid]?.selectedLoseAnimation || "" }])),
      status:room.status, settings:room.settings || {}, hostAnnouncement:room.hostAnnouncement || null, pendingRewards:room.pendingRewards || {}, pendingXp:room.pendingXp || {}, pendingEntryFees:room.pendingEntryFees || {}, createdAt:room.createdAt, updatedAt:room.updatedAt,
      gameState:room.game || null, chat:room.game?.chat || [], presence:room.presence || {},
      activity:Array.isArray(room.activity) ? room.activity.slice(-12) : [],
    };
    Object.entries(payload.players).forEach(([uid, player])=>{player.selectedBoardLudoSkin=room.playerProfiles?.[uid]?.selectedBoardLudoSkin || "defaultLudoBoard";player.selectedBoardMemorySkin=room.playerProfiles?.[uid]?.selectedBoardMemorySkin || "defaultMemoryBoard";if(uid.startsWith("bot:")){player.isBot=true;player.botDifficulty=room.playerProfiles?.[uid]?.botDifficulty||"normal";}});
    const cleanPayload = cleanFirebaseWrite(payload);
    let saved=cleanPayload;
    if(canUseRemote()){
      const roomRef=firebaseDatabaseApi.ref(remoteDatabase,`rooms/${room.roomId}`);
      try {
        const result=await firebaseDatabaseApi.runTransaction(roomRef,current=>{
          if(current&&Number(current.updatedAt||0)>=Number(cleanPayload.updatedAt||0))return current;
          return { ...cleanPayload, presence:current?.presence || cleanPayload.presence };
        },{applyLocally:room.gameMode!=="pokemon-auction"});
        saved=result.snapshot.val()||cleanPayload;
      } catch(transactionError) {
        // The caller retries failed syncs. A get+set fallback is not atomic:
        // it can erase a vote or host change committed between those calls.
        throw transactionError;
      }
    }
    const local=readLocal(LOCAL_ROOMS_KEY);local[room.roomId]=saved;saveLocal(LOCAL_ROOMS_KEY,local);
    return { ok:true, room:normalizeRemoteRoom(saved) };
  } catch(error) {
    return { ok:false, error:error?.message || error?.code || String(error) || "Nieznany blad synchronizacji." };
  }
}

function normalizeFirebaseValue(value) {
  if (Array.isArray(value)) return value.map(normalizeFirebaseValue);
  if (!value || typeof value !== "object") return value;
  const keys = Object.keys(value);
  const numericKeys = keys.length && keys.every(key => /^\d+$/.test(key));
  if (numericKeys) {
    const max = Math.max(...keys.map(Number));
    if (max < 10000) return Array.from({ length:max + 1 }, (_, index) => normalizeFirebaseValue(value[index]));
  }
  return Object.fromEntries(keys.map(key => [key, normalizeFirebaseValue(value[key])]));
}

function cleanFirebaseWrite(value) {
  if (value === undefined) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  // Keep array positions stable. Filtering undefined entries used to compact
  // sparse game state arrays, so a value at index 4 could come back as index 3
  // after a Firebase round-trip and make a mode read the wrong answer/cell.
  if (Array.isArray(value)) return value.map(item => item === undefined ? null : cleanFirebaseWrite(item));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanFirebaseWrite(item)]).filter(([, item]) => item !== undefined));
}

const normalizeRemoteRoom=room=>{
  const normalized=normalizeFirebaseValue(room || {});
  const rawPlayers=normalized.players;
  const players=Array.isArray(rawPlayers)
    ? Object.fromEntries(rawPlayers.filter(Boolean).map(uid=>[uid,normalized.playerProfiles?.[uid] || {}]))
    : rawPlayers && typeof rawPlayers === "object" ? rawPlayers : {};
  Object.entries(players).forEach(([uid, player])=>{if(uid.startsWith("bot:")){player.isBot=true;player.botDifficulty=player.botDifficulty||"normal";}});
  return { ...normalized, game:normalizeFirebaseValue(normalized.gameState || null), players:Object.keys(players), playerProfiles:players, joinedAt:Object.fromEntries(Object.entries(players).map(([uid,item])=>[uid,item?.joinedAt])), presence:normalized.presence || {} };
};

export async function loadRemoteRoom(roomId) {
  const code = String(roomId || "").trim().toUpperCase();
  if (!code) return { ok:false, error:"Brak kodu pokoju." };
  try {
    if (canUseRemote()) {
      const snapshot = await firebaseDatabaseApi.get(firebaseDatabaseApi.ref(remoteDatabase, `rooms/${code}`));
      const value = snapshot.val();
      if (!value) return { ok:false, missing:true, error:"Pokoj nie istnieje." };
      const local = readLocal(LOCAL_ROOMS_KEY); local[code] = value; saveLocal(LOCAL_ROOMS_KEY, local);
      return { ok:true, room:normalizeRemoteRoom(value) };
    }
    const value = readLocal(LOCAL_ROOMS_KEY)[code];
    return value ? { ok:true, room:normalizeRemoteRoom(value) } : { ok:false, missing:true, error:"Pokoj nie istnieje." };
  } catch(error) {
    return { ok:false, error:error?.code || error?.message || "Nie mozna odczytac pokoju." };
  }
}

export async function mutateRemoteRoomGame(roomId, mutate, {applyLocally=true} = {}) {
  if (!canUseRemote() || !roomId) return null;
  const write = async () => {
    const roomRef=firebaseDatabaseApi.ref(remoteDatabase,`rooms/${roomId}`);
    let mutationError="";
    const result=await firebaseDatabaseApi.runTransaction(roomRef,current=>{
      if(!current?.gameState){mutationError="Stan gry nie jest dostępny.";return;}
      const game=normalizeFirebaseValue(JSON.parse(JSON.stringify(current.gameState)));
      const beforeGame=JSON.stringify(game);
      mutationError=mutate(game,current)||"";
      if(mutationError)return;
      // Akcje różnych trybów są mutowane w jednym wspólnym transakcyjnym
      // kanale. Odfiltruj undefined/NaN przed zapisem, bo RTDB odrzuca wtedy
      // cały zapis i gracz zostaje z lokalnym, rozjechanym ekranem.
      const cleanGame=cleanFirebaseWrite(game);
      if(JSON.stringify(cleanGame)===beforeGame){mutationError="Akcja jest już nieaktualna.";return current;}
      return {...current,gameState:cleanGame,chat:Array.isArray(cleanGame?.chat)?cleanGame.chat:[],updatedAt:Math.max(serverNow(),Number(current.updatedAt||0)+1)};
    },{applyLocally});
    if(!result.committed||mutationError)return {ok:false,rejected:true,error:mutationError||"Akcja nie jest już dostępna."};
    const value=result.snapshot.val();
    return value?{ok:true,room:normalizeRemoteRoom(value)}:{ok:false,error:"Pokój już nie istnieje."};
  };
  try {
    try {
      return await write();
    } catch (error) {
      if (error?.message !== "set") throw error;
      // SDK może też wycofać zapis przy rozłączeniu karty. Uruchom
      // ponownie z kontrolą aktualnej rundy, aby nie powielać ofert.
      return await write();
    }
  } catch(error) {
    if (error?.message === "set") return {ok:false,error:"Synchronizacja przerwała akcję. Spróbuj ponownie."};
    return {ok:false,error:error?.code||error?.message||"Nie udało się zsynchronizować akcji."};
  }
}

export async function acknowledgeRemoteImpostorRole(roomId, playerId) {
  if (!canUseRemote() || !roomId || !playerId) return null;
  try {
    const roomRef=firebaseDatabaseApi.ref(remoteDatabase,`rooms/${roomId}`);
    const result=await firebaseDatabaseApi.runTransaction(roomRef,current=>{
      const game=current?.gameState;
      if(!game||current.gameMode!=="impostor"||game.phase!=="roleReveal"||!current.players?.[playerId])return current;
      const acknowledged={...(game.acknowledged||{}),[playerId]:true};
      const players=Object.keys(current.players||{});
      const allReady=players.length>0&&players.every(uid=>acknowledged[uid]);
      const gameState={...game,acknowledged};
      if(allReady){gameState.phase="clues";gameState.phaseEndsAt=Date.now()+(Number(current.settings?.clueTime)||20)*1000;}
      return {...current,gameState,updatedAt:Math.max(Date.now(),Number(current.updatedAt||0)+1)};
    });
    const value=result.snapshot.val();
    return value?{ok:true,game:value.gameState||null,updatedAt:value.updatedAt}:null;
  } catch(error) {
    return {ok:false,error:error?.code||error?.message||"Nie udało się potwierdzić roli."};
  }
}

export async function removeRemoteRoom(roomId) {
  if (!roomId) return false;
  try { if(canUseRemote())await firebaseDatabaseApi.remove(firebaseDatabaseApi.ref(remoteDatabase, `rooms/${roomId}`));const local=readLocal(LOCAL_ROOMS_KEY);delete local[roomId];saveLocal(LOCAL_ROOMS_KEY,local);return true; }
  catch { return false; }
}

export function subscribeRemoteRooms(callback, onError = () => {}) {
  const normalize=rooms=>Object.values(rooms||{}).filter(room=>room?.roomId).map(normalizeRemoteRoom);
  if(remoteDatabase&&remoteAuth?.currentUser){
    const roomsRef=firebaseDatabaseApi.ref(remoteDatabase,"rooms");
    const emit=snapshot=>{const rooms=snapshot.val()||{};saveLocal(LOCAL_ROOMS_KEY,rooms);callback(normalize(rooms),"remote");};
    const stopRemote=firebaseDatabaseApi.onValue(roomsRef,emit,onError);
    // Heartbeat pokoju zmienia się tylko co kilka sekund, ale sam upływ TTL
    // nie generuje zdarzenia RTDB. Odświeżenie listy pozwala więc wygasić
    // osierocone pokoje także wtedy, gdy nikt już w nich nie siedzi.
    const cleanupTimer=setInterval(()=>firebaseDatabaseApi.get(roomsRef).then(emit).catch(()=>{}),30000);
    return()=>{clearInterval(cleanupTimer);stopRemote();};
  }
  if(remoteDatabase){callback([],"waiting");return()=>{};}
  callback(normalize(readLocal(LOCAL_ROOMS_KEY)),"local");
  const storage=event=>{if(event.key===LOCAL_ROOMS_KEY)callback(normalize(readLocal(LOCAL_ROOMS_KEY)),"local");};
  window.addEventListener("storage",storage);
  return()=>window.removeEventListener("storage",storage);
}
