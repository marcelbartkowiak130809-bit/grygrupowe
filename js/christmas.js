import { christmasCornerArt, christmasHeaderArt, christmasSleighArt, christmasSnowmanArt } from "./christmasArt.js?v=20261202-14";

const monthInPoland = new Intl.DateTimeFormat("en", {month:"numeric", timeZone:"Europe/Warsaw"});
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let layer;
let sky;
let flightTimer;

function trySleighFlight() {
  if (document.hidden || reducedMotion.matches || Math.random() >= .02) return;
  const flight = document.createElement("div");
  flight.className = "christmas-sleigh-flight";
  flight.dataset.direction = Math.random() < .5 ? "right" : "left";
  const altitude = 15 + Math.random() * 61;
  const duration = 8 + Math.random() * 4;
  const change = Math.random() * 16 - 8;
  flight.style.cssText = `--flight-altitude:${altitude}%;--flight-duration:${duration}s;--flight-rise:${change}dvh`;
  flight.innerHTML = christmasSleighArt();
  const removeFlight = event => {
    if (event.target === flight) flight.remove();
  };
  flight.addEventListener("animationend", removeFlight);
  flight.addEventListener("animationcancel", removeFlight);
  sky.replaceChildren(flight);
}

export function decorateChristmasHeader(header, enabled = Boolean(document.body.dataset.christmas)) {
  const trim = header?.querySelector(".christmas-header-trim");
  if (!enabled) return trim?.remove();
  if (!header || trim) return;
  const decoration = document.createElement("div");
  decoration.className = "christmas-header-trim";
  decoration.setAttribute("aria-hidden", "true");
  const art = christmasHeaderArt();
  decoration.innerHTML = `<div class="christmas-header-strand">${art.repeat(7)}</div>`;
  header.prepend(decoration);
}

export function updateChristmas(screen, now) {
  const playing = ["game", "solo", "three-fronts"].includes(screen);
  const enabled = monthInPoland.format(now) === "12" && screen !== "shop" && !screen.startsWith("public:");
  decorateChristmasHeader(document.querySelector(".topbar"), enabled);
  if (!enabled) {
    layer?.remove();
    layer = undefined;
    sky?.remove();
    sky = undefined;
    clearInterval(flightTimer);
    delete document.body.dataset.christmas;
    return;
  }

  const intensity = playing ? "game" : "menu";
  if (document.body.dataset.christmas !== intensity) document.body.dataset.christmas = intensity;
  if (layer) return;

  layer = document.createElement("div");
  layer.className = "christmas-decor";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="christmas-snow"></div>
    ${christmasCornerArt("top")}${christmasCornerArt("bottom")}
    <div class="christmas-snowbank"></div>${christmasSnowmanArt}`;
  const snow = layer.firstElementChild;
  for (let index = 0; index < 36; index++) {
    const flake = document.createElement("i");
    const duration = 10 + index % 12;
    flake.style.cssText = `--x:${(index * 37 + 3) % 100}%;--size:${2 + index % 4}px;--fall:${duration}s;--start:-${(index * 7) % duration}s;--drift:${(index % 7 - 3) * 13}px`;
    snow.append(flake);
  }
  document.body.append(layer);
  sky = document.createElement("div");
  sky.className = "christmas-sleigh-sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.prepend(sky);
  flightTimer = setInterval(trySleighFlight, 60_000);
}
