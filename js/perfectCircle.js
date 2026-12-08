const size = 320;
const center = size / 2;
const lap = Math.PI * 2;
const recordKey = "grygrupowe-idealne-kolo-record";
const clamp = value => Math.max(0, Math.min(1, value));

export function scoreCircle(points) {
  let length = 0, radiusSum = 0, radiusSquaredSum = 0;
  let swept = 0, traveled = 0;
  for (let index = 1; index < points.length; index++) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const distance = Math.hypot(x1 - x0, y1 - y0);
    const radius = Math.hypot((x0 + x1) / 2 - center, (y0 + y1) / 2 - center);
    length += distance;
    radiusSum += radius * distance;
    radiusSquaredSum += radius * radius * distance;
    const angle = Math.atan2(y1 - center, x1 - center) - Math.atan2(y0 - center, x0 - center);
    const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
    swept += delta;
    traveled += Math.abs(delta);
  }
  const radius = radiusSum / length;
  if (!(radius >= 30 && radius <= 153) || points.length < 12 || length < 100) return null;

  const deviation = Math.sqrt(Math.max(0, radiusSquaredSum / length - radius ** 2));
  const [firstX, firstY] = points[0];
  const [lastX, lastY] = points.at(-1);
  const gap = Math.hypot(lastX - firstX, lastY - firstY);
  const roundness = clamp(1 - 2.8 * deviation / radius);
  const closure = clamp(1 - gap / (radius * 1.3));
  const coverage = clamp(1 - Math.abs(Math.abs(swept) / lap - 1));
  const direction = clamp(1 - (traveled - Math.abs(swept)) / lap);
  const score = Math.round(1000 * (roundness * .7 + closure * .3) * coverage * direction) / 10;
  return { score, radius, roundness, closure, coverage };
}

const format = new Intl.NumberFormat("pl-PL", { minimumFractionDigits:1, maximumFractionDigits:1 });

export function renderPerfectCircle(root, back) {
  let best = 0;
  try { best = Math.max(0, Math.min(100, Number(localStorage.getItem(recordKey)) || 0)); } catch {}
  root.innerHTML = `<main class="page circle-page">
    <header class="circle-header"><div><p class="eyebrow">Gra solo</p><h1>Idealne koło</h1></div>
      <button class="ghost" type="button" data-circle-back>← Wiedza</button></header>
    <section class="panel circle-studio" aria-labelledby="circle-title">
      <div class="circle-play"><h2 id="circle-title">Jedno okrążenie</h2>
        <p>Obrysuj środek jednym ruchem. Zacznij w dowolnym miejscu i wróć do punktu startu.</p>
        <svg class="circle-board" viewBox="0 0 320 320" role="img" aria-label="Pole rysowania z zaznaczonym środkiem">
          <circle class="circle-reference" cx="160" cy="160" r="0" visibility="hidden"/>
          <path class="circle-crosshair" d="M151 160h18m-9-9v18"/>
          <circle class="circle-center" cx="160" cy="160" r="2.5"/>
          <path class="circle-stroke"/>
          <circle class="circle-start" r="4" visibility="hidden"/>
        </svg>
      </div>
      <div class="circle-results">
        <div class="circle-result" role="status" aria-atomic="true"><span>Twój wynik</span><strong>—</strong><small>Narysuj koło, aby poznać wynik.</small></div>
        <div class="circle-record"><span>Rekord na tym urządzeniu</span><b>${best ? format.format(best) + "%" : "—"}</b></div>
        <button class="primary" type="button" data-circle-reset disabled>Spróbuj ponownie</button>
      </div>
    </section>
  </main>`;
  const board = root.querySelector(".circle-board");
  const stroke = board.querySelector(".circle-stroke");
  const reference = board.querySelector(".circle-reference");
  const start = board.querySelector(".circle-start");
  const result = root.querySelector(".circle-result");
  const reset = root.querySelector("[data-circle-reset]");
  let pointer, bounds, points = [], path = "", frame = 0;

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
    start.setAttribute("visibility", "hidden");
    result.querySelector("strong").textContent = "—";
    result.querySelector("small").textContent = "Narysuj koło, aby poznać wynik.";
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

  board.addEventListener("pointerdown", event => {
    if (pointer !== undefined || !event.isPrimary || event.button !== 0) return;
    clear();
    bounds = board.getBoundingClientRect();
    pointer = event.pointerId;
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
    const attempt = scoreCircle(points);
    if (!attempt) {
      result.querySelector("small").textContent = "Narysuj większe koło wokół środka.";
      return;
    }
    const { score, radius, coverage, closure } = attempt;
    reference.setAttribute("r", radius.toFixed(2));
    reference.setAttribute("visibility", "visible");
    result.querySelector("strong").textContent = format.format(score) + "%";
    const newRecord = score > best;
    result.querySelector("small").textContent = coverage < .78 ? "Zrób dokładnie jedno okrążenie."
      : closure < .75 ? "Spróbuj zakończyć bliżej punktu startu."
      : newRecord ? "Nowy rekord!" : "Przerywana linia pokazuje idealny kształt.";
    if (newRecord) {
      best = score;
      root.querySelector(".circle-record b").textContent = format.format(best) + "%";
      try { localStorage.setItem(recordKey, String(best)); } catch {}
    }
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    board.addEventListener(type, event => {
      if (event.pointerId === pointer) clear();
    });
  }
  reset.addEventListener("click", clear);
  root.querySelector("[data-circle-back]").addEventListener("click", back);
}
