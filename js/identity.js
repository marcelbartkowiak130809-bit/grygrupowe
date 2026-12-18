import { identityCategories, identityCategoryNames } from "../content/kim-jestem/categories.js?v=20260822-2";
import { $, avatarHtml, escapeHtml, normalizeAnswer, playerMiniHtml, resultPlayerMiniHtml, safeCosmeticClass } from "./utils.js?v=20261217-10";
import { levelBadgeHtml } from "./progression.js?v=20261217-10";
import { Audio } from "./audio.js?v=20261213-3";
import { Effects } from "./effects.js?v=20261213-3";
import { hasGamePass } from "./gamePasses.js?v=20261217-10";
import { identityInfoButton, bindIdentityInfo } from "./identityInfo.js?v=20261217-10";

let timerId, lastCountdown;
export const identityCategoryCounts = Object.fromEntries(identityCategoryNames.map(category => [category, identityCategories[category]?.length || 0]));

export const identityDefaults = {
  category: "",
  categories: identityCategoryNames.slice(0, 3),
  turnTime: 45,
  rounds: 3,
  responseMode: "extended",
  gameFlow: "normal",
  targetScore: 3,
  oneGuess: true,
  newAfterGuess: true,
  endAfterRounds: true,
  playerWordsEnabled: false,
};

const shuffle = a => [...a].sort(() => Math.random() - .5);
const now = () => Date.now();
const objectOrEmpty = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const arrayOrEmpty = value => Array.isArray(value) ? value : [];
const mini = p => playerMiniHtml(p);
const clampNumber = (value, min, max, fallback) => Math.max(min, Math.min(max, Number(value) || fallback));
const minimumCategoryCount = 3;
const usageFromSettings = settings => settings?.categoryUsage && typeof settings.categoryUsage === "object" && !Array.isArray(settings.categoryUsage) ? { ...settings.categoryUsage } : {};
const bumpUsage = (usage, category) => {
  if (category) usage[category] = Number(usage[category] || 0) + 1;
  return usage;
};
const normalizeCategories = settings => {
  let selected = Array.isArray(settings?.categories) ? settings.categories : [];
  if (!selected.length && settings?.category === "Wszystkie") selected = [...identityCategoryNames];
  else if (!selected.length && identityCategories[settings?.category]) selected = [settings.category];
  selected = [...new Set(selected.filter(name => identityCategories[name]))];
  identityCategoryNames.forEach(name => {
    if (selected.length < minimumCategoryCount && !selected.includes(name)) selected.push(name);
  });
  return selected.slice(0, identityCategoryNames.length);
};
const settingsWithDefaults = settings => {
  const s = { ...identityDefaults, ...settings };
  s.rounds = clampNumber(s.rounds, 1, 20, identityDefaults.rounds);
  s.targetScore = clampNumber(s.targetScore, 1, 5, identityDefaults.targetScore);
  s.turnTime = clampNumber(s.turnTime, 20, 90, identityDefaults.turnTime);
  s.gameFlow = ["externalVoice", "browserVoice"].includes(s.gameFlow) ? s.gameFlow : s.gameFlow === "voice" ? "browserVoice" : "normal";
  s.categories = normalizeCategories(s);
  s.category = s.categories[0] || "";
  if (s.targetScore <= 1) s.newAfterGuess = false;
  return s;
};
const roundLimit = (game, settings) => Math.min(99, clampNumber(game.roundsLimit || settings.rounds, 1, 99, settings.rounds));
const scoreDone = (game, uid, settings) => Number(game.scores?.[uid] || 0) >= settings.targetScore;

function pool(settings, customWords) {
  const selected = normalizeCategories(settings);
  let base = selected.flatMap(name => identityCategories[name] || []);
  const own = Object.values(customWords || {}).flat();
  return [...new Set([...own, ...base])];
}
function categoryForWord(word, settings, customWords) {
  if (Object.values(customWords || {}).flat().includes(word)) return "Wlasne hasla";
  return normalizeCategories(settings).find(name => (identityCategories[name] || []).includes(word)) || "";
}

function identityBotRules(settings) {
  const categoryRules = [...normalizeCategories(settings), "Wlasne hasla"].map(category => ({
    prompt: `Czy moje hasło jest z grupy „${category}”?`,
    matches: candidate => candidate.category === category,
  }));
  const letterRules = [..."ABCDEFGHIJKLMNOPRSTUWYZ"].map(letter => ({
    prompt: `Czy moje hasło zaczyna się na literę ${letter}?`,
    matches: candidate => normalizeAnswer(candidate.word).startsWith(letter.toLowerCase()),
  }));
  return [...categoryRules, ...letterRules];
}

export function identityBotTurn(game, uid, settings, customWords, difficulty) {
  const history = arrayOrEmpty(game.history).filter(row => row.uid === uid);
  const recent = history.slice(history.findLastIndex(row => row.correct) + 1);
  const asked = new Set(recent.map(row => normalizeAnswer(row.text)));
  const rules = identityBotRules(settings);
  const evidence = rules.map(rule => {
    const row = recent.find(entry => normalizeAnswer(entry.text) === normalizeAnswer(rule.prompt));
    const votes = String(row?.answer || "").split("/").map(normalizeAnswer);
    const yes = votes.filter(value => value === "tak" || value === "yes").length;
    const no = votes.filter(value => value === "nie" || value === "no").length;
    return { rule, yes, no };
  }).filter(row => row.yes !== row.no);
  const visibleOthers = new Set(game.order.filter(player => player !== uid).map(player => normalizeAnswer(game.words?.[player])));
  const candidates = pool(settings, customWords)
    .filter(word => !visibleOthers.has(normalizeAnswer(word)) && !asked.has(normalizeAnswer(word)))
    .map(word => ({ word, category: categoryForWord(word, settings, customWords) }));
  const score = candidate => evidence.reduce((sum, row) => sum + Number(row.rule.matches(candidate) === (row.yes > row.no)), 0);
  const maximum = Math.max(...candidates.map(score));
  const plausible = candidates.filter(candidate => score(candidate) === maximum);
  const options = rules.filter(rule => !asked.has(normalizeAnswer(rule.prompt))).map(rule => {
    const yes = plausible.filter(rule.matches).length;
    return { rule, split: Math.min(yes, plausible.length - yes) };
  }).filter(item => item.split > 0).sort((a, b) => b.split - a.split);
  const threshold = { easy: 5, normal: 3, hard: 2, expert: 1 }[difficulty] || 3;
  if (plausible.length && (!options.length || plausible.length <= threshold)) {
    return { type: "guess", text: plausible[Math.floor(Math.random() * plausible.length)].word };
  }
  const choices = options.slice(0, difficulty === "easy" ? 3 : 1);
  const rule = choices[Math.floor(Math.random() * choices.length)]?.rule;
  return rule ? { type: "question", text: rule.prompt } : null;
}

export function identityBotResponse(game, settings, customWords) {
  const pending = game.pending;
  const word = game.words?.[pending?.uid];
  if (!word) return "NIE WIEM";
  if (pending.type === "guess") return normalizeAnswer(pending.text) === normalizeAnswer(word) ? "TAK" : "NIE";
  const text = normalizeAnswer(pending.text);
  const rule = identityBotRules(settings).find(item => normalizeAnswer(item.prompt) === text);
  if (rule) return rule.matches({ word, category: categoryForWord(word, settings, customWords) }) ? "TAK" : "NIE";
  const contains = text.match(/^czy moje haslo (?:zawiera|ma) litere ([a-z])$/)?.[1];
  const begins = text.match(/^czy (?:moje haslo )?zaczyna sie na (?:litere )?([a-z])$/)?.[1];
  if (contains) return normalizeAnswer(word).includes(contains) ? "TAK" : "NIE";
  if (begins) return normalizeAnswer(word).startsWith(begins) ? "TAK" : "NIE";
  return "NIE WIEM";
}

function drawWord(game, uid, settings, customWords) {
  const words = pool(settings, customWords);
  const used = new Set([
    ...Object.values(game.words || {}),
    ...Object.values(game.wordHistory || {}).flatMap(entries => arrayOrEmpty(entries).map(entry => entry.word)),
    ...(customWords?.[uid] || []),
  ].filter(Boolean));
  const choices = shuffle(words).filter(word => !used.has(word));
  return choices[0] || shuffle(words)[0] || "tajemnicza postac";
}

function ensureWordHistory(game, players) {
  game.wordHistory = objectOrEmpty(game.wordHistory);
  players.forEach(uid => {
    if (!Array.isArray(game.wordHistory[uid])) {
      game.wordHistory[uid] = game.words?.[uid] ? [{ word: game.words[uid], startRound: 1, endRound: null }] : [];
    }
  });
  Object.keys(game.wordHistory).forEach(uid => { if (!players.includes(uid)) delete game.wordHistory[uid]; });
}

function closeWordHistory(game, uid, endRound = game.round) {
  const entries = game.wordHistory?.[uid];
  const last = Array.isArray(entries) ? entries[entries.length - 1] : null;
  if (last && !last.endRound) last.endRound = Math.max(Number(last.startRound) || 1, Number(endRound) || 1);
}

function assignNewWord(game, uid, settings, customWords) {
  const word = drawWord(game, uid, settings, customWords);
  game.words[uid] = word;
  const category = categoryForWord(word, settings, customWords);
  game.wordCategories ||= {};
  game.wordCategories[uid] = category;
  game.categoryUsage = bumpUsage(objectOrEmpty(game.categoryUsage), category);
  game.wordHistory[uid] ||= [];
  game.wordHistory[uid].push({ word, category, startRound: Math.max(1, Number(game.round) || 1), endRound: null });
}

export function createIdentityGame(players, settings, customWords = {}) {
  const s = settingsWithDefaults(settings);
  const words = {};
  const wordCategories = {};
  const categoryUsage = usageFromSettings(s);
  const wordHistory = Object.fromEntries(players.map(uid => [uid, []]));
  players.forEach(uid => {
    words[uid] = drawWord({ words, wordHistory }, uid, s, customWords);
    wordCategories[uid] = categoryForWord(words[uid], s, customWords);
    bumpUsage(categoryUsage, wordCategories[uid]);
    wordHistory[uid].push({ word: words[uid], category:wordCategories[uid], startRound: 1, endRound: null });
  });
  const order = shuffle(players);
  return {
    phase: "turn",
    order,
    turnIndex: 0,
    round: 1,
    roundsLimit: s.rounds,
    words,
    wordCategories,
    categoryUsage,
    wordHistory,
    history: [],
    responses: {},
    extendVotes: {},
    pending: null,
    letterHints: {},
    passUses: {},
    purchaseUses: {},
    scores: Object.fromEntries(players.map(uid => [uid, 0])),
    phaseEndsAt: now() + s.turnTime * 1000,
  };
}

function normalizeIdentityGame(game, players = []) {
  game.history = arrayOrEmpty(game.history);
  game.responses = objectOrEmpty(game.responses);
  game.extendVotes = objectOrEmpty(game.extendVotes);
  game.scores = objectOrEmpty(game.scores);
  game.words = objectOrEmpty(game.words);
  game.wordCategories = objectOrEmpty(game.wordCategories);
  game.categoryUsage = objectOrEmpty(game.categoryUsage);
  game.letterHints = objectOrEmpty(game.letterHints);
  game.passUses = objectOrEmpty(game.passUses);
  game.purchaseUses = objectOrEmpty(game.purchaseUses);
  game.order = Array.isArray(game.order) ? game.order : (players.length ? [...players] : Object.keys(game.words));
  if (!Number.isFinite(Number(game.turnIndex))) game.turnIndex = 0;
  if (!Number.isFinite(Number(game.round))) game.round = 1;
  ensureWordHistory(game, players.length ? players : game.order);
  return game;
}

function finishGame(game, settings) {
  game.order.forEach(uid => closeWordHistory(game, uid, Math.min(Number(game.round) || 1, roundLimit(game, settings))));
  game.phase = "results";
  game.pending = null;
  game.responses = {};
  game.extendVotes = {};
  game.phaseEndsAt = null;
}

function startExtendVote(game, settings) {
  if (!settings.endAfterRounds || roundLimit(game, settings) >= 99) return finishGame(game, settings);
  game.phase = "extendVote";
  game.pending = null;
  game.responses = {};
  game.extendVotes = {};
  game.phaseEndsAt = now() + 15000;
}

function advance(game, settingsRaw, customWords) {
  const settings = settingsWithDefaults(settingsRaw);
  game.pending = null;
  game.responses = {};
  game.repeatUntil = null;
  if (!game.order.some(uid => !scoreDone(game, uid, settings))) return finishGame(game, settings);

  let checked = 0;
  while (checked < game.order.length) {
    game.turnIndex++;
    if (game.turnIndex >= game.order.length) {
      game.turnIndex = 0;
      game.round++;
      if (settings.endAfterRounds && game.round > roundLimit(game, settings)) return startExtendVote(game, settings);
    }
    if (!scoreDone(game, game.order[game.turnIndex], settings)) break;
    checked++;
  }
  if (checked >= game.order.length) return finishGame(game, settings);
  game.phase = "turn";
  game.phaseEndsAt = now() + settings.turnTime * 1000;
}

function settleExtendVote(game, players, settingsRaw, forceEnd = false) {
  const settings = settingsWithDefaults(settingsRaw);
  const votes = Object.values(game.extendVotes || {});
  const yes = votes.filter(Boolean).length;
  const no = votes.length - yes;
  if (!forceEnd && yes > no && roundLimit(game, settings) < 99) {
    game.roundsLimit = roundLimit(game, settings) + 1;
    game.phase = "turn";
    game.extendVotes = {};
    game.turnIndex = Math.max(0, Math.min(game.turnIndex || 0, game.order.length - 1));
    if (scoreDone(game, game.order[game.turnIndex], settings)) advance(game, settings, {});
    else game.phaseEndsAt = now() + settings.turnTime * 1000;
    return;
  }
  finishGame(game, settings);
}

export const IdentityEngine = {
  revealLetter(game, uid, settingsRaw, source = "identity-insight") {
    const settings = settingsWithDefaults(settingsRaw);
    normalizeIdentityGame(game);
    if (game.phase === "results") return "Gra jest już zakończona.";
    const word = String(game.words?.[uid] || "");
    if (!word) return "Nie znaleziono twojego hasła.";
    const round = Math.max(1, Number(game.round) || 1);
    const previous = game.letterHints?.[uid];
    if (previous?.round === round) return "W tej rundzie znasz już podpowiedź.";
    if (source === "identity-letter" && game.purchaseUses?.[uid]?.[source] === round) return "Ta litera została już kupiona w tej rundzie.";
    const visible = [...word].map((letter, index) => ({ letter, index })).filter(item => /\S/.test(item.letter));
    if (!visible.length) return "To hasło nie ma litery do pokazania.";
    const picked = visible[Math.floor(Math.random() * visible.length)];
    game.letterHints[uid] = { round, index:picked.index, letter:picked.letter, source };
    if (source === "identity-letter") {
      game.purchaseUses[uid] = { ...(game.purchaseUses[uid] || {}), [source]:round };
    } else {
      game.passUses[uid] = { ...(game.passUses[uid] || {}), [source]:round };
    }
    return null;
  },
  submit(game, uid, text, type, settingsRaw, customWords) {
    const settings = settingsWithDefaults(settingsRaw);
    normalizeIdentityGame(game);
    if (game.phase !== "turn" || game.order[game.turnIndex] !== uid) return "To nie jest twoja tura.";
    if (scoreDone(game, uid, settings)) return "Masz juz komplet punktow.";
    if (!text.trim()) return "Wpisz pytanie lub odpowiedz.";
    const correct = type === "guess" && normalizeAnswer(text) === normalizeAnswer(game.words[uid]);
    game.pending = { uid, text: text.trim(), type, correct };
    if (correct) {
      game.scores[uid] = (game.scores[uid] || 0) + 1;
      game.history.push({ ...game.pending, answer: "TRAFIONE" });
      if (scoreDone(game, uid, settings)) closeWordHistory(game, uid, game.round);
      else if (settings.newAfterGuess) { closeWordHistory(game, uid, game.round); assignNewWord(game, uid, settings, customWords); }
      advance(game, settings, customWords);
    } else if (settings.gameFlow === "externalVoice" && type === "guess") {
      game.history.push({ ...game.pending, answer: "NIE TRAFIONE" });
      advance(game, settings, customWords);
    } else {
      game.phase = "responses";
      game.responses = {};
      game.phaseEndsAt = now() + settings.turnTime * 1000;
    }
  },
  voiceQuestion(game, uid, settingsRaw) {
    const settings = settingsWithDefaults(settingsRaw);
    normalizeIdentityGame(game);
    if (!["externalVoice", "browserVoice"].includes(settings.gameFlow)) return "Ten pokoj nie jest w trybie glosowym.";
    if (game.phase !== "turn" || game.order[game.turnIndex] !== uid) return "To nie jest twoja tura.";
    game.pending = { uid, text: "Pytanie glosowe", type: "question", correct: false, voice: true };
    if (settings.gameFlow === "externalVoice") {
      game.history.push({ ...game.pending, answer: "POZA GRA" });
      advance(game, settings, {});
      return null;
    }
    game.phase = "responses";
    game.responses = {};
    game.repeatUntil = null;
    game.phaseEndsAt = now() + settings.turnTime * 1000;
  },
  respond(game, uid, response, settingsRaw, customWords) {
    normalizeIdentityGame(game);
    if (game.phase !== "responses") return "Pytanie nie oczekuje juz na odpowiedzi.";
    if (uid === game.pending?.uid) return "Aktywny gracz nie odpowiada na wlasne pytanie.";
    if (uid in game.responses) return "Twoja odpowiedz zostala juz zapisana.";
    game.responses[uid] = response;
    const needed = game.order.filter(id => id !== game.pending?.uid).length;
    if (Object.keys(game.responses).length >= needed) {
      game.history.push({ ...game.pending, answer: Object.values(game.responses).join(" / ") });
      advance(game, settingsRaw, customWords);
    }
    return null;
  },
  repeat(game, uid) {
    normalizeIdentityGame(game);
    if (game.phase !== "responses") return "Powtorke mozna prosic tylko podczas odpowiedzi.";
    if (Number(game.repeatUntil || 0) > now()) return "Powtórka jest już aktywna.";
    game.repeatUntil = now() + 15000;
    game.phaseEndsAt = Math.max(Number(game.phaseEndsAt) || 0, game.repeatUntil);
    game.repeatBy = uid;
    return null;
  },
  extendVote(game, uid, addRound, players, settingsRaw) {
    normalizeIdentityGame(game, players);
    if (game.phase !== "extendVote") return "Teraz nie ma glosowania nad dogrywka.";
    game.extendVotes[uid] = Boolean(addRound);
    const eligible = players?.length ? players : game.order;
    if (eligible.every(id => id in game.extendVotes)) settleExtendVote(game, eligible, settingsRaw);
    return null;
  },
  timeout(game, settingsRaw, customWords) {
    normalizeIdentityGame(game);
    const settings = settingsWithDefaults(settingsRaw);
    if (game.phase === "extendVote") return settleExtendVote(game, game.order, settings, true);
    if (game.phase === "turn") game.history.push({ uid: game.order[game.turnIndex], text: "brak pytania", type: "miss", answer: "CZAS" });
    else if (game.phase === "responses") game.history.push({ ...game.pending, answer: "CZAS" });
    advance(game, settings, customWords);
  },
};

export function renderIdentityLobbySettings(room, isHost) {
  const s = settingsWithDefaults(room.settings);
  const players = Math.max(1, Number(room.players?.length) || 1);
  const totalMinutes = Math.ceil((s.turnTime * s.rounds * players) / 60);
  const extraRoundMinutes = Math.ceil((s.turnTime * players) / 60);
  const newCharacterDisabled = s.targetScore <= 1;
  const usage = room.game?.categoryUsage || room.settings?.categoryUsage || {};
  const categoryChecks = identityCategoryNames.map(name => `<label class="check category-chip"><span><input data-identity-category="${escapeHtml(name)}" type="checkbox" ${s.categories.includes(name) ? "checked" : ""} ${isHost ? "" : "disabled"}> ${escapeHtml(name)}</span><span class="category-count">${Number(usage[name] || 0)}/${identityCategoryCounts[name] || 0}</span></label>`).join("");
  const flowNote = s.gameFlow === "browserVoice"
    ? "Voice chat w grze: strona poprosi o mikrofon i sama przelacza, kto moze mowic."
    : s.gameFlow === "externalVoice"
      ? "Glos poza gra: rozmawiacie przez Discorda lub inny komunikator, a strona tylko pilnuje tur."
      : "Tryb pisany: pytania i odpowiedzi ida przez ekran gry.";
  return `<div class="impostor-settings-grid">
<label>Tryb gry<select data-identity-setting="gameFlow" ${isHost ? "" : "disabled"}><option value="normal" ${s.gameFlow === "normal" ? "selected" : ""}>Tekstowy</option><option value="externalVoice" ${s.gameFlow === "externalVoice" ? "selected" : ""}>Glosowy poza gra</option><option value="browserVoice" ${s.gameFlow === "browserVoice" ? "selected" : ""}>Voice chat w grze</option></select></label>
<label>Czas tury <b>${s.turnTime}s</b><input data-identity-setting="turnTime" type="range" min="20" max="90" step="5" value="${s.turnTime}" ${isHost ? "" : "disabled"}></label>
<label>Liczba rund<select data-identity-setting="rounds" ${isHost ? "" : "disabled"}>${Array.from({ length:20 }, (_, index) => index + 1).map(n => `<option value="${n}" ${s.rounds === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
<label>Gramy do<select data-identity-setting="targetScore" ${isHost ? "" : "disabled"}>${[1,2,3,4,5].map(n => `<option value="${n}" ${s.targetScore === n ? "selected" : ""}>${n} ${n === 1 ? "trafienie" : "trafienia"}</option>`).join("")}</select></label>
<label>Odpowiedzi<select data-identity-setting="responseMode" ${isHost ? "" : "disabled"}><option value="binary" ${s.responseMode === "binary" ? "selected" : ""}>TAK / NIE</option><option value="extended" ${s.responseMode === "extended" ? "selected" : ""}>TAK / NIE / NIE WIEM / CZESCIOWO</option></select></label>
<label class="check"><input data-identity-setting="oneGuess" type="checkbox" ${s.oneGuess ? "checked" : ""} ${isHost ? "" : "disabled"}> Jedna proba zgadniecia na ture</label>
<label class="check ${newCharacterDisabled ? "muted" : ""}"><input data-identity-setting="newAfterGuess" type="checkbox" ${s.newAfterGuess ? "checked" : ""} ${isHost && !newCharacterDisabled ? "" : "disabled"}> Nowa postac po trafieniu${newCharacterDisabled ? " (nie dotyczy gry do 1)" : ""}</label>
<label class="check"><input data-identity-setting="endAfterRounds" type="checkbox" ${s.endAfterRounds ? "checked" : ""} ${isHost ? "" : "disabled"}> Glosowanie po X rundach</label>
<label class="check"><input data-identity-setting="playerWordsEnabled" type="checkbox" ${s.playerWordsEnabled ? "checked" : ""} ${isHost ? "" : "disabled"}> Hasla graczy</label></div>
<div class="custom-words"><label>Kategorie hasel - wybierz minimum 3</label><div class="impostor-settings-grid">${categoryChecks}</div></div>
<p class="tiny identity-mode-note">Szacowany czas gry: okolo ${totalMinutes} min. Kazda dodatkowa runda doda okolo ${extraRoundMinutes} min.</p>
<p class="tiny identity-mode-note">${escapeHtml(flowNote)}</p>
${s.playerWordsEnabled ? `<div class="custom-words"><label>Twoje wlasne hasla (1-5, oddziel przecinkami)</label><div class="row"><input id="identity-custom-words" value="${escapeHtml((room.customWords?.[room.viewerUid] || []).join(", "))}" placeholder="np. Shrek, lodowka, Warszawa"><button id="save-identity-words">Zapisz hasla</button></div></div>` : ""}`;
}
export function stopIdentityTimer() {
  clearInterval(timerId);
  timerId = null;
  lastCountdown = null;
}

const timer = g => g.phaseEndsAt ? `<div class="timer-box"><b id="identity-timer">${Math.max(0, Math.ceil((g.phaseEndsAt - now()) / 1000))}s</b></div>` : "";

function identityBoard(game, accounts, currentUser, active, settings) {
  return `<section class="identity-board">${game.order.map(uid => {
    const done = scoreDone(game, uid, settings);
    const visibleWord = uid !== currentUser || game.phase === "results" ? game.words[uid] : "";
    return `<article class="identity-player-card ${uid === active ? "active-identity-card" : ""} ${uid === currentUser ? "own-identity-card" : ""} ${done ? "identity-card-done" : ""}">
      <span class="identity-card-pin"></span>
      ${avatarHtml(accounts[uid], "identity-avatar")}
      <span class="identity-card-name"><span class="nick ${safeCosmeticClass(accounts[uid]?.selectedNickEffect) || "defaultNick"}">${escapeHtml(accounts[uid]?.nick || "Gracz")}</span>${levelBadgeHtml(accounts[uid])}</span>
      <div class="identity-card-word">${escapeHtml(visibleWord || (uid === currentUser ? "???" : "ukonczone"))}${identityInfoButton(visibleWord, game.wordCategories?.[uid])}</div>
      <small>${done ? "ukonczone" : uid === currentUser ? `${game.scores[uid] || 0}/${settings.targetScore} pkt` : `${game.scores[uid] || 0} pkt`}</small>
    </article>`;
  }).join("")}</section>`;
}

function notepadHtml(roomId, currentUser) {
  const key = `identity-notes:${roomId}:${currentUser}`;
  let value = "";
  try { value = localStorage.getItem(key) || ""; } catch {}
  return `<section class="panel identity-notepad"><div class="section-heading"><div><p class="eyebrow">NOTATNIK</p><h3>Twoje prywatne notatki</h3></div></div><textarea id="identity-notepad" data-note-key="${escapeHtml(key)}" placeholder="Pisz, co chcesz. Tego nie widza inni gracze.">${escapeHtml(value)}</textarea></section>`;
}

function resultsHistory(game, accounts) {
  const limit = roundLimit(game, settingsWithDefaults({ rounds: game.roundsLimit || game.round || 1 }));
  return `<div class="identity-history-grid">${game.order.map(uid => {
    const entries = arrayOrEmpty(game.wordHistory?.[uid]);
    return `<article class="identity-history-column">${mini(accounts[uid])}<div class="identity-history-items">${entries.map(item => {
      const start = Number(item.startRound) || 1;
      const end = Number(item.endRound) || Math.min(limit, Number(game.round) || limit);
      const label = start === end ? `runda ${start}` : `rundy ${start}-${end}`;
      return `<p><span class="identity-history-word"><b>${escapeHtml(item.word || "???")}</b>${identityInfoButton(item.word, item.category)}</span><small>${label}</small></p>`;
    }).join("") || '<p class="muted">Brak hasel.</p>'}</div></article>`;
  }).join("")}</div>`;
}

function normalTurnHtml(me, active, accounts) {
  return me
    ? `<form id="identity-form"><input id="identity-input" placeholder="zadaj pytanie albo zgadnij"><div class="choice-row"><button class="primary" data-identity-type="question">Zadaj pytanie</button><button data-identity-type="guess">Zgaduje</button></div></form>`
    : `<div class="waiting-state"><span class="waiting-pulse">...</span><h3>Teraz pyta ${escapeHtml(accounts[active]?.nick || "inny gracz")}</h3><p>Czekaj na pytanie. Potem wybierzesz odpowiedz.</p></div>`;
}

function voiceTurnHtml(me, active, accounts, gameFlow) {
  const external = gameFlow === "externalVoice";
  return me
    ? `<div class="identity-voice-box"><p class="eyebrow">${external ? "GLOS POZA GRA" : "TRYB GLOSOWY"}</p><h3>Zadaj pytanie na głos</h3><p>${external ? "Zadaj pytanie na Discordzie lub innym komunikatorze. Kliknij po pytaniu, zeby tura poszla dalej, albo wpisz zgadywana postac." : "Po pytaniu oddaj głos grupie. Gdy już wiesz, kim jesteś, wpisz odpowiedź."}</p><button class="primary" id="identity-voice-question">Zadałem pytanie</button><form id="identity-form" class="identity-guess-form"><input id="identity-input" placeholder="wpisz, kim jesteś"><button data-identity-type="guess">Zgaduję</button></form></div>`
    : `<div class="waiting-state voice-listen"><span class="waiting-pulse">ON</span><h3>Słuchaj pytania od ${escapeHtml(accounts[active]?.nick || "gracza")}</h3><p>${external ? "Odpowiedzcie poza strona. Gra przejdzie dalej, gdy aktywny gracz kliknie, ze zadal pytanie, albo skonczy sie czas." : "Po pytaniu gra odda głos grupie."}</p></div>`;
}

function identityHintHtml(game, accounts, currentUser, settings = {}) {
  const hint = game.letterHints?.[currentUser];
  const owned = hasGamePass(accounts?.[currentUser], "identity-insight");
  const paidUsed = game.purchaseUses?.[currentUser]?.["identity-letter"] === Number(game.round || 1);
  const round = Number(game.round || 1);
  if (hint?.round === round) return `<div class="identity-private-hint"><b>🔍 Twoja podpowiedź</b><span>Litera #${Number(hint.index) + 1}: <strong>${escapeHtml(hint.letter)}</strong></span></div>`;
  if (owned) return `<button class="ghost identity-hint-button" data-identity-insight>🔍 Pokaż jedną literę za darmo</button>`;
  return settings.gamePurchases === false ? "" : `<button class="ghost identity-hint-button" data-identity-letter ${paidUsed ? "disabled" : ""}>🔤 Kup jedną literę za 500$</button>`;
}

export function voiceControlsHtml() {
  return '<section class="identity-voice-controls"><div><p class="eyebrow">CZAT GŁOSOWY</p><div aria-live="polite"><h3></h3><p data-identity-voice-detail></p></div></div><div class="choice-row"><button id="identity-enable-voice">Dołącz do rozmowy</button><button class="ghost" id="identity-toggle-mic" disabled>Wycisz</button></div></section>';
}

export function updateIdentityVoiceControls(root,state) {
  const panel=root.querySelector(".identity-voice-controls");
  if(!panel) return;
  const failed=state.error||state.connectionFailed;
  const speaking=state.connected&&state.allowedToSpeak&&!state.manualMuted;
  const label=failed?"Problem z czatem głosowym":state.requesting?"Prośba o mikrofon…":!state.connected?"Mikrofon nieaktywny":state.manualMuted?"Mikrofon wyciszony":speaking?"Możesz mówić":"Tryb słuchania";
  const detail=state.error||(state.connectionFailed?"Nie udało się połączyć głosu z częścią graczy.":state.audioBlocked?"Przeglądarka wstrzymała dźwięk.":state.connected?`Połączono z ${state.remoteCount}/${state.peerCount} graczy.`:"Każdy gracz dołącza do rozmowy na swoim urządzeniu.");
  for(const [selector,text] of [["h3",label],["[data-identity-voice-detail]",detail],["#identity-enable-voice",failed?"Połącz ponownie":state.audioBlocked?"Włącz dźwięk":state.connected?"Dołączono":"Dołącz do rozmowy"],["#identity-toggle-mic",state.manualMuted?"Odcisz":"Wycisz"]]) {
    const element=panel.querySelector(selector);
    if(element.textContent!==text) element.textContent=text;
  }
  panel.classList.toggle("voice-error",Boolean(failed));
  panel.classList.toggle("voice-speaking",speaking&&!failed);
  panel.querySelector("#identity-enable-voice").disabled=Boolean(state.requesting||(state.connected&&!failed&&!state.audioBlocked));
  panel.querySelector("#identity-toggle-mic").disabled=!state.connected;
}

function responsesHtml(game, currentUser, accounts, answers, settings) {
  const active = game.pending?.uid;
  const me = active === currentUser;
  const browserVoice = settings.gameFlow === "browserVoice";
  const repeatActive = Number(game.repeatUntil || 0) > now();
  if (me) {
    return `<p>${game.pending?.voice ? "Pytanie zostało zadane na głos." : `Twoje pytanie: <b>${escapeHtml(game.pending?.text || "")}</b>`}</p><div class="waiting-state ${repeatActive ? "repeat-active" : ""}"><span class="waiting-pulse">${repeatActive ? "15" : "..."}</span><h3>${repeatActive ? "Powtórka aktywna" : "Czekamy na odpowiedzi grupy"}</h3><p>${repeatActive ? "Powtórz pytanie na głos. Po chwili grupa znowu odpowie." : "Znajomi odpowiadają teraz na twoje pytanie."}</p>${browserVoice ? '<button id="identity-repeat">Możesz powtórzyć?</button>' : ""}</div>`;
  }
  if (currentUser in game.responses) {
    return `<div class="waiting-state"><span class="waiting-pulse">OK</span><h3>Twoja odpowiedź została zapisana</h3><p>Czekamy jeszcze na ${Math.max(0, game.order.length - 1 - Object.keys(game.responses).length)} graczy.</p>${browserVoice ? '<button id="identity-repeat">Możesz powtórzyć?</button>' : ""}</div>`;
  }
  return `<p>${game.pending?.voice ? `${escapeHtml(accounts[active]?.nick || "Gracz")} zadał pytanie na głos.` : escapeHtml(game.pending?.text || "")}</p><div class="choice-row">${answers.map(a => `<button data-identity-response="${a}">${a}</button>`).join("")}</div>${browserVoice ? '<div class="choice-row"><button id="identity-repeat">Możesz powtórzyć?</button></div>' : ""}`;
}

export function renderIdentityGame(root, { room, accounts, currentUser }, actions) {
  stopIdentityTimer();
  const g = normalizeIdentityGame(room.game, room.players);
  const s = settingsWithDefaults(room.settings);
  g.scores ||= Object.fromEntries(room.players.map(uid => [uid, 0]));
  g.roundsLimit ||= s.rounds;
  const active = g.order[g.turnIndex];
  const me = active === currentUser;
  if (g.phase === "results") Effects.play("roundWin", `${room.roomId}:identity:results`);
  const answers = s.responseMode === "binary" ? ["TAK", "NIE"] : ["TAK", "NIE", "NIE WIEM", "CZESCIOWO"];
  const roundText = `RUNDA ${Math.min(g.round, roundLimit(g, s))}/${roundLimit(g, s)}`;
  const main = g.phase === "results"
    ? `<section class="panel center identity-results"><h1>Koniec gry</h1><div class="final-ranking">${Object.entries(g.scores).sort((a,b) => b[1] - a[1]).map(([uid,n], index, rows) => { const topScore = Math.max(0, ...rows.map(([,score]) => Number(score) || 0)); return `<article><b>#${index + 1}</b>${resultPlayerMiniHtml(accounts[uid], Number(n) === topScore && topScore > 0 ? "win" : "lose")}<strong>${n} pkt</strong></article>`; }).join("")}</div><h2>Kto kim byl</h2>${resultsHistory(g, accounts)}<button class="primary" id="identity-again">Wroc do lobby</button></section>`
    : g.phase === "extendVote"
      ? `<section class="panel identity-main center"><div class="game-top"><div><p class="eyebrow">DOGRYWKA</p><h1>Dodajemy jeszcze jedną rundę?</h1></div>${timer(g)}</div><p class="muted">Głosowanie kończy grę, jeżeli grupa nie chce dogrywki.</p><div class="choice-row"><button class="primary" data-identity-extend="true">Dodaj rundę</button><button data-identity-extend="false">Kończymy</button></div><div class="vote-details">${Object.entries(g.extendVotes || {}).map(([uid, vote]) => `<span>${escapeHtml(accounts[uid]?.nick || "Gracz")}: ${vote ? "jeszcze jedna" : "koniec"}</span>`).join("")}</div></section>`
      : `<section class="panel identity-main"><div class="game-top"><div><p class="eyebrow">${roundText} - ${s.gameFlow === "normal" ? "PISANY" : s.gameFlow === "browserVoice" ? "VOICE CHAT" : "GLOS POZA GRA"}</p><h1>${escapeHtml(accounts[active]?.nick || "Gracz")} zgaduje</h1></div>${timer(g)}</div><div class="identity-turn-token">${me ? "Twoja kolej. Patrz na karty znajomych i odkryj wlasna postac." : `${escapeHtml(accounts[active]?.nick || "Gracz")} probuje odkryc swoja karte.`}</div>${identityHintHtml(g, accounts, currentUser, s)}${s.gameFlow === "browserVoice" ? voiceControlsHtml() : ""}${g.phase === "turn" ? (s.gameFlow === "normal" ? normalTurnHtml(me, active, accounts) : voiceTurnHtml(me, active, accounts, s.gameFlow)) : responsesHtml(g, currentUser, accounts, answers, s)}</section>`;

  root.innerHTML = `<main class="page identity-page board-shell enter"><section class="identity-table"><p class="eyebrow">STOL GRACZY</p>${identityBoard(g, accounts, currentUser, active, s)}</section>${main}<section class="identity-side-grid">${notepadHtml(room.roomId, currentUser)}<section class="panel"><h3>Historia</h3><div class="clue-list">${g.history.slice(-10).reverse().map(h => `<div class="clue"><b>${escapeHtml(accounts[h.uid]?.nick || "Gracz")}</b><span>${escapeHtml(h.text || "")}</span><small>${escapeHtml(h.answer || "")}</small></div>`).join("") || '<p class="muted">Brak pytan.</p>'}</div></section></section><button class="ghost" id="leave-room">Wyjdz</button></main>`;

  root.querySelector(".identity-page").insertAdjacentHTML("beforeend", '<dialog class="identity-info-dialog" aria-labelledby="identity-info-title"><form method="dialog"><button class="ghost" aria-label="Zamknij">✕</button></form><h2 id="identity-info-title"></h2><p></p></dialog>');
  bindIdentityInfo(root);
  $("#leave-room").addEventListener("click", actions.leaveRoom);
  $("#identity-again")?.addEventListener("click", actions.returnToRoom);
  $("#identity-voice-question")?.addEventListener("click", () => actions.identityVoiceQuestion());
  $("#identity-repeat")?.addEventListener("click", () => actions.identityRepeatRequest());
  updateIdentityVoiceControls(root,actions.identityVoiceState?.() || {});
  $("#identity-enable-voice")?.addEventListener("click", () => actions.identityEnableVoice?.());
  $("#identity-toggle-mic")?.addEventListener("click", () => actions.identityToggleMic?.());
  $("#identity-notepad")?.addEventListener("input", event => {
    try { localStorage.setItem(event.currentTarget.dataset.noteKey, event.currentTarget.value); } catch {}
  });
  root.querySelectorAll("[data-identity-type]").forEach(b => b.addEventListener("click", e => {
    e.preventDefault();
    actions.identitySubmit($("#identity-input")?.value || "", b.dataset.identityType);
  }));
  root.querySelectorAll("[data-identity-response]").forEach(b => b.addEventListener("click", () => actions.identityRespond(b.dataset.identityResponse)));
  root.querySelectorAll("[data-identity-extend]").forEach(b => b.addEventListener("click", () => actions.identityExtendVote(b.dataset.identityExtend === "true")));
  root.querySelector("[data-identity-insight]")?.addEventListener("click", () => actions.identityRevealLetter("identity-insight"));
  root.querySelector("[data-identity-letter]")?.addEventListener("click", () => actions.identityRevealLetter("identity-letter"));
  if (g.phase !== "results") startTimer(actions);
}

function startTimer(actions) {
  timerId = setInterval(() => {
    const el = $("#identity-timer");
    if (!el) return;
    const left = Math.max(0, Number(el.textContent.replace("s", "")) - 1);
    el.textContent = `${left}s`;
    if (left > 0 && left <= 3 && lastCountdown !== left) { lastCountdown = left; Audio.play("countdown"); }
    if (!left) { stopIdentityTimer(); actions.identityTimeout(); }
  }, 1000);
}
