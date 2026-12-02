const monthInPoland = new Intl.DateTimeFormat("en", {month:"numeric", timeZone:"Europe/Warsaw"});
let layer;

const headerOrnaments = ["bauble", "star", "cane", "bauble", "bell", "bauble", "star", "bauble",
  "cane", "bauble", "bell", "star", "bauble", "cane", "star", "bauble"];

export function decorateChristmasHeader(header, enabled = Boolean(document.body.dataset.christmas)) {
  const trim = header?.querySelector(".christmas-header-trim");
  if (!enabled) return trim?.remove();
  if (!header || trim) return;
  const decoration = document.createElement("div");
  decoration.className = "christmas-header-trim";
  decoration.setAttribute("aria-hidden", "true");
  decoration.innerHTML = headerOrnaments.map((shape, index) =>
    `<span class="christmas-header-ornament is-${shape}" style="--position:${2 + index * 6.4}%;--drop:${5 + index % 4 * 3}px;--tilt:${index % 2 ? 12 : -13}deg"><i></i></span>`
  ).join("");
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
  const garland = side => `<div class="christmas-swag christmas-swag-${side}">
    <span class="christmas-bough"></span>
    ${Array.from({length:8},(_,index)=>`<i class="christmas-sprig" style="--sprig:${index}"></i>`).join("")}
    ${Array.from({length:5},(_,index)=>`<i class="christmas-bauble" style="--ornament:${index}"></i>`).join("")}
  </div>`;
  layer.innerHTML = `<div class="christmas-snow"></div>${garland("top")}${garland("bottom")}
    <div class="christmas-snowbank"></div>
    <div class="christmas-snowman">
      <i class="christmas-snowman-body"></i>
      <i class="christmas-snowman-head"></i>
      <i class="christmas-snowman-nose"></i>
      <i class="christmas-snowman-hat"></i>
      <i class="christmas-snowman-scarf"></i>
    </div>`;
  const snow = layer.firstElementChild;
  for (let index = 0; index < 36; index++) {
    const flake = document.createElement("i");
    const duration = 10 + index % 12;
    flake.style.cssText = `--x:${(index * 37 + 3) % 100}%;--size:${2 + index % 4}px;--fall:${duration}s;--start:-${(index * 7) % duration}s;--drift:${(index % 7 - 3) * 13}px`;
    snow.append(flake);
  }
  document.body.append(layer);
}
