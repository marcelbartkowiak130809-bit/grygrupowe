import { christmasCornerArt, christmasHeaderArt, christmasSnowmanArt } from "./christmasArt.js?v=20261202-12";

const monthInPoland = new Intl.DateTimeFormat("en", {month:"numeric", timeZone:"Europe/Warsaw"});
let layer;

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
}
