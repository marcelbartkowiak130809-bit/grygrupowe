import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml, playerMiniHtml } from "./utils.js?v=20261210-9";
import { Audio } from "./audio.js?v=20261210-11";
import { alternativeSketchSuggestion, openSketch, reviewDrawing, sketchInkLimits, sketchSuggestion } from "./flashSketch.js?v=20261209-5";

const inkDrafts = new WeakMap();
const titles = {"sketch-cue":"Przygotuj hasło","sketch-draw":"Błyskawiczny szkic","sketch-guess":"Co to za rysunek?","sketch-verify":"Czy odpowiedź pasuje?","sketch-reveal":"Sprawdź swój szkic",result:"Ostatnia kartka"};
const paper = (ink, attrs = "") => `<svg class="flash-paper" viewBox="0 0 1000 650" ${attrs}><path class="flash-ink" d="${inkPath(ink)}"/></svg>`;
function inkPath(ink = []) {
  return ink.map(stroke => {
    const [x,y] = stroke;
    let path = `M${x} ${y}`;
    for (let i = 2; i < stroke.length; i += 2) path += ` L${stroke[i]} ${stroke[i+1]}`;
    return stroke.length === 2 ? path + " l.1 0" : path;
  }).join(" ");
}

function sketchInput(id, label, button) {
  return `<form id="${id}" class="flash-form"><label for="${id}-input">${label}</label><div><input id="${id}-input" maxlength="100" required autocomplete="off"><button class="primary">${button}</button></div></form>`;
}

function stageHtml(game, me, name, ink) {
  const director = me === game.director;
  const artist = me === game.artist;
  if (game.phase === "result") {
    return `<div class="flash-result"><span aria-hidden="true">🏆</span><h3>${game.winners?.length === 1 ? `Wygrywa ${name(game.winners[0])}` : game.winners?.length ? "Remis!" : "Mecz zakończony"}</h3></div>`;
  }
  if (game.phase === "sketch-cue") {
    if (!director) return `<div class="flash-result"><span aria-hidden="true">✏️</span><p>${name(game.director)} wybiera hasło do szkicu nr ${game.sheet + 1}.</p></div>`;
    const spoken = game.style === "externalVoice";
    return `${spoken ? "<p>Podyktuj hasło na głos. Prześlij je w polu, żeby wystartować i zapisać wzór do sprawdzenia.</p>" : ""}
      ${sketchInput("flash-cue","Krótkie hasło",spoken ? "Wypowiedziane, start" : "Daj hasło")}
      <div class="flash-cues" aria-label="Podpowiedzi">${[sketchSuggestion(game),alternativeSketchSuggestion(game)].map(word => `<button class="ghost" data-flash-cue="${escapeHtml(word)}">${escapeHtml(word)}</button>`).join("")}</div>`;
  }
  if (game.phase === "sketch-draw") {
    const cue = artist && game.currentSpoken ? "Narysuj to, co usłyszałeś" : game.currentWord;
    return `<div class="flash-draw-heading"><h3>${escapeHtml(cue)}</h3><span data-flash-countdown></span></div>
      ${artist ? `<div class="flash-draw-area">${paper(ink,'id="flash-live-paper" aria-label="Pole do szybkiego rysowania"')}<span data-flash-ready aria-hidden="true"></span></div>` : `<div class="flash-result"><span aria-hidden="true">🖍️</span><p>${name(game.artist)} szkicuje.</p></div>`}`;
  }
  const drawing = reviewDrawing(game);
  const showWord = director || game.phase === "sketch-reveal";
  return `<div class="flash-review">${paper(drawing.ink,'role="img" aria-label="Zapisany szkic"')}
    ${!drawing.ink?.length ? '<p class="flash-blank">Pusta kartka</p>' : ""}
    <div>${showWord ? `<p><small>Hasło</small> <strong>${escapeHtml(drawing.word)}</strong></p>` : ""}
    ${game.phase === "sketch-guess" && artist ? sketchInput("flash-guess","Co narysowałeś?","Sprawdź") : ""}
    ${game.phase === "sketch-guess" && director ? `<p>${name(game.artist)} odgaduje własny szkic.</p>` : ""}
    ${game.phase !== "sketch-guess" ? `<p><small>Odpowiedź</small> <strong>${escapeHtml(drawing.guess || "Brak odpowiedzi")}</strong></p>` : ""}
    ${game.phase === "sketch-verify" && director ? `<p>Uznaj odpowiedź, jeśli oznacza to samo.</p><div class="flash-verdict"><button data-flash-grade="yes">✓ Uznaj</button><button data-flash-grade="no">✕ Odrzuć</button></div>` : ""}
    ${game.phase === "sketch-verify" && artist ? "<p>Czekasz na ocenę odpowiedzi.</p>" : ""}
    ${game.phase === "sketch-reveal" ? `<strong class="flash-reveal is-${drawing.verdict}">${drawing.verdict === "yes" ? "✓ Trafienie · +1 pkt" : "✕ Brak punktu"}</strong>` : ""}
    </div></div>`;
}

export function renderFlashSketch(root, {room, accounts, currentUser:me}, actions, now) {
  const game = room.game, key = JSON.stringify([room.roomId, game.siteGameId, me]);
  const draftKey = `${key}:${game.round}:${game.sheet}`;
  const artistDrawing = game.artist === me && game.phase === "sketch-draw";
  let draft = inkDrafts.get(root);
  if (draft?.key !== draftKey) {
    draft = {key:draftKey,ink:[],pointer:null,pending:false,nextAttempt:0,startSound:false};
    inkDrafts.set(root,draft);
  }
  const profile = uid => accounts[uid] ?? room.playerProfiles?.[uid];
  const name = uid => escapeHtml(profile(uid)?.nick || "Gracz");
  const heading = ["sketch-guess","sketch-verify","sketch-reveal"].includes(game.phase)
    ? `Odgadywanie ${game.reviewIndex + 1} / ${game.count}` : `Kartka ${game.sheet + 1} / ${game.count}`;
  patchRoomView(root,key,`<main class="page board-game-page enter flash-page"><header class="flash-title">
    <div><p class="eyebrow">✏️ Szkice na czas · Seria ${game.round}/2</p><h2>${titles[game.phase]}</h2>${!game.finished ? `<small>${heading}</small>` : ""}</div>
    ${!game.finished ? '<time class="flash-timer" data-board-timer></time>' : ""}</header>
    <div class="flash-scores">${game.players.map(uid => `<div>${playerMiniHtml(profile(uid),"flash-player")}<span>${game.finished ? "" : uid === game.artist ? "Rysuje" : "Podaje hasła"}</span><b>${game.scores[uid] ?? 0} pkt</b></div>`).join("")}</div>
    <section class="flash-stage" id="flash-stage-${game.round}-${game.sheet}-${game.phase}-${game.reviewIndex}">${stageHtml(game, me, name, draft.ink)}</section>
    <footer>${game.finished ? `<button class="primary" id="board-restart" ${room.hostUid === me ? "" : "disabled"}>Zagraj ponownie</button><button class="ghost" id="board-lobby">Wróć do lobby</button>` : ""}<button class="ghost" id="leave-room">Wyjdź z pokoju</button></footer>
    </main>`);
  const main = root.querySelector(".flash-page");
  const query = selector => main.querySelector(selector);
  const send = (action,payload = "") => actions.boardAction(action,payload,{
    phase:game.phase, phaseEndsAt:game.phaseEndsAt, paperMove:game.moveCount, paperGame:game.siteGameId,
  });
  main.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.flashCue) {
      const input = query("#flash-cue-input");
      input.value = button.dataset.flashCue;
      input.focus();
    } else if (button.dataset.flashGrade) void send("sketch-grade",button.dataset.flashGrade === "yes");
    else if (button.id === "board-restart") void actions.boardRestart();
    else if (button.id === "board-lobby") void actions.returnToRoom();
    else if (button.id === "leave-room") void actions.leaveRoom();
  };
  main.onsubmit = event => {
    if (!["flash-cue","flash-guess"].includes(event.target.id)) return;
    event.preventDefault();
    const action = event.target.id === "flash-cue" ? "sketch-word" : "sketch-guess";
    void send(action,event.target.querySelector("input").value);
  };
  const svg = query("#flash-live-paper");
  const startsAt = game.inkStartsAt;
  const stopsAt = openSketch(game);
  if (svg) {
    const addPoint = event => {
      const rect = svg.getBoundingClientRect();
      const limit = (n,max) => Math.round(Math.min(max,Math.max(0,n)));
      const x = limit((event.clientX - rect.left) / rect.width * 1000,1000);
      const y = limit((event.clientY - rect.top) / rect.height * 650,650);
      const stroke = draft.ink.at(-1);
      if (stroke.length >= sketchInkLimits.points * 2 || stroke.at(-2) === x && stroke.at(-1) === y) return;
      stroke.push(x,y);
      svg.querySelector(".flash-ink").setAttribute("d",inkPath(draft.ink));
    };
    svg.onpointerdown = event => {
      const time = now();
      if (time < startsAt || time >= stopsAt || draft.pointer !== null || event.button !== 0 || draft.ink.length >= sketchInkLimits.strokes) return;
      event.preventDefault();
      svg.setPointerCapture(event.pointerId);
      draft.pointer = event.pointerId;
      draft.ink.push([]);
      addPoint(event);
    };
    svg.onpointermove = event => {
      if (draft.pointer !== event.pointerId || now() >= stopsAt) return;
      const samples = event.getCoalescedEvents?.();
      for (const sample of samples?.length ? samples : [event]) addPoint(sample);
    };
    svg.onlostpointercapture = () => { draft.pointer = null; };
  }
  return () => {
    const timer = query("[data-board-timer]");
    if (!timer?.isConnected) return true;
    const time = now(), drawing = game.phase === "sketch-draw";
    const deadline = drawing ? (time < startsAt ? startsAt : stopsAt) : game.phaseEndsAt;
    const left = Math.max(0,deadline - time);
    const label = `${Math.ceil(left / 1000)} s`;
    if (timer.textContent !== label) timer.textContent = label;
    if (drawing) {
      const state = time < startsAt ? "Gotowi?" : time < stopsAt ? "Rysuj!" : "Odkładamy ołówki";
      const hint = query("[data-flash-countdown]");
      if (hint.textContent !== state) hint.textContent = state;
      if (svg) svg.classList.toggle("is-drawing",time >= startsAt && time < stopsAt);
      const overlay = query("[data-flash-ready]");
      if (overlay) {
        const countdown = time < startsAt ? label : "";
        if (overlay.textContent !== countdown) overlay.textContent = countdown;
      }
      if (artistDrawing && time >= startsAt && time < stopsAt && !draft.startSound) {
        draft.startSound = true;
        Audio.play("ready");
      }
      if (artistDrawing && time >= stopsAt && time < game.phaseEndsAt && !draft.pending && time >= draft.nextAttempt) {
        draft.pending = true;
        const ink = draft.ink.map(stroke => [...stroke]);
        void send("sketch-save",ink).then(ok => { if (!ok) { draft.pending = false; draft.nextAttempt = now() + 450; } });
      }
    }
    if (time < game.phaseEndsAt) return false;
    void send("timeout");
    return true;
  };
}
