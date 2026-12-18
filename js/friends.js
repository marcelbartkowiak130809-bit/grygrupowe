import { avatarHtml, escapeHtml, icon } from "./utils.js?v=20261217-10";

const incomingRequests = account => account?.friendRequests?.incoming || {};
const outgoingRequests = account => account?.friendRequests?.outgoing || {};
export const friendRequestCount = account => Object.keys(incomingRequests(account)).length;
const escape = escapeHtml;

function playerStatus(uid, rooms, presence) {
  if (!presence[uid]) return { label:"Offline", kind:"offline", rank:2 };
  const room = rooms.filter(item => ["lobby","playing"].includes(item.status) && item.players?.includes(uid))
    .sort((a,b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))[0];
  if (!room) return { label:"Dostępny", kind:"online", rank:0 };
  return {
    label:room.status === "lobby" ? "W lobby" : "W grze",
    detail:`${room.modeName} · ${room.players.length}/${room.maxPlayers}`, room,
    kind:room.status === "lobby" ? "online" : "playing", rank:room.status === "lobby" ? 0 : 1,
  };
}

function playerRow(player, status, controls = "") {
  return `<article class="friend-row">
    <div class="friend-player">${avatarHtml(player, "friend-avatar")}<div>
      <b>${escape(player.nick || "Gracz")}</b>
      <small class="friend-status friend-status-${status.kind}">${status.label}</small>
      ${status.detail ? `<small>${escape(status.detail)}</small>` : ""}
    </div></div><div class="friend-actions">${controls}</div>
  </article>`;
}

const control = (action, id, label, style = "ghost", room = "") =>
  `<button type="button" class="${style}" data-friend-action="${action}" data-id="${escape(id)}"${room ? ` data-room="${escape(room)}"` : ""}>${label}</button>`;
const statusLabel = label => `<span class="friend-action-status">${label}</span>`;

function requestTitle(request, nick) {
  if (request.type === "gameInvite") return `${nick} zaprasza Cię do gry`;
  if (request.type === "joinRequest") return `${nick} chce dołączyć do Twojej gry`;
  return `${nick} zaprasza Cię do znajomych`;
}

function requestRow(request, directory, sent = false) {
  const uid = sent ? request.toUid : request.fromUid;
  const player = directory[uid] || { nick:(sent ? request.toNick : request.fromNick) || "Gracz" };
  const title = sent ? player.nick : requestTitle(request, player.nick);
  const detail = request.type === "friend"
    ? (sent ? "Zaproszenie do znajomych" : "")
    : [sent ? (request.type === "joinRequest" ? "Prośba o dołączenie" : "Zaproszenie do gry") : request.message, request.modeName, request.players].filter(Boolean).join(" · ");
  const buttons = sent ? control("cancel", request.id, "Anuluj")
    : control(request.type === "gameInvite" ? "join" : request.type === "joinRequest" ? "allowJoin" : "accept",
      request.id, request.type === "gameInvite" ? "Dołącz" : "Przyjmij", "primary") + control("reject", request.id, "Odrzuć");
  return `<article class="friend-request-row"><div>${avatarHtml(player, "friend-avatar")}<div>
    <b>${escape(title)}</b>${detail ? `<small>${escape(detail)}</small>` : ""}
    ${sent ? "<small>Czeka na odpowiedź</small>" : ""}
  </div></div><div class="friend-actions">${buttons}</div></article>`;
}

const tabs = [
  ["friends","Znajomi"],
  ["people","Zaproszenia"],
  ["games","Do gry"],
  ["outgoing","Wysłane"],
];

export function friendsModal({ actions, inviteMode, tab:initialTab = "friends" }) {
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.dataset.friendsPanel = "";
  modal.innerHTML = `<section class="modal friends-modal enter" role="dialog" aria-modal="true" aria-labelledby="friends-title">
    <div class="modal-title"><div><p class="eyebrow">SPOŁECZNOŚĆ</p><h2 id="friends-title">${inviteMode ? "Zaproś znajomych do gry" : "Znajomi"}</h2></div>
    <button class="icon-btn" data-friends-close aria-label="Zamknij">${icon("x",18)}</button></div>
    <nav class="friends-tabs" aria-label="Panel znajomych"></nav>
    <form class="friend-search"><input type="search" aria-label="Nick gracza" placeholder="Wpisz nick gracza" maxlength="18" autocomplete="off"><button class="primary">Szukaj</button></form>
    <div class="friend-search-results"></div><div class="friends-list"></div>
  </section>`;
  const tabBar = modal.querySelector(".friends-tabs"), form = modal.querySelector(".friend-search");
  const search = modal.querySelector(".friend-search-results"), list = modal.querySelector(".friends-list");
  let tab = initialTab, results = null, onlineOnly = false, timer;
  const busy = new Set();
  const views = new WeakMap();

  const replaceContent = (container, html) => {
    if (views.get(container) !== html) {
      container.innerHTML = html;
      views.set(container, html);
    }
  };

  function render() {
    const account = actions.getAccount();
    if (!account) return close();
    const directory = actions.getFriendDirectory(), rooms = actions.getRooms(), presence = actions.getPresence();
    const incoming = incomingRequests(account), outgoing = Object.values(outgoingRequests(account));
    const people = Object.values(incoming).filter(item => item.type === "friend");
    const games = Object.values(incoming).filter(item => item.type !== "friend");
    const friendIds = account.friends || [];
    const amounts = { friends:friendIds.length, people:people.length, games:games.length, outgoing:outgoing.length };
    replaceContent(tabBar, tabs.map(([id,label]) => `<button type="button" data-friends-tab="${id}" class="${tab === id ? "active" : ""}" aria-pressed="${tab === id}">${label}${amounts[id] ? ` <b>${amounts[id]}</b>` : ""}</button>`).join(""));
    form.hidden = tab !== "friends" || inviteMode;
    if (form.hidden || results === null) replaceContent(search, "");
    else replaceContent(search, results.length ? `<h3>Wyniki wyszukiwania</h3>${results.map(({ uid, ...player }) => {
      const received = people.find(item => item.fromUid === uid);
      const button = friendIds.includes(uid) ? statusLabel("Znajomy")
        : received ? control("accept", received.id, "Przyjmij", "primary")
        : outgoing.some(item => item.type === "friend" && item.toUid === uid) ? statusLabel("Wysłano")
        : control("add", uid, "Zaproś", "primary");
      return playerRow(player, playerStatus(uid, rooms, presence), button);
    }).join("")}` : `<p class="muted" role="status">Nie znaleziono gracza o takim nicku.</p>`);

    let content;
    if (tab === "friends") {
      const friends = friendIds.map(uid => ({
        uid, player:directory[uid] || { nick:Object.values(incoming).find(item => item.fromUid === uid)?.fromNick || "Gracz" },
        status:playerStatus(uid, rooms, presence),
      })).sort((a,b) => a.status.rank - b.status.rank || a.player.nick.localeCompare(b.player.nick, "pl"));
      const visible = onlineOnly ? friends.filter(item => item.status.kind !== "offline") : friends;
      const header = friendIds.length ? `<div class="friend-list-heading"><h3>Moi znajomi</h3><button type="button" class="ghost" aria-pressed="${onlineOnly}" data-friends-online>Tylko online</button></div>` : "";
      const room = actions.getInviteRoom?.();
      content = header + (visible.length ? visible.map(({ uid, player, status }) => {
        let button = "";
        if (inviteMode && room && !room.players.includes(uid)) {
          button = outgoing.some(item => item.type === "gameInvite" && item.toUid === uid && item.roomId === room.roomId)
            ? statusLabel("Wysłano") : control("invite", uid, "Zaproś", "primary");
        } else if (!inviteMode && status.room?.status === "lobby" && status.room.players.length < status.room.maxPlayers &&
                   !status.room.players.includes(actions.getFriendUid())) {
          const lobby = status.room;
          button = lobby.isPrivate
            ? outgoing.some(item => item.type === "joinRequest" && item.toUid === uid && item.roomId === lobby.roomId)
              ? statusLabel("Prośba wysłana") : control("requestJoin", uid, "Poproś o dołączenie", "ghost", lobby.roomId)
            : control("joinPublic", uid, "Dołącz", "primary", lobby.roomId);
        }
        return playerRow(player, status, button);
      }).join("") : `<p class="muted">${onlineOnly ? "Żaden znajomy nie jest teraz online." : "Nie masz jeszcze znajomych. Wyszukaj gracza po nicku."}</p>`);
    } else {
      const entries = tab === "people" ? people : tab === "games" ? games : outgoing;
      content = entries.length ? entries.sort((a,b) => b.createdAt - a.createdAt).map(entry => requestRow(entry,directory,tab === "outgoing")).join("")
        : `<p class="muted">${tab === "games" ? "Brak zaproszeń i próśb do gier." : tab === "outgoing" ? "Brak wysłanych zaproszeń." : "Brak zaproszeń do znajomych."}</p>`;
    }
    replaceContent(list, content);
    modal.querySelectorAll("[data-friend-action]").forEach(button => {
      button.disabled = busy.has(button.dataset.id);
    });
  }

  function cleanup() {
    window.clearInterval(timer);
    document.removeEventListener("friends-updated", render);
  }
  function close() {
    cleanup();
    actions.closeModal(modal);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const input = form.querySelector("input"), submit = form.querySelector("button");
    const query = input.value.trim();
    if (!query || submit.disabled) return;
    submit.disabled = true;
    try {
      const found = await actions.searchFriends(query);
      if (modal.isConnected && query === input.value.trim()) { results = found; render(); }
    } finally { submit.disabled = false; }
  });
  form.addEventListener("input", () => { if (!form.querySelector("input").value.trim()) { results = null; render(); } });
  modal.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  modal.addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (event.target === modal || button?.hasAttribute("data-friends-close")) return close();
    if (button?.dataset.friendsTab) { tab = button.dataset.friendsTab; return render(); }
    if (button?.hasAttribute("data-friends-online")) { onlineOnly = !onlineOnly; return render(); }
    const action = button?.dataset.friendAction, id = button?.dataset.id, room = button?.dataset.room;
    if (!action || busy.has(id)) return;
    const methods = {
      add:() => actions.sendFriendRequest(id), invite:() => actions.inviteFriend(id),
      requestJoin:() => actions.requestJoinFriend(id, room), joinPublic:() => actions.joinRoom(room),
      accept:() => actions.acceptFriendRequest(id), reject:() => actions.rejectFriendRequest(id),
      allowJoin:() => actions.acceptJoinRequest(id), cancel:() => actions.cancelFriendRequest(id),
      join:() => actions.acceptGameInvite(incomingRequests(actions.getAccount())[id]),
    };
    busy.add(id);
    render();
    try {
      if (await methods[action]?.() && ["join","joinPublic"].includes(action)) close();
    } finally {
      busy.delete(id);
      if (modal.isConnected) render();
    }
  });
  document.body.append(modal);
  render();
  document.addEventListener("friends-updated", render);
  timer = window.setInterval(() => { if (modal.isConnected) render(); else cleanup(); }, 3500);
  actions.playSound?.("modalOpen");
  return modal;
}

export function showFriendNotification(request, { directory, actions }) {
  if (Array.from(document.querySelectorAll("[data-friend-toast]")).some(toast => toast.dataset.friendToast === request.id)) return;
  const item = directory[request.fromUid] || { nick:request.fromNick || "Gracz" };
  const toast = document.createElement("aside");
  toast.className = "friend-toast enter";
  toast.dataset.friendToast = request.id;
  toast.innerHTML = `<div>${avatarHtml(item,"friend-avatar")}<div><b>${escape(requestTitle(request,item.nick))}</b>${request.modeName ? `<small>${escape(request.modeName)}</small>` : ""}</div></div>
    <div class="friend-toast-actions"><button class="primary" data-open-invitation>Zobacz</button><button class="ghost" data-hide-invitation>Zamknij</button></div>`;
  toast.querySelector("[data-open-invitation]").onclick = () => {
    actions.openFriends({ tab:request.type === "friend" ? "people" : "games" });
    toast.remove();
  };
  toast.querySelector("[data-hide-invitation]").onclick = () => toast.remove();
  document.body.append(toast);
  actions.playSound?.("notification");
  window.setTimeout(() => toast.remove(), 8000);
}
