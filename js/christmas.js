import { holidaySeason, snowRemaining } from "./holidaySeason.js?v=20261231-3";
import { christmasCornerArt, christmasSleighArt, christmasSnowdriftsArt, christmasSnowmanArt } from "./christmasArt.js?v=20261231-6";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const snowStorageKey = "grygrupowe-christmas-snow";
export const snowLevels = [
  {label:"Wyłączony", flakes:0},
  {label:"Mało", flakes:18},
  {label:"Dużo", flakes:43},
];
let snowLevel = 2;
try {
  const saved = localStorage.getItem(snowStorageKey);
  if (saved !== null && snowLevels[Number(saved)]) snowLevel = Number(saved);
} catch {}
let remaining = 1;
let layer;
let sky;
let flightTimer;

export function getSnowLevel() { return snowLevel; }

export function setSnowLevel(level) {
  if (!snowLevels[level]) return;
  snowLevel = level;
  try { localStorage.setItem(snowStorageKey, String(level)); } catch {}
  if (layer) syncSnow(layer.firstElementChild);
}

function settleAccessories() {
  const figure = layer.querySelector(".christmas-snowman");
  const head = figure.querySelector(".christmas-snowman-head");
  const body = figure.querySelector(".winter-body");
  const upper = figure.querySelector(".winter-upper");
  const eyes = head.querySelector(".christmas-eyes");
  for (const [part, threshold, origin] of [
    ["hat", .6, head], ["carrot", .45, head],
    ["left-stick", .4, body], ["right-stick", .35, body], ["scarf", .3, upper],
    ["button-bottom", .5, body], ["button-top", .38, body],
    ["eye-left", .25, eyes], ["eye-right", .2, eyes]
  ]) {
    const item = figure.querySelector(".winter-" + part);
    const fallen = remaining <= threshold;
    const parent = fallen ? figure : origin;
    if (item.parentNode === parent) continue;
    if (part.endsWith("-stick")) {
      // Keep branches behind the snow and the other fallen accessories.
      if (fallen) figure.insertBefore(item, body);
      else body.prepend(item);
    } else parent.append(item);
    item.classList.remove("falling");
    if (!fallen || reducedMotion.matches) continue;
    // Play each drop once per visit, even when switching screens.
    const key = "winter-drop-" + part;
    try {
      if (sessionStorage.getItem(key)) continue;
      sessionStorage.setItem(key, "1");
    } catch {}
    item.classList.add("falling");
  }
}

function syncSnow(snow) {
  settleAccessories();
  const count = Math.round(snowLevels[snowLevel].flakes * remaining);
  snow.dataset.level = snowLevel;
  while (snow.childElementCount > count) snow.lastElementChild.remove();
  for (let index = snow.childElementCount; index < count; index++) {
    const flake = document.createElement("i");
    const duration = 10 + index % 12;
    flake.style.cssText = `--x:${(index * 37 + 3) % 100}%;--size:${2 + index % 4}px;--fall:${duration}s;--start:-${(index * 7) % duration}s;--drift:${(index % 7 - 3) * 13}px`;
    snow.append(flake);
  }
}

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
  header.prepend(decoration);
}

export function updateChristmas(screen, now) {
  const playing = ["game", "solo", "three-fronts"].includes(screen);
  const snow = screen.startsWith("public:") ? 0 : snowRemaining(now);
  const enabled = Boolean(snow) && holidaySeason(now);
  decorateChristmasHeader(document.querySelector(".topbar"), enabled);
  const intensity = playing ? "game" : "menu";
  const { dataset } = document.body;
  if (enabled) {
    if (dataset.christmas !== intensity) dataset.christmas = intensity;
  } else {
    delete dataset.christmas;
    sky?.remove();
    sky = undefined;
    clearInterval(flightTimer);
    flightTimer = undefined;
  }
  if (!snow) {
    if (dataset.snow) document.body.style.removeProperty("--snow-left");
    delete dataset.snow;
    layer?.remove();
    layer = undefined;
    return;
  }
  if (dataset.snow !== intensity) dataset.snow = intensity;
  if (remaining !== snow || !layer) {
    remaining = snow;
    document.body.style.setProperty("--snow-left", String(snow));
    if (layer) syncSnow(layer.firstElementChild);
  }
  if (layer && layer.dataset.festive === String(enabled)) return;
  layer?.remove();
  layer = document.createElement("div");
  layer.dataset.festive = String(enabled);
  layer.className = "christmas-decor";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="christmas-snow"></div>
    ${enabled ? christmasCornerArt("top") + christmasCornerArt("bottom") : ""}
    ${christmasSnowdriftsArt}${christmasSnowmanArt}`;
  syncSnow(layer.firstElementChild);
  document.body.append(layer);
  if (!enabled) return;
  sky = document.createElement("div");
  sky.className = "christmas-sleigh-sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.prepend(sky);
  flightTimer = setInterval(trySleighFlight, 60_000);
}
