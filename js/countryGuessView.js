import { escapeHtml, resultPlayerMiniHtml } from "./utils.js?v=20261217-10";
import { serverNow } from "./firebase.js?v=20261217-10";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { allowsTerritoryFlags, animalGuessMode, animalHintOptions, applyCountryGuessAction, countryFlagLevels, countryGuessMode, countryGuessRanking, countryGuessRounds, countryGuessSettings, countryGuessTimes, createCountryGuessGame, currentCountry, logoGuessMode, rememberPhotoRounds, territoryFlagCodes } from "./countryGuess.js?v=20261217-10";

let timer;
let soloGame;
const flagImages = new WeakMap();
const photoHistoryKey = mode => mode===logoGuessMode ? "grygrupowe-logo-recent" : "grygrupowe-animal-recent";
const formatPoints = value => String(value).replace(".",",");

function readPhotoHistory(mode) {
  try { return JSON.parse(localStorage.getItem(photoHistoryKey(mode))); } catch { return []; }
}
function savePhotoHistory(game) {
  try { localStorage.setItem(photoHistoryKey(game.mode),JSON.stringify(rememberPhotoRounds(game,readPhotoHistory(game.mode)))); } catch {}
}

const pictureSrc = code => code.startsWith("l") && code.length>2 ? `/assets/logo-guess/${code}.webp` : code.startsWith("a") && code.length>2 ? `/assets/animal-guess/${code}.webp` : `/assets/country-flags/${code}.svg`;

function prepareFlag(document, code, priority) {
  const image = document.createElement("img");
  image.draggable = false;
  image.fetchPriority = priority;
  image.src = pictureSrc(code);
  return {code,image};
}

function showFlag(root, country, nextCode, guessing) {
  const stage = root.querySelector(".country-stage");
  const previous = flagImages.get(root);
  const current = [previous?.current,previous?.next].find(flag=>flag?.code===country.code)
    || prepareFlag(root.ownerDocument,country.code,"high");
  const {image} = current;
  image.alt = guessing ? (country.source ? "Logo do rozpoznania" : country.photoId ? "Zwierzę do rozpoznania" : "Flaga do odgadnięcia") : country.name;
  image.fetchPriority = "high";
  if (image.parentElement!==stage) {
    const updateLoading = ()=>stage.toggleAttribute("data-loading",!image.complete);
    image.onload = image.onerror = updateLoading;
    updateLoading();
    stage.replaceChildren(image);
  }
  const next = nextCode && (previous?.next?.code===nextCode ? previous.next : prepareFlag(root.ownerDocument,nextCode,"low"));
  flagImages.set(root,{current,next});
}

function renderFlagSummary({mode,flagCodes,roundResults},currentUser,solo) {
  const animal = mode===animalGuessMode;
  const logo = mode===logoGuessMode;
  const title = mode===logoGuessMode ? "Logotypy z tej gry" : animal ? "Zwierzęta z tej gry" : "Flagi z tej gry";
  const positive = solo ? (animal || logo ? "Odgadnięte" : "Odgadnięta") : "Twój punkt";
  const negative = solo ? (animal || logo ? "Nieodgadnięte" : "Nieodgadnięta") : "Bez punktu";
  const entries = flagCodes.map((_,index)=>currentCountry({mode,flagCodes,round:index+1}));
  const usedHint = Object.values(roundResults || {}).some(result=>result.winnerUid===currentUser && result.points===.5);
  return `<section class="country-summary" aria-label="${title}">
    <h2>${title}</h2>
    ${roundResults?`<p class="country-summary-legend"><span data-outcome="correct">✓ ${positive}</span>${usedHint?'<span data-outcome="partial">½ Z podpowiedzi</span>':""}<span data-outcome="missed">✕ ${negative}</span></p>`:""}
    <ol>${entries.map((country,index)=>{
      const result = roundResults?.[index+1];
      const correct = Boolean(result?.winnerUid && result.winnerUid===currentUser);
      const partial = correct && result.points===.5;
      const outcome = result ? (partial ? "partial" : correct ? "correct" : "missed") : "unknown";
      const label = partial ? "Z podpowiedzi · 0,5 pkt" : correct ? positive : negative;
      return `<li data-outcome="${outcome}">
        <span class="country-summary-round" aria-hidden="true">${index+1}.</span>
        ${country ? `<img src="${pictureSrc(country.code)}" alt="" width="56" height="38" loading="lazy" decoding="async">` : ""}
        <span>${country ? escapeHtml(country.name) : "Obraz niedostępny"}</span>
        ${result?`<span class="country-summary-mark" role="img" aria-label="${label}" title="${label}">${partial?"½":correct?"✓":"✕"}</span>`:""}
      </li>`;
    }).join("")}</ol>
    ${animal?`<details class="animal-photo-sources"><summary>Źródła zdjęć</summary>${entries.filter(entry=>entry?.photoId).map(entry=>`<div><b>${escapeHtml(entry.name)}</b>${photoCredit(entry)}</div>`).join("")}</details>`:""}
    ${logo ? `<details class="animal-photo-sources"><summary>Źródła logotypów</summary>
      <p>Ikony z <a href="https://simpleicons.org/" target="_blank" rel="noopener">Simple Icons</a>.</p>
      ${entries.filter(entry=>entry?.source).map(entry=>`<div><a href="${escapeHtml(entry.source)}" target="_blank" rel="noopener">${escapeHtml(entry.name)}</a></div>`).join("")}</details>` : ""}
  </section>`;
}

function photoCredit(animal) {
  const source = typeof animal.photoId==="number" ? `https://www.inaturalist.org/photos/${animal.photoId}` : animal.photoId;
  const license = animal.license.startsWith("https://") ? animal.license : `https://creativecommons.org/${animal.license==="cc0" ? "publicdomain/zero/1.0" : "licenses/by/4.0"}/`;
  return `<small class="animal-photo-credit"><a href="${escapeHtml(source)}" target="_blank" rel="noopener">${escapeHtml(animal.attribution)}</a> · <a href="${escapeHtml(license)}" target="_blank" rel="noopener">Licencja</a> · WebP, zmniejszone</small>`;
}

export function closeCountryGuessSolo() { soloGame = null; }

export function stopCountryGuessTimer() {
  clearInterval(timer);
  timer = null;
}

export function renderCountryGuessLobby(room,isHost) {
  const animal = room.gameMode===animalGuessMode;
  const logo = room.gameMode===logoGuessMode;
  const settings = countryGuessSettings(room.settings);
  const select = (label,key,options) => `<label>${label}
    <select name="${key}" data-country-setting="${key}" ${isHost?"":"disabled"}>
      ${options.map(([value,title])=>`<option value="${value}" ${value===settings[key]?"selected":""}>${title}</option>`).join("")}
    </select></label>`;
  return `<div class="impostor-settings-grid">
    ${select(animal || logo?"Poziom trudności":"Poziom flag","flagLevel",animal || logo?countryFlagLevels.map(([id,label])=>[id,id==="all"?"Wszystkie":id==="easy"?"Łatwy":id==="medium"?"Średni":"Trudny"]):countryFlagLevels)}
    ${select("Liczba rund","rounds",countryGuessRounds.map(value=>[value,value]))}
    ${select("Czas na odpowiedź","flagSeconds",countryGuessTimes.map(value=>[value,`${value} s`]))}
    ${animal?`<p class="animal-difficulty-note">Na średnim działają też potoczne nazwy, np. „sowa” dla płomykówki. Na trudnych zdjęciach dokładna nazwa daje 1 pkt. Ogólna nazwa, np. „słoń”, może otworzyć wybór gatunków za 0,5 pkt. Drobne literówki są akceptowane.</p>`:logo?"":`<label class="country-territories">
      <input type="checkbox" name="includeTerritories" data-country-setting="includeTerritories"
        ${settings.includeTerritories?"checked":""} ${isHost && allowsTerritoryFlags(settings.flagLevel)?"":"disabled"}>
      <span><b>Flagi terytoriów</b><small>Grenlandia, Hongkong, Portoryko i inne. Dostępne przy poziomie Trudne lub Wszystkie.</small></span>
    </label>`}
  </div>`;
}

export function renderCountryGuessGame(root,{room,accounts,currentUser,solo=false},actions) {
  stopCountryGuessTimer();
  const game = room.game;
  const animal = game.mode===animalGuessMode;
  const logo = game.mode===logoGuessMode;
  const title = logo ? "GUESS THE LOGO" : animal ? "ZGADNIJ ZWIERZĘ" : "GUESS THE COUNTRY";
  const profiles = {...room.playerProfiles,...accounts};
  const nick = uid => escapeHtml(profiles[uid]?.nick || "Gracz");
  const country = currentCountry(game);
  const isTerritory = territoryFlagCodes.includes(country?.code);
  const question = logo ? "Co to za marka?" : animal ? "Co to za zwierzę?" : isTerritory ? "Co to za terytorium lub wyspa?" : "Co to za kraj?";
  const answerLabel = logo ? "Nazwa marki" : animal ? "Nazwa zwierzęcia" : isTerritory ? "Nazwa terytorium lub wyspy" : "Nazwa kraju";
  const guessing = game.phase==="country-guess";
  const hint = guessing && animal ? game.animalHints?.[currentUser] : null;
  const done = game.phase==="result";
  const winners = (game.winners || []).filter(uid=>room.players.includes(uid)).map(nick);
  const key = JSON.stringify([room.roomId,game.siteGameId,game.round,done,hint]);
  const previousInput = root.querySelector("[data-country-form] input");
  const inputId = `country-answer-${game.siteGameId || room.roomId}-${game.round}`;
  const scores = `<ol class="country-scores" aria-label="Punkty">${countryGuessRanking(game,room.players).map(({uid,score})=>`<li>
    ${resultPlayerMiniHtml(profiles[uid] || {nick:"Gracz"},(done ? game.winners?.includes(uid) : uid===game.roundWinner)?"win":"")}
    <b>${formatPoints(score)} pkt</b></li>`).join("")}</ol>`;
  patchRoomView(root,key,`<main class="page country-game${logo?" logo-guess-game":animal?" animal-guess-game":""}" data-country-game>
    <section class="country-panel">
      <header class="country-heading">
        <p class="eyebrow">${title}${solo?" · SOLO":""} · ${game.round}/${game.flagCodes.length}</p>
        ${done ? "" : '<span class="country-timer" data-country-timer></span>'}
      </header>
      ${done ? `<h1>${solo?`Twój wynik · ${formatPoints(game.scores[currentUser]||0)}/${game.flagCodes.length}`:winners.length===1 ? `${winners[0]} wygrywa!` : winners.length ? `Remis · ${winners.join(", ")}` : "Brak rozstrzygnięcia"}</h1>
        ${solo?"":scores}
        ${room.hostUid===currentUser?`<button type="button" class="primary" data-country-lobby>${solo?"Zagraj jeszcze raz":"Wróć do pokoju"}</button>`:""}
        ${renderFlagSummary(game,currentUser,solo)}`
      : !country ? `<h1>${logo?"Logo niedostępne":animal?"Zdjęcie niedostępne":"Flaga niedostępna"}</h1>` : `
        <h1>${guessing ? question : escapeHtml(country.name)}</h1>
        ${guessing && animal && (country.level==="hard" || game.flagLevel==="hard") ? '<p class="animal-round-note">Podaj dokładną nazwę zwierzęcia.</p>' : ""}
        <div class="country-stage" data-loading></div>
        <div class="country-controls">
          ${guessing ? `${hint==="offered"?`<section class="animal-hint"><p role="status">Wybierz gatunek · jedna próba za 0,5 pkt</p><div>${animalHintOptions(game,currentUser).map(({code,name})=>`<button type="button" class="ghost" data-animal-choice="${code}">${escapeHtml(name)}</button>`).join("")}</div></section>`:hint==="missed"?'<p class="country-feedback" role="status">Nietrafiony wybór. W tej rundzie wykorzystano podpowiedź.</p>':`<form class="country-form" data-country-form>
            <input id="${escapeHtml(inputId)}" name="country" aria-label="${answerLabel}" placeholder="${logo || animal || isTerritory ? "Wpisz nazwę" : "Wpisz nazwę kraju"}" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" required>
            <button type="submit" class="primary">Zgadnij</button>
          </form>`}${solo?`<button type="button" class="ghost country-skip" data-country-skip>${logo?"Pomiń logo":animal?"Pomiń zdjęcie":"Pomiń flagę"}</button><p class="country-feedback" data-country-feedback role="status"></p>`:""}` : `<p class="country-reveal" role="status">${game.roundWinner ? `${nick(game.roundWinner)} · +${formatPoints(game.roundResults?.[game.round]?.points || 1)} pkt` : logo?"Marka nieodgadnięta":animal?"Zwierzę nieodgadnięte":solo?"Flaga nieodgadnięta":"Nikt nie odgadł flagi"}</p>`}
        </div>
        ${scores}`}
    </section>
    <button type="button" class="ghost leave-game" data-country-leave>${solo?"Wróć do Wiedzy":"Wyjdź z pokoju"}</button>
  </main>`);

  if (country && !done) showFlag(root,country,game.flagCodes[game.round],guessing);
  else flagImages.delete(root);

  const expected = {round:game.round,phase:game.phase};
  const form = root.querySelector("[data-country-form]");
  const answerInput = form?.elements.country;
  if (answerInput && answerInput!==previousInput &&
    !root.ownerDocument.querySelector(".modal-backdrop, dialog[open]")) answerInput.focus({preventScroll:true});
  if (form) form.onsubmit = async event=>{
    event.preventDefault();
    const input = form.elements.country;
    const button = form.querySelector("button");
    if (button.disabled || !input.value.trim()) return;
    button.disabled = true;
    try {
      const accepted = await actions.countryGuessAction("guess",input.value,expected);
      if (!accepted && input.isConnected && document.activeElement===input) input.select();
    } finally { button.disabled = false; }
  };
  const lobby = root.querySelector("[data-country-lobby]");
  const choices = [...root.querySelectorAll("[data-animal-choice]")];
  for (const choice of choices) choice.onclick=async()=>{
    choices.forEach(button=>{button.disabled=true;});
    try { await actions.countryGuessAction("hint-choice",choice.dataset.animalChoice,expected); }
    finally { choices.forEach(button=>{button.disabled=false;}); }
  };
  if (lobby) lobby.onclick = actions.returnToRoom;
  const skip = root.querySelector("[data-country-skip]");
  if (skip) skip.onclick = ()=>actions.countryGuessAction("skip",null,expected);
  root.querySelector("[data-country-leave]").onclick = actions.leaveRoom;

  const clock = root.querySelector("[data-country-timer]");
  if (!clock) return;
  let pending = false;
  let retryAt = 0;
  const tick = async ()=>{
    const now = solo ? Date.now() : serverNow();
    const remaining = Math.max(0,Math.ceil((game.phaseEndsAt-now)/1000));
    const text = guessing ? `${remaining} s` : game.round===game.flagCodes.length ? "Wyniki" : logo?"Następne logo":animal?"Następne zdjęcie":"Następna flaga";
    if (clock.textContent!==text) clock.textContent = text;
    clock.dataset.urgent = String(guessing && remaining<=5);
    if (remaining || pending || Date.now()<retryAt) return;
    pending = true;
    retryAt = Date.now()+1800;
    try { await actions.countryGuessAction("tick",null,expected); }
    finally { pending = false; }
  };
  timer = setInterval(tick,250);
  tick();
}

export function renderCountryGuessSolo(root,{exit,start,finish,mode=countryGuessMode}) {
  const animal = mode===animalGuessMode;
  const logo = mode===logoGuessMode;
  const player = "solo";
  const draw = ()=>{
    if (soloGame?.mode!==mode) {
      stopCountryGuessTimer();
      root.innerHTML = `<main class="page country-game" data-country-game><section class="country-panel">
        <p class="eyebrow">${logo?"GUESS THE LOGO":animal?"ZGADNIJ ZWIERZĘ":"GUESS THE COUNTRY"} · SOLO</p><h1>${logo?"Guess the Logo":animal?"Zgadnij zwierzę":"Zgadnij flagę"}</h1>
        <form class="country-setup" data-country-setup>${renderCountryGuessLobby({gameMode:mode},true)}
          <button type="submit" class="primary">Zagraj solo</button>
        </form></section><button type="button" class="ghost leave-game" data-country-leave>Wróć do Wiedzy</button></main>`;
      root.querySelector("[data-country-leave]").onclick = exit;
      const setup = root.querySelector("[data-country-setup]");
      const {flagLevel,includeTerritories} = setup.elements;
      if (includeTerritories) flagLevel.onchange = ()=>{
        includeTerritories.disabled = !allowsTerritoryFlags(flagLevel.value);
        if (includeTerritories.disabled) includeTerritories.checked = false;
      };
      setup.onsubmit = event=>{
        event.preventDefault();
        const settings=Object.fromEntries(new FormData(event.currentTarget));
        if (animal || logo) settings[logo?"logoRecent":"animalRecent"]=readPhotoHistory(mode);
        soloGame=createCountryGuessGame([player],settings,Date.now(),mode);
        soloGame.siteGameId=crypto.randomUUID();
        soloGame.startedAt=Date.now();
        start();
        draw();
      };
      return;
    }
    const game = soloGame;
    const room = {roomId:"solo-flags",hostUid:player,players:[player],game};
    renderCountryGuessGame(root,{room,accounts:{[player]:{nick:"Ty"}},currentUser:player,solo:true},{
      leaveRoom:exit,
      returnToRoom:()=>{closeCountryGuessSolo();draw();},
      countryGuessAction(kind,value,{round,phase}) {
        if (soloGame!==game || !root.isConnected || game.round!==round || game.phase!==phase) return false;
        const error = applyCountryGuessAction(game,player,kind,value,room.players,Date.now());
        if (kind==="guess" && (!error || error.startsWith("To "))) game.soloAttempts={...game.soloAttempts,[round]:true};
        if (error) {
          const feedback = root.querySelector("[data-country-feedback]");
          if (kind==="guess" && feedback) feedback.textContent = error;
          return false;
        }
        if ((animal || logo) && game.phase==="country-reveal") savePhotoHistory(game);
        if (game.finished) finish(game);
        draw();
        return true;
      },
    });
  };
  draw();
}
