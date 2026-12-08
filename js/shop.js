import { cosmeticPreview, cosmetics, getShopRotation, rarityLabels, sortCosmeticsByRarity } from "./cosmetics.js?v=20261201-1";
import { gamePassShopHtml, hasGamePass } from "./gamePasses.js?v=20261208-11";
import { potionPackShopHtml } from "./potionPacks.js?v=20261208-11";
import { $, formatClock, icon } from "./utils.js?v=20261208-11";

let shopTimer;
export function stopShopTimer() { clearInterval(shopTimer); shopTimer = null; }
const catalogAnimationsKey = "cosmeticCatalogAnimations";
const catalogAnimationsEnabled = () => localStorage.getItem(catalogAnimationsKey) !== "off";
const shopTabs = [
  { id:"gamepasses", label:"Gamepassy" },
  { id:"wardrobe", label:"Garderoba" },
  { id:"catalog", label:"Katalog" },
];
const activeShopTabs = new WeakMap();

const equipped = (profile, id) => [
  profile.selectedNickEffect,
  profile.selectedAvatarFrame,
  profile.selectedAura,
  profile.selectedCandySkin,
  profile.selectedBombSkin,
  profile.selectedClockSkin,
  profile.selectedMarkerSkin,
  profile.selectedSequenceSkin,
  profile.selectedBoardLudoSkin,
  profile.selectedBoardMemorySkin,
  profile.selectedIdleAnimation,
  profile.selectedWinAnimation,
  profile.selectedLoseAnimation,
].includes(id);

const groups = [
  { type:"nick", title:"Nicki" },
  { type:"frame", title:"Ramki" },
  { type:"aura", title:"Aury" },
  { type:"idle", title:"Idle" },
  { type:"win", title:"Wygrane" },
  { type:"lose", title:"Przegrane" },
  { type:"candy", title:"Cukierki" },
  { type:"bomb", title:"Bomby" },
  { type:"clock", title:"Zegary" },
  { type:"marker", title:"Markery" },
  { type:"sequence", title:"Pola sekwencji" },
  { type:"board-ludo", title:"Chińczyk" },
  { type:"board-memory", title:"Memory" },
];

const defaultCosmetics = {
  marker:{ id:"defaultMarker", type:"marker", name:"Czarny marker", rarity:"common", description:"Domyślny marker do trybu MARKER.", defaultOnly:true },
  sequence:{ id:"defaultSequence", type:"sequence", name:"Klasyczne pola", rarity:"common", description:"Domyślne pola sekwencji.", defaultOnly:true },
  "board-ludo":{ id:"defaultLudoBoard", type:"board-ludo", name:"Klasyczny stół", rarity:"common", description:"Domyślna oprawa planszy do Chińczyka.", defaultOnly:true },
  "board-memory":{ id:"defaultMemoryBoard", type:"board-memory", name:"Klasyczne karty", rarity:"common", description:"Domyślne karty do Memory.", defaultOnly:true },
  idle:{ id:"defaultIdle", type:"idle", name:"Zwykłe idle", rarity:"common", description:"Bez dodatkowej animacji idle.", defaultOnly:true },
  win:{ id:"defaultWin", type:"win", name:"Zwykła wygrana", rarity:"common", description:"Bez dodatkowej animacji wygranej.", defaultOnly:true },
  lose:{ id:"defaultLose", type:"lose", name:"Zwykła przegrana", rarity:"common", description:"Bez dodatkowej animacji przegranej.", defaultOnly:true },
};

const defaultSelections = {
  marker:{ key:"selectedMarkerSkin", value:"defaultMarker" },
  sequence:{ key:"selectedSequenceSkin", value:"defaultSequence" },
  "board-ludo":{ key:"selectedBoardLudoSkin", value:"defaultLudoBoard" },
  "board-memory":{ key:"selectedBoardMemorySkin", value:"defaultMemoryBoard" },
  idle:{ key:"selectedIdleAnimation", value:"" },
  win:{ key:"selectedWinAnimation", value:"" },
  lose:{ key:"selectedLoseAnimation", value:"" },
};

const rail = (id, content, count, side = "owned") => `<div class="cosmetic-carousel ${count > 7 ? "has-carousel-arrows" : "no-carousel-arrows"} ${side === "catalog" ? "catalog-carousel" : "owned-carousel"}">
  <button class="carousel-arrow" data-scroll-cosmetics="${id}" data-dir="-1" aria-label="Przewin w lewo">‹</button>
  <div class="cosmetic-list cosmetic-rail" id="${id}">${content}</div>
  <button class="carousel-arrow" data-scroll-cosmetics="${id}" data-dir="1" aria-label="Przewin w prawo">›</button>
</div>`;

function cosmeticCard(item, profile, { catalog = false } = {}) {
  const owned = item.defaultOnly || Boolean(profile.ownedCosmetics?.[item.id]);
  const defaultSelection = defaultSelections[item.type];
  const active = item.defaultOnly
    ? Boolean(defaultSelection && (profile[defaultSelection.key] || defaultSelection.value) === defaultSelection.value)
    : equipped(profile, item.id);
  const disabled = catalog ? !owned : false;
  const action = item.defaultOnly ? `data-equip="${item.id}"` : owned ? `data-equip="${item.id}"` : "";
  const label = active ? "ZALOZONE" : owned ? catalog ? "POSIADANY" : rarityLabels[item.rarity] : rarityLabels[item.rarity];
  return `<button ${action} class="owned-cosmetic-card ${catalog ? "catalog-card" : ""} rarity-${item.rarity} ${owned ? "owned-catalog-card" : "locked-catalog-card"} ${active ? "equipped-cosmetic" : ""}" ${disabled ? "disabled" : ""}>
    ${cosmeticPreview(item, profile, { compact:true })}
    <span class="owned-cosmetic-copy"><b>${item.name}</b><small>${label}</small></span>
  </button>`;
}

function groupSection(group, items, profile, idPrefix, options = {}) {
  const defaultItem = defaultCosmetics[group.type];
  const source = defaultItem ? [defaultItem, ...items] : items;
  const filtered = source.filter((item, index, all) => item.type === group.type && all.findIndex(candidate => candidate.id === item.id) === index);
  const sorted = sortCosmeticsByRarity(filtered, { rareFirst:idPrefix !== "owned" });
  const content = sorted.map(item => cosmeticCard(item, profile, options)).join("");
  return `<div class="wardrobe-category">
    <div class="wardrobe-category-title"><h3>${group.title}</h3><span>${sorted.length}</span></div>
    ${rail(`${idPrefix}-${group.type}`, content, sorted.length, idPrefix)}
  </div>`;
}

export function renderShop(root, { profile }, actions) {
  stopShopTimer();
  const premiumRotation = hasGamePass(profile, "premium-rotation");
  const rotation = getShopRotation(undefined, { premium:premiumRotation });
  const animationsOn = catalogAnimationsEnabled();
  const ownedItems = sortCosmeticsByRarity(cosmetics.filter(item => profile.ownedCosmetics?.[item.id]), { rareFirst:true });
  const wardrobeHtml = groups.map(group => groupSection(group, ownedItems, profile, "owned")).join("");
  const catalogHtml = groups.map(group => groupSection(group, cosmetics, profile, "catalog", { catalog:true })).join("");
  const activeTab = activeShopTabs.get(root) || shopTabs[0].id;

  root.innerHTML = `<main class="page shop-page enter">
    <section class="panel room-header">
      <div><p class="eyebrow">KOSMETYKI</p><h1>Sklep kosmetyczny</h1><p class="muted">3 przedmioty naraz · wspolna rotacja co 15 minut · nowe za <b id="shop-timer"></b></p></div>
      <div class="modal-actions"><button class="ghost" id="back-home">Wroc</button></div>
    </section>
    ${profile.nickOnly ? '<section class="warning">Grasz tylko po nicku. Coiny sesyjne i sklep sa wyszarzone. Zaloguj sie na nick + haslo, zeby zapisywac i wydawac.</section>' : ""}
    <section class="shop-grid ${profile.nickOnly ? "disabled-shop" : ""}">${rotation.items.map(item => {
      const owned = profile.ownedCosmetics?.[item.id], active = equipped(profile, item.id);
      return `<article class="shop-item rarity-${item.rarity}">
        <div class="shop-item-head"><span class="rarity">${rarityLabels[item.rarity]}</span>${icon("sparkles", 22)}</div>
        ${cosmeticPreview(item, profile)}
        <h2>${item.name}</h2><p class="muted">${item.description}</p><div class="price">$${item.price}</div>
        <button class="${owned ? "" : "primary"}" data-${owned ? "equip" : "buy"}="${item.id}" ${active ? "disabled" : ""}>${active ? "Zalozone" : owned ? "Zaloz" : "Kup"}</button>
      </article>`;
    }).join("")}</section>
    ${premiumRotation ? `<section class="premium-rotation-panel"><div class="section-heading"><div><p class="eyebrow">✦ PREMIUM ROTACJA</p><h2>Dodatkowe przedmioty</h2></div><span class="badge">3</span></div><p class="muted">Dzięki gamepassowi Premium rotacja masz trzy kolejne, ekskluzywne przedmioty co 15 minut.</p><div class="shop-grid premium-shop-grid">${rotation.premiumItems.map(item => {
      const owned = profile.ownedCosmetics?.[item.id], active = equipped(profile, item.id);
      return `<article class="shop-item premium-shop-item rarity-${item.rarity}">
        <div class="shop-item-head"><span class="rarity">PREMIUM · ${rarityLabels[item.rarity]}</span>${icon("sparkles", 22)}</div>
        ${cosmeticPreview(item, profile)}
        <h2>${item.name}</h2><p class="muted">${item.description}</p><div class="price">$${item.price}</div>
        <button class="${owned ? "" : "primary"}" data-${owned ? "equip" : "buy"}="${item.id}" ${active ? "disabled" : ""}>${active ? "Zalozone" : owned ? "Zaloz" : "Kup"}</button>
      </article>`;
    }).join("")}</div></section>` : ""}
    <div class="shop-tabs" role="tablist" aria-label="Działy sklepu">
      ${shopTabs.map(({id,label}) => `<button type="button" class="shop-tab" role="tab" id="shop-tab-${id}" aria-controls="shop-panel-${id}" aria-selected="${id === activeTab}" tabindex="${id === activeTab ? 0 : -1}">${label}</button>`).join("")}
    </div>
    <div class="shop-tab-panel" role="tabpanel" id="shop-panel-gamepasses" aria-labelledby="shop-tab-gamepasses" ${activeTab === "gamepasses" ? "" : "hidden"}>
      ${gamePassShopHtml(profile)}
      ${potionPackShopHtml(profile)}
    </div>
    <div class="shop-tab-panel" role="tabpanel" id="shop-panel-wardrobe" aria-labelledby="shop-tab-wardrobe" ${activeTab === "wardrobe" ? "" : "hidden"}>
      <section class="panel owned-cosmetics-panel"><div class="section-heading"><div><p class="eyebrow">GARDEROBA</p><h2>Twoje kosmetyki</h2></div><span class="badge">${ownedItems.length}</span></div><p class="muted">Kliknij karte, aby zalozyc efekt. Strzalki pojawiaja sie dopiero gdy w kategorii jest wiecej niz 7 kart.</p>
        <div class="wardrobe-sections">${wardrobeHtml}</div>
      </section>
    </div>
    <div class="shop-tab-panel" role="tabpanel" id="shop-panel-catalog" aria-labelledby="shop-tab-catalog" ${activeTab === "catalog" ? "" : "hidden"}>
      <section class="panel owned-cosmetics-panel cosmetic-catalog ${animationsOn ? "" : "catalog-animations-off"}" id="cosmetic-catalog"><div class="section-heading"><div><p class="eyebrow">KATALOG</p><h2>Wszystkie kosmetyki</h2></div><div class="catalog-tools"><button class="catalog-animation-toggle ${animationsOn ? "is-on" : ""}" id="catalog-animation-toggle" type="button" aria-pressed="${animationsOn}"><span></span><b>${animationsOn ? "Animacje wlaczone" : "Animacje wylaczone"}</b></button><span class="badge">${cosmetics.length}</span></div></div><p class="muted">Najrzadsze sa po prawej stronie karuzeli. Posiadany kosmetyk mozesz zalozyc z katalogu.</p>
        <div class="wardrobe-sections">${catalogHtml}</div>
      </section>
    </div>
  </main>`;

  const updateTimer = () => $("#shop-timer") && ($("#shop-timer").textContent = formatClock(Math.ceil((rotation.endsAt - Date.now()) / 1000)));
  updateTimer();
  shopTimer = setInterval(() => Date.now() >= rotation.endsAt ? actions.refresh() : updateTimer(), 1000);
  $("#back-home").addEventListener("click", actions.goHome);
  const tabs = [...root.querySelectorAll(".shop-tab")];
  const selectTab = index => {
    const id = shopTabs[index].id;
    if (id === (activeShopTabs.get(root) || activeTab)) return;
    activeShopTabs.set(root, id);
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      root.querySelector(`#${tab.getAttribute("aria-controls")}`).hidden = !selected;
    });
    if (id === "catalog") actions.playSound?.("catalogOpen");
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", event => {
      const target = {ArrowLeft:(index + tabs.length - 1) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      selectTab(target);
      tabs[target].focus();
    });
  });
  $("#catalog-animation-toggle")?.addEventListener("click", event => {
    const catalog = $("#cosmetic-catalog", root), enabled = catalog?.classList.toggle("catalog-animations-off") === false;
    localStorage.setItem(catalogAnimationsKey, enabled ? "on" : "off");
    event.currentTarget.classList.toggle("is-on", enabled);
    event.currentTarget.setAttribute("aria-pressed", String(enabled));
    const label = event.currentTarget.querySelector("b");
    if (label) label.textContent = enabled ? "Animacje wlaczone" : "Animacje wylaczone";
  });
  root.querySelectorAll("[data-scroll-cosmetics]").forEach(button => button.addEventListener("click", () => {
    const target = $(`#${button.dataset.scrollCosmetics}`, root);
    const animationsOff = Boolean(target?.closest(".catalog-animations-off"));
    target?.scrollBy({ left:Number(button.dataset.dir) * 520, behavior:animationsOff ? "auto" : "smooth" });
  }));
  root.querySelectorAll("[data-buy]").forEach(button => button.addEventListener("click", () => actions.buyCosmetic(button.dataset.buy)));
  root.querySelectorAll("[data-equip]").forEach(button => button.addEventListener("click", () => { if(!button.classList.contains("equipped-cosmetic")) actions.equipCosmetic(button.dataset.equip); }));
  root.querySelectorAll("[data-buy-gamepass]").forEach(button => button.addEventListener("click", () => actions.buyGamePass(button.dataset.buyGamepass)));
  root.querySelectorAll("[data-upgrade-gamepass]").forEach(button => button.addEventListener("click", () => actions.upgradeGamePass(button.dataset.upgradeGamepass)));
  root.querySelectorAll("[data-buy-potion-pack]").forEach(button => button.addEventListener("click", async () => {
    button.disabled = true;
    const result = await actions.buyPotionPack(button.dataset.buyPotionPack);
    if (!result?.ok) button.disabled = false;
  }));
}
