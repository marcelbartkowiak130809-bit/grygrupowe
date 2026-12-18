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
          <div class="kc-bug" aria-hidden="true"><div><i></i><i></i><i></i><b></b></div></div>
        </div>
      </div>
      <div class="kc-info"><div class="kc-scores"></div>
        <p>Obróć kafelek o 90° w prawo. Połącz ścieżki, żeby karaluch trafił do pułapki z Twoim numerem.</p>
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
  const profiles = {...room.playerProfiles, ...accounts};
  const key = JSON.stringify([room.roomId, currentUser]);
  let view = views.get(root);
  if (!view || view.key !== key || !root.contains(view.panel)) view = mount(root, key);
  const {panel, tiles} = view;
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
  if (game.phase === "intermission") title = last?.scorer ? "Punkt zdobywa " + name(last.scorer) : "Pat! Zmiana planszy";
  if (done) title = game.winners?.length === 1 ? "Wygrywa " + name(game.winner) : "Remis";
  get(".kc-status").innerHTML = `<div><small>Runda ${Number(game.round)} · Cel ${Number(game.targetScore||3)} pkt · Ruchy ${Number(game.moveCount)}/${Number(game.turnLimit)}</small><strong>${title}</strong></div>${done ? "" : "<time></time>"}`;
  get(".kc-scores").innerHTML = game.players.map(uid=>`<div class="${uid===game.currentUid && !done ? "active" : ""}">${badge(uid)}<span>${name(uid)}${uid===currentUser ? " (Ty)" : ""}</span><strong>${Number(game.scores?.[uid]||0)}</strong></div>`).join("");
  get(".kc-back").hidden = !done || (!room.soloPractice && room.hostUid !== currentUser);
  get(".kc-back").textContent = room.soloPractice ? "Zagraj ponownie" : "Do pokoju";
  get(".kc-leave").onclick = () => actions.leaveRoom();
  get(".kc-back").onclick = () => actions.returnToRoom();
  get(".kc-gates").innerHTML = game.exits.map(({cell,dir,owner})=>`<div class="kc-gate kc-d${Number(dir)}" style="transform:${position(Number(cell))}">${badge(owner)}</div>`).join("");
  tiles.forEach((tile,i)=>{
    const mask = game.grid[i];
    tile.disabled = !mine || i === game.roach || expired();
    tile.setAttribute("aria-label", `Pole ${Math.floor(i/5)+1}, ${i%5+1}. Drogi: ${directions.map((d,j)=>mask&d ? ["góra","prawo","dół","lewo"][j] : "").filter(Boolean).join(", ")}${i===game.roach ? ". Karaluch" : ". Obróć"}`);
    tile.classList.toggle("kc-last", last?.cell===i);
    if (tile.dataset.mask !== String(mask)) {
      tile.dataset.mask = String(mask);
      tile.innerHTML = `<span>${directions.map((d,j)=> mask&d ? `<i style="transform:rotate(${90*j}deg)"></i>` : "").join("")}</span>`;
      if (animate && last?.cell===i) tile.firstChild.animate([{transform:"rotate(-90deg)"},{transform:"rotate(0deg)"}], {duration:210,easing:"ease-out"});
    }
    tile.onclick = () => {
      if (mine && i !== game.roach && !expired()) actions.boardAction("kitchen-rotate", String(i), {phase:game.phase,phaseEndsAt:game.phaseEndsAt,kitchenMove:game.moveCount});
    };
  });
  if (view.move !== game.moveCount || view.cell !== game.roach) moveBug(view, game, animate);
  const timer = get("time");
  function tick() {
    if (timer) timer.textContent = Math.max(0, Math.ceil((game.phaseEndsAt-clock())/1000))+" s";
    return !done && expired();
  }
  tick();
  return tick;
}

