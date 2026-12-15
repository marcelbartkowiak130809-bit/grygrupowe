import { differenceLevels, makeDifferencePair, sceneHeight, sceneWidth } from "./differenceScenes.js?v=6";

export function differenceAt(spots, x, y) {
  let closest = -1;
  let distance = Infinity;
  for (const [index, spot] of spots.entries()) {
    const gap = Math.hypot(x - spot.x, y - spot.y);
    if (gap <= spot.r && gap < distance) {
      closest = index;
      distance = gap;
    }
  }
  return closest;
}

function shuffledLevels() {
  const levels = [...differenceLevels];
  for (let i = levels.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [levels[i], levels[j]] = [levels[j], levels[i]];
  }
  return levels;
}

export function restoreDifferenceOrder(saved, levels) {
  const {order, round} = saved ?? {};
  if (!Array.isArray(order) || !Number.isInteger(round) || round < 0 || round >= order.length) return null;
  const known = new Map(levels.map(level=>[level.id,level]));
  const seen = new Set(order);
  if (seen.size !== order.length || !order.every(id=>known.has(id))) return null;
  return [...order.map(id=>known.get(id)), ...levels.filter(level=>!seen.has(level.id))];
}

const svgNode = (tag, attributes) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};
const progressKey = "grygrupowe-znajdz-roznice-v1";
const layoutVersion = 2;

export function renderSpotDifferences(root, {back, playSound, complete}) {
  let levels = shuffledLevels();
  let round = 0;
  let restored = null;
  let runId=crypto.randomUUID(), startedAt=Date.now();
  try {
    const saved = JSON.parse(sessionStorage.getItem(progressKey));
    const restoredOrder = restoreDifferenceOrder(saved,levels);
    if (restoredOrder) {
      levels = restoredOrder;
      round = saved.round;
      if (saved.layoutVersion === layoutVersion) {
        restored = saved;
        runId = saved.runId || runId;
        startedAt = saved.startedAt || startedAt;
      }
    }
  } catch {}
  let pair, found;
  let hinted = -1;
  let cursor = { x:sceneWidth / 2, y:sceneHeight / 2 };
  root.innerHTML = `<main class="page differences-page">
    <header class="differences-header">
      <div><p class="eyebrow">Gra solo</p><h1>Znajdź różnice</h1></div>
      <button class="ghost" type="button" data-differences-back>← Inne</button>
    </header>
    <section class="panel differences-panel" aria-labelledby="differences-scene">
      <div class="differences-heading">
        <div><h2 id="differences-scene"></h2><p data-differences-round></p></div>
        <div class="differences-meter"><b data-differences-count></b><small>Znalezione różnice</small></div>
      </div>
      <div class="differences-pair"></div>
      <div class="differences-footer">
        <p data-differences-feedback role="status"></p>
        <div class="differences-actions">
          <button class="ghost" type="button" data-differences-hint>Podpowiedź</button>
          <button class="primary" type="button" data-differences-next disabled>Następna para →</button>
        </div>
      </div>
    </section>
  </main>`;
  const panels = root.querySelector(".differences-pair");
  const feedback = root.querySelector("[data-differences-feedback]");
  const count = root.querySelector("[data-differences-count]");
  const next = root.querySelector("[data-differences-next]");
  const hint = root.querySelector("[data-differences-hint]");
  const validSpot = index => Number.isInteger(index) && index >= 0 && index < pair.spots.length;

  function save() {
    try { sessionStorage.setItem(progressKey, JSON.stringify({
      layoutVersion, order:levels.map(level=>level.id), round, found:[...found], hinted, runId, startedAt,
    })); } catch {}
  }

  function startRound(saved) {
    pair = makeDifferencePair(levels[round]);
    found = new Set(Array.isArray(saved?.found) ? saved.found.filter(validSpot) : []);
    hinted = validSpot(saved?.hinted) ? saved.hinted : -1;
    cursor = { x:sceneWidth / 2, y:sceneHeight / 2 };
    root.querySelector("#differences-scene").textContent = pair.name;
    root.querySelector("[data-differences-round]").textContent = `Para ${round + 1} z ${levels.length}`;
    panels.innerHTML = pair.images.map((image,index) => `<figure>
      <figcaption>Obrazek ${index + 1}</figcaption>
      <svg viewBox="0 0 ${sceneWidth} ${sceneHeight}" tabindex="0" role="application"
        aria-label="Obrazek ${index + 1}. Przesuwaj cel strzałkami. Enter zaznacza różnicę.">
        <g aria-hidden="true">${image}</g><g class="differences-marks" aria-hidden="true"></g>
        <g class="differences-cursor" aria-hidden="true"><circle r="8"/><path d="M-12 0h6m12 0h6M0-12v6m0 12v6"/></g>
      </svg></figure>`).join("");
    updateCursor();
    for (const index of found) mark(index);
    if (hinted !== -1 && !found.has(hinted)) showHint();
    paintProgress();
    save();
  }

  function updateCursor() {
    for (const node of panels.querySelectorAll(".differences-cursor")) {
      node.setAttribute("transform", `translate(${cursor.x} ${cursor.y})`);
    }
  }

  function mark(index) {
    const {x:cx,y:cy,r} = pair.spots[index];
    for (const group of panels.querySelectorAll(".differences-marks")) {
      group.append(svgNode("circle", {cx,cy,r,class:"differences-hit"}));
    }
  }

  function showHint() {
    const {x,y,r} = pair.spots[hinted];
    const group = panels.querySelector(".differences-marks");
    const cx = Math.max(50, Math.min(sceneWidth - 50, Math.round(x / 28) * 28));
    const cy = Math.max(50, Math.min(sceneHeight - 50, Math.round(y / 28) * 28));
    group.append(svgNode("circle", {cx,cy,r:r+29,class:"differences-hint-area"}));
  }

  function paintProgress() {
    count.textContent = `${found.size} / ${pair.spots.length}`;
    const complete = found.size === pair.spots.length;
    feedback.textContent = complete
      ? round === levels.length - 1 ? "Wszystkie pary ukończone!" : "Wszystkie różnice znalezione!"
      : found.size ? `Pozostało ${pair.spots.length - found.size}.` : "Wskaż różnicę na dowolnym obrazku.";
    next.disabled = !complete;
    hint.disabled = complete || hinted !== -1;
    hint.textContent = hinted === -1 ? "Podpowiedź" : "Podpowiedź użyta";
    next.textContent = complete && round === levels.length - 1 ? "Zagraj od nowa" : "Następna para →";
  }

  function pick(board, x, y) {
    if (found.size === pair.spots.length) return;
    const index = differenceAt(pair.spots, x, y);
    if (index < 0) {
      feedback.textContent = "Tutaj obrazki są takie same.";
      panels.querySelector(".differences-miss")?.remove();
      const marker = svgNode("path", {d:`M${x-4} ${y-4}l8 8m-8 0 8-8`,class:"differences-miss"});
      board.querySelector(".differences-marks").append(marker);
      setTimeout(() => marker.remove(), 420);
      return;
    }
    if (found.has(index)) {
      feedback.textContent = "Ta różnica jest już zaznaczona.";
      return;
    }
    found.add(index);
    if (hinted === index) panels.querySelector(".differences-hint-area")?.remove();
    mark(index);
    paintProgress();
    save();
    if (!next.disabled) complete?.({id:`${runId}:${round}`,startedAt,finishedAt:Date.now(),score:found.size,baseCoins:4,baseXp:6});
    playSound?.(next.disabled ? "toggleOn" : "success");
  }

  panels.addEventListener("click", event => {
    const board = event.target.closest("svg");
    if (!board || event.detail === 0) return;
    const matrix = board.getScreenCTM();
    if (!matrix) return;
    const {x,y} = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    pick(board,x,y);
  });
  hint.addEventListener("click", () => {
    if (hint.disabled) return;
    hinted = pair.spots.findIndex((_,index)=>!found.has(index));
    showHint();
    paintProgress();
    feedback.textContent = "Sprawdź zaznaczony obszar na pierwszym obrazku.";
    save();
    const first = panels.querySelector("svg");
    first.scrollIntoView({block:"nearest"});
    first.focus({preventScroll:true});
  });
  panels.addEventListener("keydown", event => {
    const board = event.target.closest("svg");
    if (!board) return;
    const direction = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if (direction) {
      event.preventDefault();
      const step = event.shiftKey ? 3 : 12;
      cursor.x = Math.min(sceneWidth, Math.max(0, cursor.x + direction[0]*step));
      cursor.y = Math.min(sceneHeight, Math.max(0, cursor.y + direction[1]*step));
      updateCursor();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(board,cursor.x,cursor.y);
    }
  });
  next.addEventListener("click", () => {
    const lastPair = levels[round];
    round++;
    if (round === levels.length) {
      levels = shuffledLevels();
      if (levels[0] === lastPair) [levels[0],levels[1]] = [levels[1],levels[0]];
      round = 0;
      runId=crypto.randomUUID();
    }
    startedAt=Date.now();
    startRound();
    panels.querySelector("svg").focus({preventScroll:true});
  });
  root.querySelector("[data-differences-back]").addEventListener("click", back);
  startRound(restored);
}
