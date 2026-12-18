import { kitchenDefaults, kitchenVariants, previewKitchenMove } from "./kitchenChase.js?v=20261217-14";
import { createKitchenMusic } from "./kitchenChaseMusic.js?v=20261217-12";
import { escapeHtml } from "./utils.js?v=20261217-10";

const views = new WeakMap();
const directions = [1, 2, 4, 8];
const colors = ["#ff896f", "#74ceff", "#ffd363", "#bc97ff"];
const position = i => `translate(${i % 5 * 100}%,${Math.floor(i / 5) * 100}%)`;

function mount(root, key) {
  root.innerHTML = `<section class="kc" data-kitchen-game>
    <header><h2>Kuchenny pościg</h2><button class="kc-music" aria-pressed="false">♫ Muzyka</button></header>
    <div class="kc-layout">
      <div class="kc-status" aria-live="polite"></div>
      <div class="kc-counter">
        <div class="kc-board">
          <div class="kc-grid">${Array.from({length:25}, (_,i)=>`<button class="kc-tile" data-cell="${i}"></button>`).join("")}</div>
          <div class="kc-gates"></div>
          <div class="kc-snack" aria-hidden="true" hidden><span>✦</span></div>
          <div class="kc-bug" aria-hidden="true"><div><i></i><i></i><i></i><b></b></div></div>
        </div>
      </div>
      <div class="kc-info"><div class="kc-scores"></div>
        <p class="kc-rule"></p>
        <p class="kc-event" aria-live="polite"></p>
        <div class="kc-tools">
          <button type="button" class="kc-reverse" aria-pressed="false" hidden>↶ Obróć w lewo</button>
          <button type="button" class="kc-preview" aria-pressed="false" hidden>Podgląd trasy</button>
          <button type="button" class="primary kc-move" hidden>Wykonaj ruch</button>
        </div>
        <button class="kc-back" type="button">Do pokoju</button>
        <button class="kc-leave" type="button">Wyjdź</button>
      </div>
    </div>
  </section>`;
  const panel = root.querySelector(".kc");
  const music = createKitchenMusic();
  const toggle = panel.querySelector(".kc-music");
  toggle.onclick = () => {
    const enabled = toggle.getAttribute("aria-pressed") !== "true";
    music.setEnabled(enabled);
    toggle.setAttribute("aria-pressed", String(enabled));
  };
  const observer = new MutationObserver(() => {
    if (!root.contains(panel) || !panel.isConnected) {
      observer.disconnect();
      music.stop();
    }
  });
  observer.observe(document.body, {childList:true, subtree:true});
  const view = {panel, key, tiles:[...panel.querySelectorAll(".kc-tile")]};
  views.set(root, view);
  return view;
}

function moveBug(view, game, animate) {
  const bug = view.panel.querySelector(".kc-bug");
  const frames = [view.cell, ...(game.trail || [])].filter((i,n,a)=> Number.isInteger(i) && i !== a[n-1]);
  bug.style.transform = position(game.roach);
  view.motion?.cancel();
  if (animate && frames.length > 1) {
    const steps = frames.map(i=>({transform:position(i)}));
    if (frames.at(-1) !== game.roach) {
      steps.push({...steps.at(-1), opacity:0}, {transform:position(game.roach),opacity:0}, {transform:position(game.roach),opacity:1});
    }
    view.motion = bug.animate(steps, {duration:Math.min(1900, (steps.length-1)*155), easing:"ease-in-out"});
  }
  view.cell = game.roach;
  view.move = game.moveCount;
}

export function renderKitchenChase(root, {room, accounts, currentUser}, actions, now = Date.now) {
  const game = room.game;
  const rules = game.kitchenRules || kitchenDefaults;
  const profiles = {...room.playerProfiles, ...accounts};
  const key = JSON.stringify([room.roomId, currentUser]);
  let view = views.get(root);
  if (!view || view.key !== key || !root.contains(view.panel)) view = mount(root, key);
  const {panel, tiles} = view;
  const turnKey = JSON.stringify([game.siteGameId,game.round,game.moveCount,game.currentUid]);
  if (view.turnKey !== turnKey) {
    view.turnKey = turnKey;
    view.reverse = false;
    view.previewCell = null;
  }
  const get = selector => panel.querySelector(selector);
  const name = uid => escapeHtml(profiles[uid]?.nick || "Gracz");
  const number = uid => game.players.indexOf(uid)+1;
  const badge = uid => `<b class="kc-num" style="--color:${colors[(number(uid)-1)%colors.length] || "#eee"}">${number(uid)||"–"}</b>`;
  const done = game.phase === "result";
  const mine = game.phase === "playing" && game.currentUid === currentUser;
  const start = Date.now();
  const clock = typeof now === "function" ? now : () => now + (Date.now()-start);
  const expired = () => Boolean(game.phaseEndsAt && clock() >= game.phaseEndsAt);
  const animate = view.move + 1 === game.moveCount && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const last = game.lastMove;
  let title = mine ? "Twój ruch" : "Ruch gracza " + name(game.currentUid);
  if (game.phase === "intermission") title = last?.scorer ? (last.points > 1 ? "Dwa punkty zdobywa " : "Punkt zdobywa ") + name(last.scorer) : "Zmiana planszy";
  if (done) title = game.winners?.length === 1 ? "Wygrywa " + name(game.winner) : "Remis";
  get(".kc-status").innerHTML = `<div><small>Runda ${Number(game.round)} · Cel ${Number(game.targetScore||3)} pkt · Ruchy ${Number(game.moveCount)}/${Number(game.turnLimit)}</small><strong>${title}</strong></div>${done ? "" : "<time></time>"}`;
  get(".kc-scores").innerHTML = game.players.map(uid=>`<div class="${uid===game.currentUid && !done ? "active" : ""}">${badge(uid)}<span>${name(uid)}${uid===currentUser ? " (Ty)" : ""}</span><strong>${Number(game.scores?.[uid]||0)}</strong></div>`).join("");
  get(".kc-back").hidden = !done || (!room.soloPractice && room.hostUid !== currentUser);
  get(".kc-back").textContent = room.soloPractice ? "Zagraj ponownie" : "Do pokoju";
  get(".kc-leave").onclick = () => actions.leaveRoom();
  get(".kc-back").onclick = () => actions.returnToRoom();
  const gates = get(".kc-gates");
  const gateMarkup = game.exits.map(({cell,dir,owner})=>`<div class="kc-gate kc-d${Number(dir)}" style="transform:${position(Number(cell))}" title="Pułapka gracza ${name(owner)}">${badge(owner)}</div>`).join("");
  if (view.gateMarkup !== gateMarkup) {
    gates.innerHTML = gateMarkup;
    view.gateMarkup = gateMarkup;
  }
  gates.classList.toggle("kc-gates-swapped",Boolean(last?.swap));
  const snack = get(".kc-snack");
  snack.hidden = !Number.isInteger(game.snackCell) || game.snackCell < 0;
  if (!snack.hidden) snack.style.transform = position(game.snackCell);
  const eventText = last?.swap ? "Pułapki zmieniły właścicieli." : game.hasSnack ? "Karaluch niesie okruszek. Złapanie daje 2 pkt."
    : rules.kitchenVariant === "swap" && mine ? `Zmiana właścicieli za ${3 - (game.stageTurns || 0) % 3} ruchy.` : "";
  const event = get(".kc-event");
  if (event.textContent !== eventText) event.textContent = eventText;
  const variant = kitchenVariants[rules.kitchenVariant] || kitchenVariants.classic;
  get(".kc-rule").textContent = variant.label + " · " + variant.description;

  const reverseButton = get(".kc-reverse");
  const previewButton = get(".kc-preview");
  const moveButton = get(".kc-move");
  const reverseLeft = Number(game.reverseLeft?.[currentUser]) || 0;
  reverseButton.hidden = !rules.kitchenReverse;
  reverseButton.disabled = !mine || !reverseLeft;
  reverseButton.textContent = `↶ W lewo · ${reverseLeft}`;
  previewButton.hidden = rules.kitchenPreview !== "on" || !mine;
  const move = cell => actions.boardAction(view.reverse ? "kitchen-reverse" : "kitchen-rotate", String(cell), {
    phase:game.phase,phaseEndsAt:game.phaseEndsAt,kitchenMove:game.moveCount,
  });
  const repaintPreview = () => {
    const active = !previewButton.hidden && view.previewCell !== null && mine && !expired();
    const planned = active ? previewKitchenMove(game,view.previewCell,view.reverse) : null;
    const visible = new Set(planned?.trail.slice(1));
    for (const [index,tile] of tiles.entries()) {
      tile.classList.toggle("kc-route-preview",visible.has(index));
      tile.classList.toggle("kc-preview-selected",active && index === view.previewCell);
    }
    reverseButton.setAttribute("aria-pressed",String(view.reverse));
    previewButton.setAttribute("aria-pressed",String(Boolean(view.preview)));
    moveButton.hidden = !active;
  };
  reverseButton.onclick = () => {
    view.reverse = !view.reverse;
    repaintPreview();
  };
  moveButton.onclick = () => {
    if (mine && view.previewCell !== null && !expired()) void move(view.previewCell);
  };
  previewButton.onclick = () => {
    view.preview = !view.preview;
    view.previewCell = null;
    repaintPreview();
  };
  tiles.forEach((tile,i)=>{
    const mask = game.grid[i];
    tile.disabled = !mine || i === game.roach || expired();
    tile.setAttribute("aria-label", `Pole ${Math.floor(i/5)+1}, ${i%5+1}. Drogi: ${directions.map((d,j)=>mask&d ? ["góra","prawo","dół","lewo"][j] : "").filter(Boolean).join(", ")}${i===game.roach ? ". Karaluch" : ". Obróć"}`);
    tile.classList.toggle("kc-last", last?.cell===i);
    if (tile.dataset.mask !== String(mask)) {
      tile.dataset.mask = String(mask);
      tile.innerHTML = `<span>${directions.map((d,j)=> mask&d ? `<i style="transform:rotate(${90*j}deg)"></i>` : "").join("")}</span>`;
      if (animate && last?.cell===i) tile.firstChild.animate([{transform:last.reverse ? "rotate(90deg)" : "rotate(-90deg)"},{transform:"rotate(0deg)"}], {duration:210,easing:"ease-out"});
    }
    tile.onclick = () => {
      if (!mine || i === game.roach || expired()) return;
      if (!previewButton.hidden && view.preview) {
        view.previewCell = i;
        repaintPreview();
        return;
      }
      void move(i);
    };
  });
  repaintPreview();
  if (view.move !== game.moveCount || view.cell !== game.roach) moveBug(view, game, animate);
  const timer = get("time");
  function tick() {
    if (timer) timer.textContent = Math.max(0, Math.ceil((game.phaseEndsAt-clock())/1000))+" s";
    return !done && expired();
  }
  tick();
  return tick;
}

