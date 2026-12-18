import { Audio } from "./audio.js?v=20261213-3";
import { serverNow } from "./firebase.js?v=20261217-10";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml, resultPlayerMiniHtml } from "./utils.js?v=20261217-10";
import {
  applyMusicReflexAction, createMusicReflexGame, musicReflexMaxPoints, musicReflexMode, musicReflexRegions, musicReflexRevealMs,
  musicReflexRounds, musicReflexSettings, musicReflexTimes, reflexRound, reflexTrack, rememberMusicReflexRounds,
} from "./musicReflex.js?v=20261217-10";

export { applyMusicReflexAction, createMusicReflexGame, rememberMusicReflexRounds };

const soloPlayer="solo";
const wave=[16,27,42,29,53,70,44,77,59,86,47,63,38,53,29,19];
const waveform=()=>`<span class="reflex-wave" aria-hidden="true">${wave.map((height,i)=>`<i style="--height:${height}%;--index:${i}"></i>`).join("")}</span>`;
const number=new Intl.NumberFormat("pl-PL");
const elapsedFormat=new Intl.NumberFormat("pl-PL",{minimumFractionDigits:1,maximumFractionDigits:1});
const pts=value=>`${number.format(value||0)} pkt`;
let audioBinding;
let soloGame;
const soloHistoryKey = "grygrupowe-reflex-recent";

function readSoloHistory() {
  try { return JSON.parse(localStorage.getItem(soloHistoryKey)); } catch { return []; }
}

export function stopMusicReflexView() {
  if (!audioBinding) return;
  clearInterval(audioBinding.timer);
  Audio.stopTrackAudio(audioBinding.audio);
  audioBinding=null;
}

function settingsFields(raw,disabled=false) {
  const settings=musicReflexSettings(raw);
  const select=(key,label,options)=>`<label class="setting-row"><span>${label}</span><select name="${key}" data-reflex-setting="${key}" ${disabled?"disabled":""}>${options.map(([value,title])=>`<option value="${value}" ${settings[key]===value?"selected":""}>${title}</option>`).join("")}</select></label>`;
  return `<div class="reflex-settings">${select("region","Pula utworów",musicReflexRegions)}${select("rounds","Liczba rund",musicReflexRounds.map(n=>[n,n]))}${select("choiceTime","Czas na odpowiedź",musicReflexTimes.map(n=>[n,`${n} s`]))}</div>`;
}

export function renderMusicReflexLobby(room,isHost) {
  return `${settingsFields(room.settings,!isHost)}<p class="tiny">Za trafienie od 100 do 1000 pkt. Im szybciej odpowiesz, tym więcej punktów.</p>`;
}

function answerCards(round,answer,revealed) {
  return `<div class="reflex-choices">${round.choices.map((id,i)=>{
    const track=reflexTrack(id), chosen=answer?.choice===id, correct=id===round.trackId;
    const appearance=revealed?(correct?" is-correct":chosen?" is-wrong":""):chosen?" is-chosen":"";
    return `<button type="button" class="reflex-choice${appearance}" data-reflex-choice="${escapeHtml(id)}" aria-pressed="${chosen}" disabled><span class="reflex-key">${"ABCD"[i]}</span><span class="reflex-choice-label"><strong>${escapeHtml(track?.title||"Niedostępny utwór")}</strong><small>${escapeHtml(track?.artist||"")}</small></span>${revealed&&correct?'<span class="reflex-mark" aria-label="Poprawna odpowiedź">✓</span>':revealed&&chosen?'<span class="reflex-mark" aria-label="Błędna odpowiedź">×</span>':""}</button>`;
  }).join("")}</div>`;
}

function resultText(answer) {
  if (!answer?.choice) return "Brak odpowiedzi";
  if (!answer.correct) return "Nietrafiony wybór";
  return `Trafiono w ${elapsedFormat.format(answer.elapsed/1000)} s`;
}

function standings(players,game,accounts,results) {
  return `<ol class="reflex-standings">${players.map(uid=>{
    const profile=accounts[uid]||{nick:"Gracz"};
    return `<li>${resultPlayerMiniHtml(profile,"static")} ${results?`<small>${resultText(results[uid])}</small>`:""} <strong>${results?`+${pts(results[uid]?.points)}`:pts(game.scores[uid])}</strong></li>`;
  }).join("")}</ol>`;
}

function setupAudio(binding,track,key,output,playButton,clockNow) {
  const audio=binding.audio;
  audio.src=track.previewUrl;
  Audio.bindTrackAudio(audio,key);
  playButton.onclick=()=>binding.tryPlay();
  audio.onplaying=()=>{
    if (clockNow()>=binding.phaseEndsAt || !binding.canListen) { audio.pause(); return; }
    binding.heard=true;
    output.textContent="Wybierz utwór";
    playButton.hidden=true;
    binding.panel.classList.add("is-playing");
    binding.update();
  };
  audio.onwaiting=()=>{ if (binding.heard) output.textContent="Wczytuję dalszy fragment…"; };
  audio.onpause=()=>binding.panel.classList.remove("is-playing");
  audio.onerror=()=>{
    if (!binding.canListen || clockNow()>=binding.phaseEndsAt) return;
    output.textContent="Nie udało się odtworzyć fragmentu.";
    playButton.textContent="Ponów odsłuch";
    playButton.hidden=false;
  };
  binding.tryPlay=()=>{
    const now=clockNow();
    if (!binding.canListen || now<binding.listenAt || now>=binding.phaseEndsAt || binding.pendingPlay || !audio.paused) return;
    binding.pendingPlay=true;
    if (audio.error) audio.load();
    audio.play().catch(()=>{
      if (!audio.isConnected || !binding.canListen || clockNow()>=binding.phaseEndsAt) return;
      output.textContent=audio.error?"Nie udało się odtworzyć fragmentu.":"Włącz dźwięk, aby usłyszeć fragment.";
      playButton.textContent=audio.error?"Ponów odsłuch":"Włącz dźwięk";
      playButton.hidden=false;
    }).finally(()=>{binding.pendingPlay=false;});
  };
}

export function renderMusicReflexGame(root,{room,accounts,currentUser,solo=false},actions) {
  const game=room.game;
  const clockNow = solo ? Date.now : serverNow;
  const round=reflexRound(game);
  const track=reflexTrack(round?.trackId);
  const listening=game.phase==="reflex-listen", revealed=game.phase==="reflex-reveal", finished=game.phase==="result";
  const players=game.players.filter(uid=>room.players.includes(uid));
  const ordered=[...players].sort((a,b)=>(game.scores[b]||0)-(game.scores[a]||0));
  const answer=game.answers?.[currentUser];
  const lastResult=game.history?.at(-1)?.results || {};
  const key=`${room.roomId}:${game.siteGameId}:${game.round}:${game.phase}`;
  const controls=`<footer><button class="ghost" data-reflex-exit>${solo?"Wróć do Muzyki":"Wyjdź z pokoju"}</button>${finished&&(solo||room.hostUid===currentUser)?`<button class="primary" data-reflex-restart>${solo?"Zagraj jeszcze raz":"Wróć do pokoju"}</button>`:""}</footer>`;
  const body=finished?`<h2>${solo?`${number.format(game.scores[currentUser]||0)} / ${pts(game.totalRounds*musicReflexMaxPoints)}`:"Wyniki końcowe"}</h2>${solo?"":standings(ordered,game,accounts)}<details class="reflex-history"><summary>Utwory z rozgrywki</summary><ol>${(game.history||[]).map(({trackId,results})=>{const song=reflexTrack(trackId);return `<li><span><b>${escapeHtml(song?.title||"Utwór")}</b><small>${escapeHtml(song?.artist||"")}</small></span><strong>+${pts(results?.[currentUser]?.points)}</strong></li>`;}).join("")}</ol></details>`
    :`<div class="reflex-stage">${listening?`<div class="reflex-player">${waveform()}<audio preload="auto" data-reflex-audio></audio><strong data-reflex-status role="status">${answer?"Odpowiedź zapisana":"Za chwilę poleci muzyka"}</strong><button class="ghost" type="button" data-reflex-play hidden>Włącz dźwięk</button></div>`
      :`<div class="reflex-reveal"><div>${track?.coverUrl?`<img alt="" src="${escapeHtml(track.coverUrl)}">`:'<span aria-hidden="true">🎵</span>'}<span><b>${escapeHtml(track?.title||"Utwór")}</b><small>${escapeHtml(track?.artist||"")}</small></span></div><div><b>+${pts(lastResult[currentUser]?.points)}</b><small>${resultText(lastResult[currentUser])}</small></div></div>`}
      ${answerCards(round,answer,revealed)}
      ${listening?`<div class="reflex-toolbar">${Audio.trackVolumeControlHtml({compact:true})}${solo?`<button class="ghost" type="button" data-reflex-skip>Pomiń</button>`:`<small>Odpowiedzi · ${players.filter(uid=>game.answers?.[uid]).length}/${players.length}</small>`}</div>`:""}
      ${!solo&&revealed?standings(ordered,game,accounts,lastResult):""}</div>`;
  patchRoomView(root,key,`<main class="page reflex-page" data-reflex-game><section class="panel reflex-panel">
    <header class="reflex-heading"><div><p class="eyebrow">${solo?"TRYB SOLO":"QUIZ MUZYCZNY"}${finished?"":` · RUNDA ${game.round}/${game.totalRounds}`}</p><h1>Muzyczny refleks</h1></div>
    ${finished?`<span aria-hidden="true" class="reflex-trophy">🏆</span>`:`<div class="reflex-clock"><span>${revealed?"Dalej za":"Czas"}</span><b data-reflex-clock></b></div>`}</header>
    ${finished?"":`<div class="reflex-progress" aria-hidden="true"><i></i></div>`}${body}${controls}
  </section></main>`);
  const panel=root.querySelector("[data-reflex-game]");
  panel.querySelector("[data-reflex-exit]").onclick=actions.exit;
  const restart=panel.querySelector("[data-reflex-restart]");
  if (restart) restart.onclick=actions.restart;
  if (audioBinding?.panel!==panel) stopMusicReflexView();
  if (finished) return;
  const expected={round:game.round, phase:game.phase, phaseEndsAt:game.phaseEndsAt, match:game.siteGameId};
  const audio=panel.querySelector("[data-reflex-audio]");
  const status=panel.querySelector("[data-reflex-status]");
  const play=panel.querySelector("[data-reflex-play]");
  const clock=panel.querySelector("[data-reflex-clock]");
  const progress=panel.querySelector(".reflex-progress i");
  const choices=[...panel.querySelectorAll("[data-reflex-choice]")];
  const skip=panel.querySelector("[data-reflex-skip]");
  const old=audioBinding;
  const binding=audioBinding??={panel,audio,listenAt:game.listenAt,phaseEndsAt:game.phaseEndsAt,heard:false,pending:false,nextAttempt:0};
  binding.canListen=listening&&!answer&&players.includes(currentUser);
  clearInterval(binding.timer);
  const submit=async(action,choice)=>{
    if (binding.pending) return;
    binding.pending=true;
    binding.update();
    try { await actions.reflexAction(action,choice,expected); }
    finally { binding.pending=false; binding.update(); }
  };
  for (const button of choices) button.onclick=()=>void submit("answer",button.dataset.reflexChoice);
  if (skip) skip.onclick=()=>void submit("skip");
  if (audio && answer && audio.hasAttribute("src")) Audio.stopTrackAudio(audio);
  if (audio && answer) status.textContent="Odpowiedź zapisana";
  Audio.bindTrackVolumeControls(panel);
  binding.update=()=>{
    if (!panel.isConnected) { if (audioBinding===binding) stopMusicReflexView(); return; }
    const now=clockNow(), remaining=Math.max(0,game.phaseEndsAt-now);
    const countdown=listening && now<game.listenAt;
    const timeLabel=`${Math.ceil((countdown?game.listenAt-now:remaining)/1000)} s`;
    if (clock.textContent!==timeLabel) clock.textContent=timeLabel;
    const duration=revealed?musicReflexRevealMs:game.choiceTime*1000;
    progress.style.transform=`scaleX(${Math.min(1,remaining/duration)})`;
    if (countdown && !answer && status.textContent!==`Start za ${timeLabel}`) status.textContent=`Start za ${timeLabel}`;
    if (audio && track && remaining>0 && !countdown && !answer && !binding.autoTried) {
      binding.autoTried=true;
      status.textContent="Ładuję fragment…";
      binding.tryPlay();
    }
    if (audio && !track && !answer) status.textContent="Ten fragment jest niedostępny.";
    for (const button of choices) button.disabled=!binding.canListen||countdown||!remaining||!binding.heard||binding.pending;
    if (skip) skip.disabled=binding.pending||Boolean(answer);
    if (listening&&!remaining && audio && !audio.paused) audio.pause();
    const allAnswered=listening && players.length && players.every(uid=>game.answers?.[uid]);
    if ((solo||room.hostUid===currentUser) && (!remaining||allAnswered) && !binding.pending && now>=binding.nextAttempt) {
      binding.nextAttempt=now+1200;
      void submit("advance");
    }
  };
  if (!old && audio && track && !answer) setupAudio(binding,track,key,status,play,clockNow);
  binding.timer=setInterval(binding.update,100);
  binding.update();
}

export function renderMusicReflexSolo(root,actions) {
  function draw() {
    if (!soloGame) {
      stopMusicReflexView();
      root.innerHTML=`<main class="page reflex-page"><section class="panel reflex-panel reflex-setup"><p class="eyebrow">TRYB SOLO</p>
        <h1>Muzyczny refleks</h1>${waveform()}<p>Posłuchaj fragmentu i wybierz jedną z czterech odpowiedzi. Szybsze trafienia dają więcej punktów.</p>
        <form data-reflex-setup>${settingsFields({})}<button class="primary" type="submit">Zagraj solo</button></form>
        <footer><button class="ghost" type="button" data-reflex-back>Wróć do Muzyki</button></footer></section></main>`;
      root.querySelector("[data-reflex-back]").onclick=actions.exit;
      root.querySelector("[data-reflex-setup]").onsubmit=event=>{
        event.preventDefault();
        const settings = Object.fromEntries(new FormData(event.currentTarget));
        soloGame=createMusicReflexGame([soloPlayer],{...settings,reflexRecent:readSoloHistory()},Date.now());
        soloGame.siteGameId=crypto.randomUUID();
        soloGame.startedAt=Date.now();
        actions.start?.();
        draw();
      };
      return;
    }
    const room={roomId:musicReflexMode,players:[soloPlayer],hostUid:soloPlayer,game:soloGame};
    renderMusicReflexGame(root,{room,accounts:{[soloPlayer]:{nick:"Ty"}},currentUser:soloPlayer,solo:true},{
      ...actions,
      restart:()=>{soloGame=null;draw();},
      reflexAction(action,choice,expected) {
        const game=soloGame;
        if (!game || !root.isConnected || game.siteGameId!==expected.match || game.round!==expected.round || game.phase!==expected.phase) return false;
        if (applyMusicReflexAction(game,soloPlayer,action,choice,room.players,Date.now())) return false;
        if (game.phase==="reflex-reveal") {
          try { localStorage.setItem(soloHistoryKey,JSON.stringify(rememberMusicReflexRounds(game,readSoloHistory()))); } catch {}
        }
        if (game.finished) actions.finish?.(game);
        draw();
        return true;
      },
    });
  }
  draw();
}

export function closeMusicReflexSolo() {
  soloGame=null;
}
