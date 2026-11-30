import { Audio } from "./audio.js?v=20261123-7";
import { activeCityCategories, cityAnswerMatches, cityCategories, cityClock, cityCountrySettings, cityLetters, cityRoundOptions, citySubmitGraceMs, cityTimeOptions } from "./cityCountry.js?v=20261130-7";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml } from "./utils.js?v=20261121-8";
import { botDifficulty, botIds, isBotId } from "./bots.js?v=20261121-8";
import { cityBotWriting } from "./cityCountryBot.js?v=20261130-7";

export function renderCityCountrySettings(room, host) {
  const settings = cityCountrySettings(room.settings);
  const { cityRounds,citySeconds,cityLetterPool,cityCategoryIds,cityStop } = settings;
  const select = (label,key,values,current,suffix) => `<label>${label}<select data-city-setting="${key}" ${host?"":"disabled"}>${values.map(value=>
    `<option value="${value}" ${value===current?"selected":""} ${key==="cityRounds"&&value>cityLetterPool.length?"disabled":""}>${value}${suffix}</option>`).join("")}</select></label>`;
  return `<div class="city-settings">
    <fieldset><legend>Kategorie</legend><div class="city-setting-categories">${cityCategories.map(([id,name,symbol])=>{
      const selected=cityCategoryIds.includes(id);
      return `<label class="check"><input type="checkbox" data-city-category="${id}" ${selected?"checked":""} ${!host||(selected&&cityCategoryIds.length<=3)?"disabled":""}><span>${symbol} ${name}</span></label>`;
    }).join("")}</div></fieldset>
    <fieldset><legend>Litery do losowania</legend><div class="city-setting-letters">${cityLetters.map(letter=>{
      const selected=cityLetterPool.includes(letter);
      return `<button type="button" class="ghost" data-city-letter="${letter}" aria-pressed="${selected}" ${!host||(selected&&cityLetterPool.length<=cityRounds)?"disabled":""}>${letter}</button>`;
    }).join("")}</div></fieldset>
    <div class="city-setting-speed">${select("Liczba rund","cityRounds",cityRoundOptions,cityRounds,"")}${select("Czas na rundę","citySeconds",cityTimeOptions,citySeconds," s")}</div>
    <label class="check city-stop-setting"><input type="checkbox" data-city-setting="cityStop" ${cityStop?"checked":""} ${host?"":"disabled"}><span><b>Przycisk STOP</b><small>Po oddaniu pierwszego kompletu licznik odlicza pozostały czas dwa razy szybciej.</small></span></label>
  </div>`;
}

const views = new WeakMap();
const secs = ms => Math.max(0,Math.ceil(ms/1000));
const stageName = {
  "city-draw":"Losowanie litery", "city-write":"Wpisz odpowiedzi", "city-review":"Sprawdźcie odpowiedzi",
  "city-summary":"Punkty za rundę", result:"Wyniki",
};

function answersForm(game, uid, categories) {
  const sent = Boolean(game.answers?.[uid]);
  const fields = categories.map(([id,name,symbol],index)=>`<label for="city-answer-${id}"><span>${symbol} ${name}</span><input id="city-answer-${id}" name="${id}" maxlength="60" autocomplete="off" enterkeyhint="${index===categories.length-1?"done":"next"}" ${sent?"readonly":""}></label>`);
  return `<form class="city-answer-form" data-city-answers><div class="city-answer-grid">${fields.join("")}</div>
    <button class="primary" type="submit" ${sent?"disabled":""} data-city-submit>${sent?"Odpowiedzi zapisane":"Oddaj odpowiedzi"}</button></form>`;
}

function answerTable(game, players, uid, categories, nick) {
  const review = game.phase === "city-review";
  const reviewed = Boolean(game.reviews?.[uid]);
  const letter = game.letters[game.round - 1];
  return `<form data-city-review>
    ${review ? '<p class="city-note">Zaznacz odpowiedzi, które nie pasują do kategorii. O odrzuceniu decyduje większość pozostałych graczy. Boty wstrzymują się od głosu.</p>' : '<p class="city-note">10 pkt za unikalną odpowiedź · 5 pkt za powtórkę · 0 pkt za brak lub odrzucenie</p>'}
    <div class="city-results-grid">${players.map(player=>`<article>
      <h3>${nick(player)} ${!review ? `<span>+${Object.values(game.points?.[player]||{}).reduce((sum,points)=>sum+points,0)} pkt</span>` : ""}</h3>
      <dl>${categories.map(([id,name])=>{
        const value=game.answers?.[player]?.[id];
        const valid=cityAnswerMatches(value,letter);
        const points=Number(game.points?.[player]?.[id])||0;
        const rejected=game.rejected?.[player]?.[id] || (review&&value&&!valid);
        return `<div><dt>${name}</dt><dd><span class="${rejected?"city-rejected":""}">${escapeHtml(value||"—")}</span>
          ${review && valid && player!==uid ? `<label class="city-flag" title="Zgłoś odpowiedź"><input type="checkbox" data-city-flag="${id}" data-city-target="${escapeHtml(player)}" aria-label="Odrzuć: ${escapeHtml(value)}" ${reviewed?"disabled":""}><span aria-hidden="true">⚑</span></label>` : ""}
          ${!review ? `<strong class="${points?"city-earned":""}">${points}</strong>` : ""}</dd></div>`;
      }).join("")}</dl></article>`).join("")}</div>
    ${review ? `<button class="primary" type="submit" ${reviewed?"disabled":""}>${reviewed?"Sprawdzenie zapisane":"Zatwierdź sprawdzenie"}</button>` : ""}</form>`;
}

export function renderCityCountry(root, {room,accounts,currentUser}, actions) {
  const {game, players} = room;
  const categories = activeCityCategories(game);
  const nick = uid => escapeHtml(accounts[uid]?.nick || room.playerProfiles?.[uid]?.nick || "Gracz");
  const letter = game.letters[game.round - 1];
  const key = `${game.siteGameId}:${game.round}:${game.phase}`;
  const writing = game.phase === "city-write";
  const drawing = game.phase === "city-draw";
  const finished = game.finished;
  const sent = Boolean(game.answers?.[currentUser]);
  const accelerated = cityClock(game,actions.cityNow()).accelerated;
  const submittedCount = players.filter(uid=>game.answers?.[uid]).length;
  const body = drawing ? '<div class="city-draw-board" aria-label="Losowanie litery"><div class="city-draw-halo"></div><strong data-city-reel></strong></div>'
    : writing ? answersForm(game,currentUser,categories)
    : finished ? `<div class="city-finale"><span aria-hidden="true">🏆</span><h2>${game.winners?.length ? game.winners.map(nick).join(", ") + (game.winners.length===1?" wygrywa!":" remisują!") : "Koniec gry"}</h2>
      ${room.hostUid===currentUser?'<button type="button" class="primary" data-city-lobby>Wróć do pokoju</button>':'<p class="city-note">Host może wrócić do pokoju.</p>'}</div>`
    : answerTable(game,players,currentUser,categories,nick);
  patchRoomView(root,game.phase==="city-review"?JSON.stringify([key,players]):key,`<main class="page city-page">
    <header class="city-header"><div><p class="eyebrow">RUNDA ${game.round} / ${game.totalRounds}</p><h1>Państwa–miasta</h1></div><button type="button" class="ghost" data-city-exit>Wyjdź</button>
      <div class="city-roster">${[...players].sort((a,b)=>Number(game.scores[b])-Number(game.scores[a])).map(uid=>`<div class="${uid===currentUser?"is-you":""}"><b>${nick(uid)}</b><strong>${Number(game.scores[uid])||0} pkt</strong>${writing&&isBotId(uid)?`<small data-city-bot="${escapeHtml(uid)}"></small>`:""}</div>`).join("")}</div></header>
    <section class="city-stage${accelerated?" is-stop-rush":""}">
      <div class="city-stage-head">${!drawing&&!finished?`<span class="city-letter">${letter}</span>`:""}
        <div><h2>${stageName[game.phase]}</h2><p class="city-note">${writing ? (game.stoppedBy ? `STOP · ${nick(game.stoppedBy)} oddaje komplet · ${submittedCount}/${players.length}` : `Oddane odpowiedzi ${submittedCount}/${players.length}`) : game.phase==="city-summary"&&!finished ? "Za chwilę kolejny etap." : ""}</p></div>
        ${finished?"":`<div class="city-clock"><b data-city-clock>–</b>${accelerated?'<small aria-label="Dwa razy szybciej">×2</small>':""}<i aria-hidden="true" data-city-progress></i></div>`}</div>
      ${body}</section></main>`);
  root.querySelector("[data-city-exit]").onclick=()=>actions.leaveRoom("platform");
  const lobby=root.querySelector("[data-city-lobby]");
  if (lobby) lobby.onclick=actions.returnToRoom;

  const previous=views.get(root);
  const state=previous?.key===key ? previous : {key,pending:false};
  views.set(root,state);
  if (previous!==state) {
    clearInterval(previous?.timer);
    if (game.phase==="city-summary") Audio.play("reveal");
  }
  if (finished) return;

  const form=root.querySelector("[data-city-answers]");
  const draftKey=`city-draft:${game.siteGameId}:${game.round}:${currentUser}`;
  const values=()=>Object.fromEntries(new FormData(form));
  if (form) {
    if (previous!==state || sent) {
      let draft=game.answers?.[currentUser];
      if (!draft) {
        try { draft=JSON.parse(sessionStorage.getItem(draftKey)); } catch {}
      }
      for (const input of form.querySelectorAll("input")) input.value=draft?.[input.name]||"";
      if (sent) {
        try { sessionStorage.removeItem(draftKey); } catch {}
      }
    }
    form.oninput=()=>{
      try { sessionStorage.setItem(draftKey,JSON.stringify(values())); } catch {}
      updateForm();
    };
    form.onsubmit=event=>{event.preventDefault();if (actions.cityNow()<game.phaseEndsAt) void send("submit",values());};
    form.onkeydown=event=>{
      if (event.key!=="Enter" || !event.target.matches("input") || event.isComposing) return;
      const inputs=[...form.querySelectorAll("input")];
      const next=inputs[inputs.indexOf(event.target)+1];
      if (next) {event.preventDefault();next.focus();}
    };
  }
  const review=root.querySelector("[data-city-review]");
  if (game.phase==="city-review") review.onsubmit=event=>{
    event.preventDefault();
    const flags={};
    for (const input of review.querySelectorAll("[data-city-flag]:checked")) {
      (flags[input.dataset.cityTarget]??={})[input.dataset.cityFlag]=true;
    }
    void send("review",flags);
  };
  async function send(action,payload) {
    const now=actions.cityNow();
    if (state.pending || (action==="advance" && now<(state.retryAt||0))) return;
    state.pending=true;
    state.retryAt=now+450;
    try { await actions.cityCountryAction(key,action,payload); }
    finally {state.pending=false;}
  }
  function updateForm() {
    if (!form || sent) return;
    const data=values();
    const complete=game.cityStop && !game.stoppedBy && categories.every(([id])=>cityAnswerMatches(data[id],letter));
    const button=form.querySelector("[data-city-submit]");
    button.textContent=complete?"STOP · oddaj komplet":"Oddaj odpowiedzi";
    button.disabled=actions.cityNow()>=game.phaseEndsAt;
    for (const input of form.querySelectorAll("input")) input.readOnly=button.disabled;
  }
  const botSteps = writing ? new Map(botIds(room).filter(uid=>!game.answers?.[uid])
    .map(uid=>[uid,cityBotWriting(game,uid,botDifficulty(room,uid).id).steps])) : new Map();
  const botLabels = [...root.querySelectorAll("[data-city-bot]")];
  const stage=root.querySelector(".city-stage");
  const clockSpan=root.querySelector("[data-city-clock]");
  const progress=root.querySelector("[data-city-progress]");
  const progressDuration=Math.max(1,(accelerated?game.citySeconds*1000:game.phaseEndsAt-game.phaseStartedAt));
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const tick=()=>{
    if (!root.isConnected) return clearInterval(state.timer);
    const now=actions.cityNow();
    if (!clockSpan) return;
    const { remaining:left,shown,pressure } = cityClock(game,now);
    const label=`${secs(shown)} s`;
    if(clockSpan.textContent!==label) clockSpan.textContent=label;
    progress.style.transform=`scaleX(${Math.min(1,shown/progressDuration)})`;
    if(accelerated) stage.style.setProperty("--city-rush",reducedMotion.matches?".48":String(.42+.58*pressure));
    for (const node of botLabels) {
      const uid=node.dataset.cityBot;
      const label=game.answers?.[uid]?"Oddał odpowiedzi"
        : botSteps.get(uid)?.some(step=>now>=step.startTyping&&now<step.doneAt)?"Pisze…":"Myśli…";
      if (node.textContent!==label) node.textContent=label;
    }
    if (drawing) {
      const reel=root.querySelector("[data-city-reel]");
      const locked=left<=580 || reducedMotion.matches;
      const glyph=locked?letter:cityLetters[Math.floor(Math.max(0,now-game.phaseStartedAt)/120)%cityLetters.length];
      if (reel.textContent!==glyph) {
        reel.textContent=glyph;
        Audio.play(locked?"reveal":"boardFlip");
      }
      reel.classList.toggle("is-locked",locked);
    }
    if (writing && left===0 && form && !sent) {
      updateForm();
      if (now < game.phaseEndsAt+citySubmitGraceMs) return void send("submit",values());
    }
    if (!left && (!writing || now>=game.phaseEndsAt+citySubmitGraceMs)) void send("advance");
  };
  state.tick=tick;
  if (previous!==state) state.timer=setInterval(()=>state.tick(),120);
  updateForm();
  state.tick();
}
