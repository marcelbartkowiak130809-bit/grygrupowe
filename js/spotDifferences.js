import { differenceLevels, makeDifferencePair, sceneHeight, sceneWidth } from "./differenceScenes.js?v=1";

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

const svgNode = (tag, attributes) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};

export function renderSpotDifferences(root, back) {
  let levels = shuffledLevels();
  let round = 0;
  let pair, found;
  let cursor = { x:sceneWidth / 2, y:sceneHeight / 2 };
  root.innerHTML = `<main class="page differences-page">
    <header class="differences-header">
      <div><p class="eyebrow">Gra solo</p><h1>Znajdź różnice</h1></div>
      <button class="ghost" type="button" data-differences-back>← Inne</button>
    </header>
    <section class="panel differences-panel" aria-labelledby="differences-scene">
      <div class="differences-heading">
        <div><h2 id="differences-scene"></h2><p data-differences-round></p></div>
        <div class="differences-meter"><b data-differences-count></b><small>Znaleziona różnica zapala się na obu obrazkach.</small></div>
      </div>
      <div class="differences-pair"></div>
      <div class="differences-footer">
        <p data-differences-feedback role="status"></p>
        <button class="primary" type="button" data-differences-next disabled>Następna para →</button>
      </div>
    </section>
  </main>`;
  const panels = root.querySelector(".differences-pair");
  const feedback = root.querySelector("[data-differences-feedback]");
  const count = root.querySelector("[data-differences-count]");
  const next = root.querySelector("[data-differences-next]");

  function startRound() {
    pair = makeDifferencePair(levels[round]);
    found = new Set();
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
    count.textContent = `0 / ${pair.spots.length}`;
    feedback.textContent = "Kliknij miejsce, które różni się między obrazkami.";
    next.disabled = true;
    next.textContent = "Następna para →";
  }

  function updateCursor() {
    for (const node of panels.querySelectorAll(".differences-cursor")) {
      node.setAttribute("transform", `translate(${cursor.x} ${cursor.y})`);
    }
  }

  function pick(board, x, y) {
    if (found.size === pair.spots.length) return;
    const index = differenceAt(pair.spots, x, y);
    if (index < 0) {
      feedback.textContent = "Tutaj obrazki są takie same.";
      const marker = svgNode("circle", {cx:x,cy:y,r:8,class:"differences-miss"});
      board.querySelector(".differences-marks").append(marker);
      setTimeout(() => marker.remove(), 420);
      return;
    }
    if (found.has(index)) {
      feedback.textContent = "Ta różnica jest już zaznaczona.";
      return;
    }
    found.add(index);
    const {x:cx,y:cy,r} = pair.spots[index];
    for (const group of panels.querySelectorAll(".differences-marks")) {
      group.append(svgNode("circle", {cx,cy,r,class:"differences-hit"}));
    }
    count.textContent = `${found.size} / ${pair.spots.length}`;
    const complete = found.size === pair.spots.length;
    feedback.textContent = complete
      ? round === levels.length - 1 ? "Wszystkie pary ukończone!" : "Wszystkie różnice znalezione!"
      : `Trafienie! Pozostało ${pair.spots.length - found.size}.`;
    next.disabled = !complete;
    if (complete && round === levels.length - 1) next.textContent = "Zagraj od nowa";
  }

  panels.addEventListener("click", event => {
    const board = event.target.closest("svg");
    if (!board || event.detail === 0) return;
    const matrix = board.getScreenCTM();
    if (!matrix) return;
    const {x,y} = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    pick(board,x,y);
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
    }
    startRound();
    panels.querySelector("svg").focus({preventScroll:true});
  });
  root.querySelector("[data-differences-back]").addEventListener("click", back);
  startRound();
}
