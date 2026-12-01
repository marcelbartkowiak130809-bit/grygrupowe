const monthInPoland = new Intl.DateTimeFormat("en", {month:"numeric", timeZone:"Europe/Warsaw"});
let layer;

export function updateChristmas(screen, now) {
  const playing = ["game", "solo", "three-fronts"].includes(screen);
  const enabled = monthInPoland.format(now) === "12" && screen !== "shop" && !screen.startsWith("public:");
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
