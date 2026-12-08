import { escapeHtml } from "./utils.js?v=20261208-11";

export const mixMiniGames = {
  "mix-reflex": { name:"Refleks", symbol:"⚡", description:"Poczekaj na zielony sygnał. Liczą się trafienia i czas z trzech prób." },
  "mix-falling": { name:"Deszcz punktów", symbol:"☄️", description:"Łap spadające +1 i +3. Czerwone −2 odejmują punkty." },
  "mix-target": { name:"Traf w pole", symbol:"🎯", description:"Trafiaj w podświetlone pola. Masz jeden strzał na każdy cel." },
};
export const isMixMiniGame = id => Object.hasOwn(mixMiniGames, id);
const readyMs = 2200;
const reflexStep = 4500;
const targetStep = 1000;
const fallMs = 2250;

export function createMixMiniGame(mode, players, now, rng = Math.random) {
  const start = now + readyMs;
  let cues;
  if (mode === "mix-reflex") {
    cues = Array.from({length:3}, (_, index) => {
      const opens = start + index * reflexStep;
      return {opens, go:opens + 1100 + Math.floor(rng() * 1400), closes:opens + reflexStep};
    });
  } else if (mode === "mix-target") {
    let previous = -1;
    cues = Array.from({length:14}, (_, index) => {
      const opens = start + index * targetStep;
      const slot = previous < 0 ? Math.floor(rng() * 9) : (previous + 1 + Math.floor(rng() * 8)) % 9;
      previous = slot;
      return {opens, closes:opens + targetStep, slot};
    });
  } else {
    const values = [1, 1, 1, -2, 1, 3, -2, 1, 1, -2, 3, 1, -2, 1, 1, 3, -2, 1];
    for (let i = values.length - 1; i > 0; i--) {
      const index = Math.floor(rng() * (i + 1));
      [values[i], values[index]] = [values[index], values[i]];
    }
    const laneOffset = Math.floor(rng() * 4);
    cues = values.map((value, index) => {
      const opens = start + index * 685;
      return {opens, closes:opens + fallMs, value, slot:(laneOffset + index * 3) % 4};
    });
  }
  // Keep the round open while the final in-time moves reach the room transaction.
  const endsAt = cues.at(-1).closes + 750;
  return { settings:{}, endsAt, state:{ mode, phase:"mini-live", startsAt:start, cues,
    scores:Object.fromEntries(players.map(uid => [uid, 0])), moves:{} } };
}

export function submitMixMiniMove(game, uid, index, slot, now) {
  if (game.phase !== "mini-live" || !Object.hasOwn(game.scores, uid) || !Number.isInteger(index)) return;
  const cue = game.cues[index];
  const stamp = `cue-${index}`;
  if (!cue || now < cue.opens || now >= cue.closes || game.moves?.[uid]?.[stamp]) return;

  let points;
  if (game.mode === "mix-reflex") {
    points = now < cue.go ? 0 : 10000 + cue.closes - now;
  } else if (game.mode === "mix-target") {
    if (!Number.isInteger(slot) || slot < 0 || slot > 8) return;
    points = slot === cue.slot ? 1 : -1;
  } else {
    points = cue.value;
  }
  game.moves = { ...game.moves, [uid]:{ ...game.moves?.[uid], [stamp]:{points, at:now} } };
  game.scores[uid] += points;
  return true;
}

const screens = new WeakMap();

function paintMiniRound(screen, now) {
  const { field, feedback, score, pending, game, uid } = screen;
  const mine = game.moves?.[uid] || {};
  const refs = game.mode === "mix-reflex";
  const falling = game.mode === "mix-falling";
  const active = game.cues.findIndex(cue => now >= cue.opens && now < cue.closes);
  screen.activeCue = active;
  const cue = game.cues[active];
  const move = mine[`cue-${active}`];
  const hud = refs ? `${Object.values(mine).filter(result => result.points > 0).length}/3 trafień` : `${game.scores[uid] || 0} pkt`;
  if (score.textContent !== hud) score.textContent = hud;

  if (falling) {
    for (const [index, target] of game.cues.entries()) {
      const visible = now >= target.opens && now < target.closes && !mine[`cue-${index}`] && !pending.has(index);
      const token = screen.tokens[index];
      token.hidden = !visible;
      if (visible) token.style.top = `${11 + 78 * (now - target.opens) / fallMs}%`;
    }
  } else if (refs) {
    const button = field.firstElementChild;
    button.disabled = !cue || Boolean(move) || pending.has(active);
    button.dataset.signal = cue && !move && now >= cue.go ? "go" : "wait";
    const label = !cue ? "Przygotuj się" : move ? (move.points > 0 ? `${Math.round(move.at - cue.go)} ms` : "Za wcześnie!") : now >= cue.go ? "KLIK!" : "Czekaj…";
    if (button.textContent !== label) button.textContent = label;
  } else {
    for (const [slot, button] of screen.tokens.entries()) {
      const target = Boolean(cue && cue.slot === slot);
      button.classList.toggle("is-target", target);
      button.classList.toggle("is-hit", target && move?.points > 0);
      button.disabled = !cue || Boolean(move) || pending.has(active);
      const label = target ? `Traf w pole ${slot + 1}` : `Pole ${slot + 1}`;
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
    }
  }

  const latest = Object.values(mine).reduce((last, item) => !last || item.at > last.at ? item : last, null);
  const label = now < game.startsAt ? `Start za ${Math.ceil((game.startsAt - now) / 1000)}`
    : refs ? (cue ? `Próba ${active + 1}/3` : "Czekamy na wyniki…")
    : latest && now - latest.at < 750 ? `${latest.points > 0 ? "+" : ""}${latest.points} pkt` : " ";
  if (feedback.textContent !== label) feedback.textContent = label;
}

export function renderMixMiniGame(root, room, uid, now, actions) {
  const { game, gameMode } = room;
  const existing = screens.get(root);
  if (existing?.id === game.siteGameId && existing.panel === root.firstElementChild) {
    existing.game = game;
    paintMiniRound(existing, now());
    return;
  }
  const mode = mixMiniGames[gameMode];
  const falling = gameMode === "mix-falling";
  const refs = gameMode === "mix-reflex";
  root.innerHTML = `<section class="mix-stage mix-mini" data-mini-mode="${gameMode}">
    <header class="mix-mini-head"><div><h2>${mode.symbol} ${escapeHtml(mode.name)}</h2><p>${escapeHtml(mode.description)}</p></div><strong data-mini-score></strong></header>
    <div class="mix-mini-feedback" data-mini-feedback></div>
    <div class="mix-mini-field">${refs ? '<button type="button" class="mix-mini-reflex" data-mini-slot="0">Przygotuj się</button>'
      : falling ? game.cues.map((cue, index) => `<button type="button" class="mix-mini-token" data-mini-token="${index}" data-value="${cue.value}" style="--lane:${cue.slot}" hidden>${cue.value > 0 ? "+" : "−"}${Math.abs(cue.value)}</button>`).join("")
      : Array.from({length:9}, (_, slot) => `<button type="button" class="mix-mini-cell" data-mini-slot="${slot}"><span aria-hidden="true">✦</span></button>`).join("")}</div>
  </section>`;
  const panel = root.firstElementChild;
  const field = panel.querySelector(".mix-mini-field");
  const pending = new Set();
  const screen = { id:game.siteGameId, panel, field, pending, game, uid, tokens:[...field.children],
    feedback:panel.querySelector("[data-mini-feedback]"), score:panel.querySelector("[data-mini-score]") };
  screens.set(root, screen);
  field.onclick = async event => {
    const button = event.target.closest("button");
    if (!button || button.disabled || button.hidden) return;
    const time = now();
    const index = falling ? Number(button.dataset.miniToken) : screen.activeCue;
    if (index < 0 || pending.has(index)) return;
    pending.add(index);
    paintMiniRound(screen, time);
    try {
      await actions.mixMiniMove(screen.id, index, Number(button.dataset.miniSlot));
    } finally {
      pending.delete(index);
    }
  };
  const tick = () => {
    if (!panel.isConnected || root.firstElementChild !== panel) return;
    paintMiniRound(screen, now());
    requestAnimationFrame(tick);
  };
  tick();
}
