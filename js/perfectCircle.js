const size = 320;
const center = size / 2;
const lap = Math.PI * 2;
const recordKey = "grygrupowe-idealne-kolo-record";
const clamp = value => Math.max(0, Math.min(1, value));
const figures = {
  circle:{ label:"Koło", symbol:"○", sides:0 },
  square:{ label:"Kwadrat", symbol:"□", sides:4 },
  triangle:{ label:"Trójkąt", symbol:"△", sides:3 },
};

function fitPolygon(samples, sides, length) {
  const sector = lap / sides;
  const apothem = Math.cos(sector / 2);
  let best;
  function evaluate(rotation) {
    let fitted = 0, expectedSquared = 0;
    for (const { angle, radius, distance } of samples) {
      const local = ((angle - rotation + lap) % sector) - sector / 2;
      const expected = apothem / Math.cos(local);
      fitted += radius * expected * distance;
      expectedSquared += expected ** 2 * distance;
    }
    const radius = fitted / expectedSquared;
    const explained = fitted * radius / length;
    if (!best || explained > best.explained) best = { rotation, radius, explained };
  }
  const stride = sector / 48;
  for (let step = 0; step < 48; step++) evaluate(step * stride);
  const coarse = best.rotation;
  for (let step = -12; step <= 12; step++) evaluate(coarse + step * stride / 12);
  return best;
}

export function scoreCircle(points, figure = "circle") {
  const sides = figures[figure].sides;
  const samples = [];
  let length = 0, radiusSum = 0, radiusSquaredSum = 0;
  let swept = 0, traveled = 0;
  for (let index = 1; index < points.length; index++) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const distance = Math.hypot(x1 - x0, y1 - y0);
    const x = (x0 + x1) / 2 - center, y = (y0 + y1) / 2 - center;
    const radius = Math.hypot(x, y);
    if (sides && distance) {
      const steps = Math.ceil(distance / 6);
      for (let step = 0; step < steps; step++) {
        const t = (step + .5) / steps;
        const sx = x0 + (x1 - x0) * t - center;
        const sy = y0 + (y1 - y0) * t - center;
        samples.push({ angle:Math.atan2(sy,sx), radius:Math.hypot(sx,sy), distance:distance/steps });
      }
    }
    length += distance;
    radiusSum += radius * distance;
    radiusSquaredSum += radius * radius * distance;
    const angle = Math.atan2(y1 - center, x1 - center) - Math.atan2(y0 - center, x0 - center);
    const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
    swept += delta;
    traveled += Math.abs(delta);
  }
  const radius = radiusSum / length;
  if (!(radius >= 30 && radius <= 153) || points.length < (sides ? sides+1 : 12) || length < 100) return null;

  const fit = sides ? fitPolygon(samples, sides, length) : { radius, rotation:0, explained:radius ** 2 };
  const meanSquared = sides ? samples.reduce((sum, sample) => sum + sample.radius ** 2 * sample.distance, 0) : radiusSquaredSum;
  const deviation = Math.sqrt(Math.max(0, meanSquared / length - fit.explained));
  const [firstX, firstY] = points[0];
  const [lastX, lastY] = points.at(-1);
  const gap = Math.hypot(lastX - firstX, lastY - firstY);
  const roundness = clamp(1 - 2.8 * deviation / radius);
  const closure = clamp(1 - gap / (radius * 1.3));
  const coverage = clamp(1 - Math.abs(Math.abs(swept) / lap - 1));
  const direction = clamp(1 - (traveled - Math.abs(swept)) / lap);
  const score = Math.round(1000 * (roundness * .7 + closure * .3) * coverage * direction) / 10;
  return { score, radius:fit.radius, rotation:fit.rotation, roundness, closure, coverage };
}

const format = new Intl.NumberFormat("pl-PL", { minimumFractionDigits:1, maximumFractionDigits:1 });

export function renderPerfectCircle(root, {back, accountId, syncRecords, complete}) {
  let figure = "circle";
  const keyFor = id => id === "circle" ? recordKey : `${recordKey}-${id}`;
  const records = {};
  const localKey = id => accountId ? `${keyFor(id)}:account:${accountId}` : keyFor(id);
  for (const id of Object.keys(figures)) {
    records[id] = 0;
    try {
      records[id] = Math.max(0, Math.min(100, Number(localStorage.getItem(localKey(id))) || 0));
      if (accountId && localStorage.getItem(keyFor(id)) !== null) {
        records[id] = Math.max(records[id], Math.min(100, Number(localStorage.getItem(keyFor(id))) || 0));
        localStorage.setItem(localKey(id), String(records[id]));
        localStorage.removeItem(keyFor(id));
      }
    } catch {}
  }
  root.innerHTML = `<main class="page circle-page">
    <header class="circle-header"><div><p class="eyebrow">Gra solo</p><h1>Idealne figury</h1></div>
      <button class="ghost" type="button" data-circle-back>← Inne</button></header>
    <section class="panel circle-studio" aria-labelledby="circle-title">
      <div class="circle-play"><h2 id="circle-title">Jedno okrążenie</h2>
        <p>Obrysuj środek jednym ruchem. Zacznij w dowolnym miejscu i wróć do punktu startu.</p>
        <div class="circle-figures" role="group" aria-label="Wybierz figurę">${Object.entries(figures).map(([id,{label,symbol}])=>
          `<button class="ghost" type="button" data-circle-figure="${id}" aria-pressed="${id===figure}"><span aria-hidden="true">${symbol}</span> ${label}</button>`
        ).join("")}</div>
        <svg class="circle-board" viewBox="0 0 320 320" role="img" aria-label="Pole rysowania z zaznaczonym środkiem">
          <circle class="circle-reference" cx="160" cy="160" r="0" visibility="hidden"/>
          <polygon class="circle-reference" visibility="hidden"/>
          <path class="circle-crosshair" d="M151 160h18m-9-9v18"/>
          <circle class="circle-center" cx="160" cy="160" r="2.5"/>
          <path class="circle-stroke"/>
          <circle class="circle-start" r="4" visibility="hidden"/>
        </svg>
      </div>
      <div class="circle-results">
        <div class="circle-result" role="status" aria-atomic="true"><span>Twój wynik</span><strong>—</strong><small>Narysuj figurę, aby poznać wynik.</small></div>
        <div class="circle-record"><span>${accountId ? "Rekord na koncie" : "Rekord na tym urządzeniu"}</span><b></b>${accountId ? '<small class="circle-sync" role="status"></small>' : ""}</div>
        <button class="primary" type="button" data-circle-reset disabled>Spróbuj ponownie</button>
      </div>
    </section>
  </main>`;
  const board = root.querySelector(".circle-board");
  const stroke = board.querySelector(".circle-stroke");
  const reference = board.querySelector("circle.circle-reference");
  const polygon = board.querySelector("polygon");
  const start = board.querySelector(".circle-start");
  const result = root.querySelector(".circle-result");
  const reset = root.querySelector("[data-circle-reset]");
  const record = root.querySelector(".circle-record b");
  const syncStatus = root.querySelector(".circle-sync");
  const figureButtons = root.querySelectorAll("[data-circle-figure]");
  let pointer, bounds, points = [], path = "", frame = 0;
  let syncing = false, syncAgain = false;

  function cacheRecord(id) {
    try { localStorage.setItem(localKey(id), String(records[id])); } catch {}
  }

  async function sync() {
    if (!syncRecords) return;
    if (syncing) { syncAgain = true; return; }
    syncing = true;
    syncStatus.textContent = "Synchronizuję…";
    try {
      const saved = await syncRecords({...records});
      if (saved) {
        for (const id of Object.keys(figures)) {
          if (saved[id] > records[id]) {
            records[id] = saved[id];
            cacheRecord(id);
          }
        }
        paintRecord();
      }
      syncStatus.textContent = saved ? "" : "Zapis lokalny · oczekuje na synchronizację";
    } catch {
      syncStatus.textContent = "Zapis lokalny · oczekuje na synchronizację";
    } finally {
      syncing = false;
      if (syncAgain) {
        syncAgain = false;
        void sync();
      }
    }
  }

  function paint() {
    frame = 0;
    stroke.setAttribute("d", path);
  }

  function clear() {
    if (pointer !== undefined && board.hasPointerCapture(pointer)) board.releasePointerCapture(pointer);
    pointer = undefined;
    cancelAnimationFrame(frame);
    points = [];
    path = "";
    paint();
    reference.setAttribute("visibility", "hidden");
    polygon.setAttribute("visibility", "hidden");
    start.setAttribute("visibility", "hidden");
    result.querySelector("strong").textContent = "—";
    result.querySelector("small").textContent = "Narysuj figurę, aby poznać wynik.";
    reset.disabled = true;
  }

  function addPoint(event) {
    const x = Math.round(size * clamp((event.clientX - bounds.left) / bounds.width) * 10) / 10;
    const y = Math.round(size * clamp((event.clientY - bounds.top) / bounds.height) * 10) / 10;
    const last = points.at(-1);
    if (last && Math.hypot(x - last[0], y - last[1]) < 1) return;
    if (points.length >= 4096) return;
    points.push([x, y]);
    path += `${last ? "L" : "M"}${x} ${y}`;
  }

  let startedAt;
  board.addEventListener("pointerdown", event => {
    if (pointer !== undefined || !event.isPrimary || event.button !== 0) return;
    clear();
    bounds = board.getBoundingClientRect();
    pointer = event.pointerId;
    startedAt=Date.now();
    board.setPointerCapture(pointer);
    addPoint(event);
    start.setAttribute("cx", points[0][0]);
    start.setAttribute("cy", points[0][1]);
    start.setAttribute("visibility", "visible");
  });
  board.addEventListener("pointermove", event => {
    if (event.pointerId !== pointer) return;
    const samples = event.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event]) addPoint(sample);
    if (!frame) frame = requestAnimationFrame(paint);
  });
  board.addEventListener("pointerup", event => {
    if (event.pointerId !== pointer) return;
    addPoint(event);
    pointer = undefined;
    cancelAnimationFrame(frame);
    paint();
    reset.disabled = false;
    const attempt = scoreCircle(points, figure);
    if (!attempt) {
      result.querySelector("small").textContent = "Narysuj większą figurę wokół środka.";
      return;
    }
    const { score, radius, rotation, coverage, closure } = attempt;
    if (coverage>=.78 && closure>=.75 && score>=35) {
      complete?.({id:crypto.randomUUID(),startedAt,finishedAt:Date.now(),score:Math.floor(score/20),baseCoins:1,baseXp:2,rounds:0});
    }
    const sides = figures[figure].sides;
    if (sides) {
      const vertices = Array.from({length:sides}, (_, index) => {
        const angle = rotation + lap * index / sides;
        return `${center + radius * Math.cos(angle)},${center + radius * Math.sin(angle)}`;
      });
      polygon.setAttribute("points", vertices.join(" "));
      polygon.setAttribute("visibility", "visible");
    } else {
      reference.setAttribute("r", radius.toFixed(2));
      reference.setAttribute("visibility", "visible");
    }
    result.querySelector("strong").textContent = format.format(score) + "%";
    const newRecord = score > records[figure];
    result.querySelector("small").textContent = coverage < .78 ? "Zrób dokładnie jedno okrążenie."
      : closure < .75 ? "Spróbuj zakończyć bliżej punktu startu."
      : newRecord ? "Nowy rekord!" : "Przerywana linia pokazuje idealny kształt.";
    if (newRecord) {
      records[figure] = score;
      paintRecord();
      cacheRecord(figure);
      void sync();
    }
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    board.addEventListener(type, event => {
      if (event.pointerId === pointer) clear();
    });
  }
  reset.addEventListener("click", clear);
  function paintRecord() {
    record.textContent = records[figure] ? format.format(records[figure]) + "%" : "—";
  }
  for (const button of figureButtons) {
    button.addEventListener("click", () => {
      if (figure === button.dataset.circleFigure) return;
      figure = button.dataset.circleFigure;
      for (const entry of figureButtons) entry.setAttribute("aria-pressed", entry === button);
      clear();
      paintRecord();
    });
  }
  paintRecord();
  board.addEventListener("figure-records-online", () => void sync());
  void sync();
  root.querySelector("[data-circle-back]").addEventListener("click", back);
}
