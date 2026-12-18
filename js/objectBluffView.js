import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { bluffObject, bluffQuestionLimit } from "./objectBluff.js?v=20261209-4";
import { escapeHtml, playerMiniHtml } from "./utils.js?v=20261217-10";
import { voiceControlsHtml, updateIdentityVoiceControls } from "./identity.js?v=20261217-10";

const selections = new WeakMap();
const prompts = ["Jakie to ma kolory?", "Do czego to służy?", "Co jest w środku?", "Z czego to zrobiono?", "Co w tym najbardziej dziwi?"];
const phaseTitle = {"object-choice":"Co chowasz w pudełku?",interrogation:"Czas na pytania","bluff-verdict":"Prawda czy blef?","object-reveal":"Otwieramy pudełko",result:"Koniec przesłuchania"};
const objectStamp = id => {
  const item = bluffObject(id);
  return item ? `<span aria-hidden="true">${item.icon}</span><b>${escapeHtml(item.name)}</b>` : "";
};
const boxHtml = `<svg class="bluff-box bluff-box-art" viewBox="0 0 128 92" aria-hidden="true">
  <ellipse cx="64" cy="82" rx="43" ry="6" fill="#121522" opacity=".26"/>
  <path d="M75 5l2 11 11 3-11 3-4 10-2-10-10-4 11-2zM42 14l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" class="bluff-box-sparks" fill="#ffda92"/>
  <path d="M22 48h83l-9 29H30z" fill="#a96b4a" stroke="#efbc7e" stroke-width="2"/>
  <path d="M28 52h71l-4 15H35z" fill="#dd9c65"/>
  <path d="M53 51h23v26H53z" fill="#f3bd82" opacity=".72"/>
  <g class="bluff-box-lid"><path d="M21 45q0-5 5-5h74q6 0 6 5v8H21z" fill="#efae76" stroke="#ffda99" stroke-width="2"/><path d="M53 41h23v11H53z" fill="#ffdfa1"/></g>
</svg>`;

function chooseHtml(offer, pick) {
  return `<div class="bluff-tiles">${offer.map(id => `<button type="button" class="bluff-tile" data-bluff-object="${id}" aria-pressed="${pick.actual === id}">${objectStamp(id)}</button>`).join("")}</div>`;
}

function interviewHtml(game, detective) {
  const exchange = game.exchange ?? [];
  const allQuestionsUsed = exchange.length >= bluffQuestionLimit * 2;
  const typing = game.phase === "interrogation" && !allQuestionsUsed && detective === (exchange.length % 2 === 0);
  if (game.conversation !== "text") return game.phase === "interrogation" ? `<p class="bluff-voice-tip">${game.conversation === "externalVoice" ? "Zadawajcie pytania na Discordzie albo na innym komunikatorze." : "Dołączcie do rozmowy i przepytajcie się na głos."}</p>` : "";
  return `<ol aria-label="Pytania i odpowiedzi" class="bluff-dialogue">${exchange.map((line, i) => `<li><small>${i % 2 ? "Odpowiedź" : `Pytanie ${i / 2 + 1}`}</small><p>${escapeHtml(line)}</p></li>`).join("")}</ol>
    ${typing ? `<form id="bluff-message" data-bluff-line="${detective ? "bluff-ask" : "bluff-answer"}">
      <label for="bluff-message-input">${detective ? `Pytanie ${exchange.length / 2 + 1} z ${bluffQuestionLimit}` : "Twoja odpowiedź"}</label>
      <div><input id="bluff-message-input" required maxlength="240" autocomplete="off"><button class="primary">Wyślij</button></div>
      ${detective ? `<div class="bluff-prompts">${prompts.filter(prompt => !exchange.includes(prompt)).slice(0, 3).map(prompt => `<button type="button" class="ghost" data-bluff-prompt="${escapeHtml(prompt)}">${escapeHtml(prompt)}</button>`).join("")}</div>` : ""}
    </form>` : game.phase === "interrogation" ? `<p class="bluff-voice-tip">${allQuestionsUsed ? "Wykorzystano wszystkie pytania. Czas na werdykt detektywa." : detective ? "Czekasz na odpowiedź." : "Detektyw układa pytanie."}</p>` : ""}`;
}

function stageHtml(game, me, pick, names) {
  if (game.phase === "object-choice") {
    if (game.narrator !== me) return `<div class="bluff-wait">${boxHtml}<p>${names(game.narrator)} wybiera sekretny przedmiot.</p></div>`;
    return `<p>Wybierz jeden z 20 przedmiotów. Potem zdecyduj, co o nim powiesz.</p>
      ${chooseHtml(game.offer, pick)}<div class="bluff-choose-actions">
        <button class="primary" data-bluff-lock="truth" ${pick.actual < 0 ? "disabled" : ""}>Opowiedz prawdę</button>
        <label><span>Udaj, że w pudełku jest…</span><select id="bluff-alibi" ${pick.actual < 0 ? "disabled" : ""}><option value="">Wybierz inny przedmiot</option>${game.offer.filter(id => id !== pick.actual).map(id => `<option value="${id}" ${pick.claim === id ? "selected" : ""}>${escapeHtml(bluffObject(id).name)}</option>`).join("")}</select></label>
        <button data-bluff-lock="lie" ${pick.claim < 0 ? "disabled" : ""}>Zatwierdź blef</button>
      </div>`;
  }
  if (game.phase === "object-reveal") {
    const outcome = game.missed === "choice" ? "Minął czas na wybór przedmiotu." : game.missed ? "Detektyw nie wydał werdyktu." : game.actual === game.claim ? "To była prawda!" : "To był blef!";
    return `<div class="bluff-reveal">${boxHtml}<h3>${outcome}</h3>
      ${game.actual >= 0 ? `<div class="bluff-comparison"><article><small>W pudełku</small>${objectStamp(game.actual)}</article><article><small>W opowieści</small>${objectStamp(game.claim)}</article></div>` : ""}
      ${game.verdict ? `<p>Werdykt detektywa <strong>${game.verdict === "truth" ? "Prawda" : "Blef"}</strong></p>` : ""}
      <p>${game.roundScorer ? `+1 pkt dla ${names(game.roundScorer)}` : "Ta runda bez punktu."}</p></div>`;
  }
  if (game.phase === "result") return `<div class="bluff-reveal"><div aria-hidden="true" class="bluff-box">🏆</div><h3>${game.winners?.length === 1 ? `Wygrywa ${names(game.winners[0])}` : game.winners?.length ? "Remis!" : "Gra zakończona"}</h3></div>`;
  const detective = game.detective === me;
  return `<div class="bluff-comparison"><article><small>${detective ? "Opowiadający twierdzi, że w środku jest…" : "Twój opis dla detektywa"}</small>${objectStamp(game.claim)}</article>
    ${detective ? "" : `<article><small>Twój sekretny przedmiot</small>${objectStamp(game.actual)}</article>`}</div>
    ${interviewHtml(game, detective)}${detective ? `<div class="bluff-verdict"><button data-bluff-verdict="truth">✓ Prawda</button><button data-bluff-verdict="lie">✕ Blef</button></div>` : ""}`;
}

export function renderObjectBluff(root, {room, accounts, currentUser:me}, actions, now) {
  const game = room.game, roomKey = JSON.stringify([room.roomId, game.siteGameId, me]);
  const roundKey = `${roomKey}:${game.round}`;
  let pick = selections.get(root);
  if (pick?.key !== roundKey) {
    pick = {key:roundKey, actual:-1, claim:-1};
    selections.set(root, pick);
  }
  const names = uid => escapeHtml(accounts[uid]?.nick || room.playerProfiles?.[uid]?.nick || "Gracz");
  const noteKey = `bluff-notes:${roundKey}`;
  const showNotes = game.detective === me && !game.finished;
  let notes = "";
  try { if (showNotes) notes = localStorage.getItem(noteKey) || ""; } catch {}
  const voice = game.conversation === "browserVoice" && !game.finished;
  const paint = () => patchRoomView(root, roomKey, `<main class="page board-game-page bluff-page enter"><header class="bluff-header">
    <div><p class="eyebrow">📦 Pudełko blefu · Runda ${game.round}/${game.rounds}</p><h2>${phaseTitle[game.phase]}</h2></div>
    ${!game.finished ? '<time class="bluff-timer" data-board-timer></time>' : ""}
    </header><div class="bluff-score">${game.players.map(uid => `<div>${playerMiniHtml(accounts[uid] ?? room.playerProfiles?.[uid], "bluff-player")}<span>${game.finished ? "" : uid === game.narrator ? "Opowiada" : "Detektyw"}</span><strong>${game.scores[uid] ?? 0} pkt</strong></div>`).join("")}</div>
    <div class="bluff-layout ${showNotes ? "has-notes" : ""}"><section class="bluff-stage" id="bluff-stage-${game.round}-${game.phase}">
    ${stageHtml(game, me, pick, names)}</section>${showNotes ? `<aside class="bluff-notes"><label for="bluff-notes-input">📝 Prywatne notatki</label><textarea id="bluff-notes-input" maxlength="1600" placeholder="Zapisz szczegóły i sprzeczności…">${escapeHtml(notes)}</textarea></aside>` : ""}</div>
    ${voice ? voiceControlsHtml() : ""}
    <footer>${game.finished ? `<button class="primary" id="board-restart" ${room.hostUid === me ? "" : "disabled"}>Zagraj ponownie</button><button class="ghost" id="board-lobby">Wróć do lobby</button>` : ""}<button class="ghost" id="leave-room">Wyjdź z pokoju</button></footer>
    </main>`);
  const send = (action, data = "") => actions.boardAction(action, data,
    {phase:game.phase, phaseEndsAt:game.phaseEndsAt, paperMove:game.moveCount, paperGame:game.siteGameId});
  const tick = () => {
    const timer = root.querySelector("[data-board-timer]");
    if (!timer) return true;
    const secs = Math.max(0, Math.ceil((game.phaseEndsAt - now()) / 1000));
    const label = `${secs} s`;
    if (timer.textContent !== label) timer.textContent = label;
    timer.classList.toggle("is-low", secs <= 5);
    if (!secs) void send("timeout");
    return !secs;
  };
  paint();
  const main = root.querySelector(".bluff-page");
  const query = selector => main.querySelector(selector);
  if (voice) updateIdentityVoiceControls(root, actions.identityVoiceState());
  main.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    const {bluffObject:id, bluffLock:lock, bluffVerdict:verdict, bluffPrompt:prompt} = button.dataset;
    if (id !== undefined) {
      pick.actual = Number(id);
      if (pick.claim === pick.actual) pick.claim = -1;
      paint();
    } else if (lock) void send("bluff-lock", {actual:pick.actual, claim:lock === "truth" ? pick.actual : pick.claim});
    else if (verdict) void send("bluff-judge", verdict);
    else if (prompt) {
      const input = query("#bluff-message-input");
      input.value = prompt;
      input.focus();
    } else if (button.id === "identity-enable-voice") void actions.identityEnableVoice();
    else if (button.id === "identity-toggle-mic") actions.identityToggleMic();
    else if (button.id === "board-restart") void actions.boardRestart();
    else if (button.id === "board-lobby") void actions.returnToRoom();
    else if (button.id === "leave-room") void actions.leaveRoom();
  };
  main.onchange = event => {
    if (event.target.id !== "bluff-alibi") return;
    pick.claim = event.target.value === "" ? -1 : Number(event.target.value);
    paint();
  };
  main.oninput = event => {
    if (event.target.id !== "bluff-notes-input") return;
    notes = event.target.value;
    try { localStorage.setItem(noteKey, notes); } catch {}
  };
  main.onsubmit = async event => {
    if (event.target.id !== "bluff-message") return;
    event.preventDefault();
    const input = query("#bluff-message-input");
    const value = input.value;
    if (await send(event.target.dataset.bluffLine, value) && input.value === value) input.value = "";
  };
  return tick;
}
