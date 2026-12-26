import { adventDay, adventDoors, adventStatus, adventDecorationById } from "./advent.js?v=20261217-16";
import { cosmeticPreview } from "./cosmetics.js?v=20261217-16";
import { equipmentById } from "./equipment.js?v=20261217-16";

const number = new Intl.NumberFormat("pl-PL");
const gift = '<span class="advent-gift" aria-hidden="true"><i></i><b></b><em></em></span>';
const taskText = {
  games: count => `Ukończ ${count} ${count === 1 ? "grę" : count <= 4 ? "gry" : "gier"} w pokoju w grudniu`,
  modes: count => `Ukończ gry w ${count} różnych trybach w grudniu`,
};

function rewardList({ cosmetic, coins, xp, potions }) {
  const entries = [];
  if (cosmetic) entries.push(["🎀", adventDecorationById[cosmetic].name]);
  if (coins) entries.push(["🪙", `${number.format(coins)} monet`]);
  if (xp) entries.push(["✨", `${number.format(xp)} XP`]);
  for (const [id, quantity] of Object.entries(potions || {})) {
    entries.push(["🧪", `${equipmentById[id].name} ×${quantity}`]);
  }
  return entries.map(([icon, label]) => `<span><i aria-hidden="true">${icon}</i>${label}</span>`).join("");
}

export function openAdventCalendar({ getProfile, now, refresh, claim, equip, signIn, play }) {
  if (document.querySelector(".advent-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "advent-dialog";
  dialog.setAttribute("aria-labelledby", "advent-title");
  dialog.innerHTML = `<div class="advent-calendar">
    <header class="advent-heading">
      <div><p>1–30 grudnia</p><h2 id="advent-title">Kalendarz adwentowy</h2></div>
      <button type="button" class="advent-close" aria-label="Zamknij kalendarz">×</button>
    </header>
    <div class="advent-content">
      <p class="advent-intro"></p>
      <div class="advent-grid"></div>
      <section class="advent-task"></section>
      <p class="advent-feedback" role="status"></p>
    </div>
  </div>
  <section class="advent-reveal" aria-label="Otwieranie prezentu" hidden>
    <div class="advent-flight">${gift}</div>
    <div class="advent-prize" hidden></div>
  </section>`;
  document.body.append(dialog);
  const grid = dialog.querySelector(".advent-grid");
  const details = dialog.querySelector(".advent-task");
  const feedback = dialog.querySelector(".advent-feedback");
  const reveal = dialog.querySelector(".advent-reveal");
  const flight = dialog.querySelector(".advent-flight");
  const prize = dialog.querySelector(".advent-prize");
  let busy = false;
  const today = adventDay(now());
  const pending = adventDoors.filter(door => !getProfile()?.adventClaims?.[door.day]);
  let selected = today > adventDoors.length
    ? (pending.find(door => adventStatus(door, getProfile(), now()).ready) || pending[0])?.day || adventDoors.length
    : today || 1;
  let openedDay = 0;
  const trigger = document.activeElement;
  const pause = ms => new Promise(resolve => setTimeout(resolve, motion.matches ? 0 : ms));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  function render() {
    const activeProfile = getProfile();
    const time = now();
    const catchUp = adventDay(time) > adventDoors.length;
    dialog.querySelector(".advent-intro").textContent = catchUp
      ? "Do końca 30 grudnia możesz nadrobić wszystkie 24 okienka. Wybierz prezent, żeby sprawdzić zadanie. Grudniowe gry w pokojach z botami też się liczą."
      : "Prezent z dzisiejszego okienka odbierzesz od razu. Na zaległe masz czas do końca 30 grudnia. Liczą się też grudniowe gry w pokojach z botami.";
    grid.innerHTML = adventDoors.map(door => {
      const state = adventStatus(door, activeProfile, time);
      const label = state.claimed ? "Odebrano" : state.locked ? "Zamknięte" : state.ready ? "Do odbioru" : "Zadanie";
      const status = state.claimed ? "claimed" : state.locked ? "locked" : state.ready ? "ready" : "quest";
      return `<button type="button" class="advent-door ${status}" data-day="${door.day}"
        aria-label="${door.day} grudnia, ${label}" aria-pressed="${door.day === selected}">
        <strong>${door.day}</strong>${gift}<small>${label}</small>
      </button>`;
    }).join("");
    const door = adventDoors[selected - 1];
    const state = adventStatus(door, activeProfile, time);
    const description = state.claimed ? "Prezent odebrany"
      : !adventDay(time) ? "Kalendarz jest dostępny od 1 do 30 grudnia."
      : state.locked ? `Otworzy się ${selected} grudnia`
      : state.requiresQuest ? taskText[door.metric](door.target) : "Dzisiejszy prezent";
    details.innerHTML = `<div><small>${selected} grudnia</small><h3>${description}</h3>
      ${state.ready ? `<p>${state.requiresQuest ? "Zadanie wykonane." : "Bez zadania."} Kliknij świecący prezent, aby go otworzyć.</p>` : ""}
      ${!state.claimed && !state.locked && !state.ready ? `<progress value="${state.progress}" max="${door.target}" aria-label="Postęp zadania"></progress> <b>${state.progress}/${door.target}</b>` : ""}</div>
      ${state.claimed ? `<div class="advent-loot">${rewardList(door.prize)}</div>` : ""}`;
  }

  function finish() {
    busy = false;
    reveal.hidden = true;
    flight.className = "advent-flight";
    prize.hidden = true;
    dialog.querySelector(".advent-calendar").inert = false;
    render();
    grid.querySelector(`[data-day="${openedDay}"]`)?.focus({ preventScroll:true });
  }

  async function openGift(door, button) {
    if (!getProfile()) {
      dialog.close();
      signIn();
      return;
    }
    busy = true;
    const rect = button.querySelector(".advent-gift").getBoundingClientRect();
    dialog.querySelector(".advent-calendar").inert = true;
    feedback.textContent = "";
    reveal.hidden = false;
    reveal.classList.toggle("advent-final", door.day === 24);
    flight.style.setProperty("--gift-x", `${rect.x + rect.width / 2 - innerWidth / 2}px`);
    flight.style.setProperty("--gift-y", `${rect.y + rect.height / 2 - innerHeight / 2}px`);
    flight.classList.add("is-flying");
    play("adventWrap");
    openedDay = door.day;
    const [result] = await Promise.all([Promise.resolve().then(() => claim(door)).catch(() => null), pause(470)]);
    if (!dialog.open) return;
    if (!result?.claimed) {
      finish();
      feedback.textContent = result?.message || "Nie udało się zapisać prezentu. Spróbuj ponownie.";
      return;
    }
    play("adventUnwrap");
    flight.classList.add("is-opening");
    await pause(470);
    if (!dialog.open) return;
    const cosmetic = adventDecorationById[door.prize.cosmetic];
    prize.innerHTML = `<p>${door.day === 24 ? "Wigilijny finał" : `Prezent z ${door.day} grudnia`}</p>
      <h3>${cosmetic?.name || "Prezent odebrany!"}</h3>
      ${cosmetic ? cosmeticPreview(cosmetic, getProfile() || {}, { hideType:true }) : '<span class="advent-prize-icon" aria-hidden="true">✨</span>'}
      ${cosmetic ? '<span class="advent-limited">Limitowana dekoracja</span>' : ""}
      <div class="advent-loot">${rewardList(door.prize)}</div>
      <div class="advent-prize-actions">${cosmetic ? '<button type="button" class="advent-equip">Załóż teraz</button>' : ""}
        <button type="button" class="advent-ok">OK</button></div>`;
    flight.classList.add("is-revealed");
    prize.hidden = false;
    prize.querySelector(".advent-ok").onclick = finish;
    const equipButton = prize.querySelector(".advent-equip");
    if (equipButton) equipButton.onclick = () => { equip(cosmetic.id); finish(); };
    (equipButton || prize.querySelector(".advent-ok")).focus();
  }

  grid.addEventListener("click", event => {
    const button = event.target.closest("[data-day]");
    if (!button || busy) return;
    selected = Number(button.dataset.day);
    const door = adventDoors[selected - 1];
    if (adventStatus(door, getProfile(), now()).ready) void openGift(door, button);
    else {
      render();
      grid.querySelector(`[data-day="${selected}"]`).focus({ preventScroll:true });
    }
  });
  dialog.querySelector(".advent-close").onclick = () => dialog.close();
  dialog.addEventListener("cancel", event => {
    if (!busy || prize.hidden) return;
    event.preventDefault();
    finish();
  });
  dialog.addEventListener("close", () => {
    dialog.remove();
    (document.querySelector("#open-advent") || trigger)?.focus({ preventScroll:true });
  });
  render();
  dialog.showModal();
  play("modalOpen");
  void refresh().then(() => { if (!busy && dialog.open && !grid.contains(document.activeElement)) render(); }).catch(() => {});
}
