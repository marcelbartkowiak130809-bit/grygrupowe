import { Audio } from "./audio.js?v=20261201-1";
import { activeCityCategories, availableCityCategories, cityAnswerIssue, cityClock, cityCountrySettings, cityCustomCategoryLimit, cityLetters, cityRoundOptions, cityStopMode, cityStopModes, cityStopUnlockAt, citySubmitGraceMs, cityTimeOptions } from "./cityCountry.js?v=20261210-3";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { avatarHtml, escapeHtml } from "./utils.js?v=20261208-13";
import { botDifficulty, botIds, isBotId } from "./bots.js?v=20261121-8";
import { cityBotWriting } from "./cityCountryBot.js?v=20261210-3";
import { cityAiAnswerHint, cityAnswerHint } from "./cityCountryHints.js?v=20261210-3";

export const cityStopOptions = [
  ["Wyłączony","Każdy może oddać odpowiedzi. STOP nie skraca rundy."],
  ["Czas ×2","Po naciśnięciu STOP pozostały czas płynie dwa razy szybciej."],
  ["3 sekundy","Po naciśnięciu STOP pozostali mają najwyżej 3 sekundy."],
  ["Od razu","STOP zamyka rundę i zapisuje to, co pozostali zdążyli wpisać."],
];

export function renderCityCountrySettings(room, host) {
  const settings = cityCountrySettings(room.settings);
  const { cityRounds,citySeconds,cityLetterPool,cityCategoryIds,cityStopMode,cityHints,cityAiEnabled,cityBudget,cityWordLength,cityCustomCategories } = settings;
  const select = (label,key,values,current,suffix) => `<label>${label}<select data-city-setting="${key}" ${host?"":"disabled"}>${values.map(value=>
    `<option value="${value}" ${value===current?"selected":""} ${key==="cityRounds"&&value>cityLetterPool.length?"disabled":""}>${value}${suffix}</option>`).join("")}</select></label>`;
  return `<div class="city-settings">
    <fieldset><legend>Kategorie <small class="city-category-count">${cityCategoryIds.length} wybranych</small></legend>
    ${host ? `<form class="city-category-create" data-city-category-create>
      <input name="category" aria-label="Nazwa własnej kategorii" placeholder="Własna kategoria, np. Co zabierzesz na biwak?" maxlength="48" autocomplete="off" required ${cityCustomCategories.length>=cityCustomCategoryLimit?"disabled":""}>
      <button type="submit" class="ghost" ${cityCustomCategories.length>=cityCustomCategoryLimit?"disabled":""}>＋ Dodaj</button>
    </form>` : ""}
    <div class="city-setting-categories">${availableCityCategories(settings).map(([id,name,symbol])=>{
      const selected=cityCategoryIds.includes(id);
      const removable=host && id.startsWith("custom-");
      return `<div class="city-category-option" id="city-option-${id}"><label class="check"><input type="checkbox" data-city-category="${id}" ${selected?"checked":""} ${!host||(selected&&cityCategoryIds.length<=3)?"disabled":""}><span>${symbol} ${escapeHtml(name)}</span></label>${removable ? `<button type="button" class="ghost" data-city-remove-category="${id}" aria-label="Usuń kategorię ${escapeHtml(name)}" ${selected&&cityCategoryIds.length<=3?"disabled":""}>×</button>` : ""}</div>`;
    }).join("")}</div>
    ${cityCategoryIds.includes("budget") || cityCategoryIds.includes("exactWord") ? `<div class="city-category-parameters">
      ${cityCategoryIds.includes("budget") ? `<label>Budżet w zł <input type="number" step="1" min="1" max="100000" value="${cityBudget}" data-city-setting="cityBudget" ${host?"":"disabled"}></label>` : ""}
      ${cityCategoryIds.includes("exactWord") ? `<label>Liczba liter w słowie <input type="number" step="1" min="2" max="20" value="${cityWordLength}" data-city-setting="cityWordLength" ${host?"":"disabled"}></label>` : ""}
    </div>` : ""}
    </fieldset>
    <fieldset><legend>Litery do losowania</legend><div class="city-setting-letters">${cityLetters.map(letter=>{
      const selected=cityLetterPool.includes(letter);
      return `<button type="button" class="ghost" data-city-letter="${letter}" aria-pressed="${selected}" ${!host||(selected&&cityLetterPool.length<=cityRounds)?"disabled":""}>${letter}</button>`;
    }).join("")}</div></fieldset>
    <div class="city-setting-speed">${select("Liczba rund","cityRounds",cityRoundOptions,cityRounds,"")}${select("Czas na rundę","citySeconds",cityTimeOptions,citySeconds," s")}</div>
    <fieldset class="city-stop-options"><legend><label for="city-stop-mode">Przycisk STOP</label></legend>
      <input id="city-stop-mode" type="range" min="0" max="3" step="1" value="${cityStopMode}" aria-valuetext="${cityStopOptions[cityStopMode][0]}" aria-describedby="city-stop-description" data-city-setting="cityStopMode" ${host?"":"disabled"}>
      <div class="city-stop-ticks">${cityStopOptions.map(([name],index)=>`<button type="button" class="ghost" data-city-stop-option="${index}" aria-pressed="${index===cityStopMode}" ${host?"":"disabled"}>${name}</button>`).join("")}</div>
      <small id="city-stop-description">${cityStopOptions[cityStopMode][1]}</small>
    </fieldset>
    <label class="check city-stop-setting"><input type="checkbox" data-city-setting="cityHints" ${cityHints?"checked":""} ${host?"":"disabled"}><span><b>Podpowiedzi przy sprawdzaniu</b><small>Pokazują krótkie opisy pod odpowiedziami. O wyniku decydują głosy graczy.</small></span></label>
    <label class="check city-stop-setting"><input type="checkbox" data-city-setting="cityAiEnabled" ${cityHints&&cityAiEnabled?"checked":""} ${host&&cityHints?"":"disabled"}><span><b>Sugestie AI</b><small>${cityHints?"Uzupełniają podpowiedzi do haseł, których nie ma w słowniku.":"Włącz podpowiedzi przy sprawdzaniu, żeby używać sugestii AI."}</small></span></label>
  </div>`;
}

const views = new WeakMap();
const secs = ms => Math.max(0,Math.ceil(ms/1000));
const stageName = {
  "city-draw":"Losowanie litery", "city-write":"Wpisz odpowiedzi", "city-review":"Sprawdźcie odpowiedzi",
  "city-summary":"Punkty za rundę", result:"Wyniki",
};
const hintLabel = {fits:"Pasuje", unsure:"Do oceny", mismatch:"Raczej nie"};
const voteLabels = {
  accepted: ["✓", "Bez zastrzeżeń"],
  rejected: ["×", "Głos za odrzuceniem"],
  pending: ["…", "Jeszcze sprawdza"],
  missing: ["–", "Brak głosu"],
};

function answersForm(game, uid, categories, letter) {
  const sent = Boolean(game.answers?.[uid]);
  const broken = cityStopMode(game)===cityStopModes.off;
  const fields = categories.map(([id,name,symbol],index)=>`<label for="city-answer-${id}"><span>${symbol} ${escapeHtml(name)}</span><input id="city-answer-${id}" name="${id}" placeholder="${letter}" aria-describedby="city-letter-guidance" maxlength="60" autocomplete="off" enterkeyhint="${index===categories.length-1?"done":"next"}" ${sent?"readonly":""}></label>`);
  return `<form class="city-answer-form" data-city-answers><span id="city-letter-guidance" hidden>Wpisz odpowiedź na literę ${letter}.</span><div class="city-answer-grid">${fields.join("")}</div>
    <div class="city-answer-actions">
      <button class="primary" type="submit" ${sent?"disabled":""} data-city-submit>${sent?"Odpowiedzi zapisane":"Oddaj odpowiedzi"}</button>
      <button class="city-stop-button${broken?" is-broken":""}" type="button" data-city-stop disabled aria-label="${broken?"STOP wyłączony":"STOP · skróć rundę"}" aria-describedby="city-stop-wait"><span>STOP</span>${broken?`<svg class="city-stop-cracks" viewBox="0 0 112 44" preserveAspectRatio="none" aria-hidden="true"><path d="M75 -2 69 9 74 13 61 19 67 25 57 32 59 38 53 46 M61 19 51 18 42 13 35 15 26 9 20 9 9 2 M67 25 79 24 83 28 93 26 101 32 114 33 M42 13 41 6 36 -2 M57 32 46 32 40 39 29 40 22 46 M83 28 86 37 94 44" /></svg>`:""}</button>
      <small id="city-stop-wait" class="city-note" role="status"></small>
    </div></form>`;
}

function roundAnswers(game, players, uid, categories, profile, draft) {
  const review = game.phase === "city-review";
  const aiEnabled = game.cityHints !== false && game.cityAiEnabled !== false;
  const saved = game.reviews?.[uid];
  const humanPlayers = players.filter(player => !isBotId(player));
  const letter = game.letters[game.round - 1];
  const identities = new Map(players.map(player=>{
    const playerProfile=profile(player);
    const avatar=isBotId(player)
      ? '<span class="city-review-bot" aria-hidden="true">🤖</span>'
      : avatarHtml(playerProfile,"city-review-avatar",{disableIdle:true});
    return [player,{name:escapeHtml(playerProfile.nick||"Gracz"),avatar}];
  }));
  const votesFor = (author, category) => {
    const votes = humanPlayers.filter(voter => voter !== author).map(voter => {
      const ballot = game.reviews?.[voter];
      const status = ballot ? (ballot[author]?.[category] === true ? "rejected" : "accepted")
        : review ? "pending" : "missing";
      const [symbol, label] = voteLabels[status];
      const name = voter === uid ? "Ty" : identities.get(voter).name;
      return `<span class="city-vote is-${status}" title="${label}"><b role="img" aria-label="${label}">${symbol}</b><span>${name}</span></span>`;
    });
    return votes.length ? `<div class="city-answer-votes" role="group" aria-label="Głosy graczy">${votes.join("")}</div>` : "";
  };
  const totals = !review ? `<ul class="city-round-totals" aria-label="Zdobyte punkty w rundzie">${players.map(player=>{
    const points=Object.values(game.points?.[player]||{}).reduce((sum,value)=>sum+value,0);
    return `<li><span>${identities.get(player).name}</span><strong>+${points} pkt</strong></li>`;
  }).join("")}</ul>` : "";
  const cards = categories.map(([id,name,symbol])=>`<article class="city-category-result">
    <h3><span aria-hidden="true">${symbol}</span> ${escapeHtml(name)} <small>na ${letter}</small></h3>
    <ul>${players.map(player=>{
        const value=game.answers?.[player]?.[id];
        const issue=cityAnswerIssue(value,letter,id,game);
        const valid=!issue;
        const points=Number(game.points?.[player]?.[id])||0;
        const rejected=Boolean(value && (!valid || game.rejected?.[player]?.[id]));
        const hint=game.cityHints===false ? null : cityAnswerHint(value,letter,id,game);
        const ai=aiEnabled && hint?.status==="unknown" && !hint.description ? cityAiAnswerHint(game.cityAiHints,id,value) : null;
        const {name:playerName,avatar}=identities.get(player);
        const suggestion=ai || (valid && hint?.description ? {
          status:hint.status==="known" ? "fits" : "unsure", description:hint.description,
        } : null);
        const note=value ? issue || (rejected?"Odrzucona głosami":"") : "";
        const scoreNote=points===5?"Powtórka":points===10?"Unikalna":"";
        const control=review && valid && player!==uid ? `<label class="city-flag"><input type="checkbox" data-city-flag="${id}" data-city-target="${escapeHtml(player)}" aria-label="Zgłoś odpowiedź ${escapeHtml(value)} gracza ${playerName}" ${(saved||draft)?.[player]?.[id]?"checked":""} ${saved?"disabled":""}><span>Odrzuć</span></label>` : "";
        return `<li class="city-category-answer">
          <div class="city-answer-avatar">${avatar}</div>
          <div class="city-answer-main">
            <div class="city-answer-header">
              <div class="city-answer-details">
                <small>${playerName}${player===uid?" · Ty":""}</small>
                ${value ? `<strong class="${rejected?"city-rejected":""}">${escapeHtml(value)}</strong>` : '<span class="city-answer-empty">Brak odpowiedzi</span>'}
              </div>
              ${review ? control : `<div class="city-answer-score"><strong class="city-answer-points${points===10?" is-unique":points===5?" is-repeat":""}">${points} pkt</strong>${scoreNote?`<small>${scoreNote}</small>`:""}</div>`}
            </div>
            ${suggestion ? `<div class="city-answer-hint is-${suggestion.status}"><b>${aiEnabled?"AI · ":""}${hintLabel[suggestion.status]}</b><span>${escapeHtml(suggestion.description)}</span></div>` : ""}
            ${note ? `<small class="city-answer-note">${note}</small>` : ""}
            ${valid ? votesFor(player,id) : ""}
          </div>
        </li>`;
      }).join("")}</ul></article>`).join("");
  return `<form class="city-round-results" data-city-review>
    ${review ? `<p class="city-review-guide">Zaznacz hasła, które nie pasują do kategorii. Głosy pojawiają się po potwierdzeniu. O odrzuceniu decyduje większość pozostałych graczy. Boty nie głosują.${aiEnabled?" Oceny AI to sugestie.":""}</p>` : totals}
    <div class="city-results-scroll" tabindex="0" role="region" aria-label="Odpowiedzi według kategorii"><div class="city-results-grid">${cards}</div></div>
    ${review ? `<div class="city-review-footer">
      <small aria-live="polite">${humanPlayers.filter(player=>game.reviews?.[player]).length}/${humanPlayers.length} graczy potwierdziło</small>
      <button class="primary" type="submit" ${saved?"disabled":""}>${saved?"Sprawdzenie zapisane":"Potwierdź sprawdzenie"}</button>
    </div>` : ""}</form>`;
}

export function renderCityCountry(root, {room,accounts,currentUser}, actions) {
  const {game, players} = room;
  const categories = activeCityCategories(game);
  const profile = uid => ({...room.playerProfiles?.[uid],...accounts[uid]});
  const nick = uid => escapeHtml(profile(uid).nick || "Gracz");
  const letter = game.letters[game.round - 1];
  const key = `${game.siteGameId}:${game.round}:${game.phase}`;
  const writing = game.phase === "city-write";
  const drawing = game.phase === "city-draw";
  const finished = game.finished;
  const reviewing = game.phase==="city-review";
  const summarizing = game.phase==="city-summary";
  const previous=views.get(root);
  const state=previous?.key===key ? previous : {key,pending:false};
  const sent = Boolean(game.answers?.[currentUser]);
  const accelerated = cityClock(game,actions.cityNow()).accelerated;
  const stopped = writing && Boolean(game.stoppedBy);
  const submittedCount = players.filter(uid=>game.answers?.[uid]).length;
  const body = drawing ? '<div class="city-draw-board" aria-label="Losowanie litery"><div class="city-draw-halo"></div><strong data-city-reel></strong></div>'
    : writing ? answersForm(game,currentUser,categories,letter)
    : finished ? `<div class="city-finale"><span aria-hidden="true">🏆</span><h2>${game.winners?.length ? game.winners.map(nick).join(", ") + (game.winners.length===1?" wygrywa!":" remisują!") : "Koniec gry"}</h2>
      ${room.hostUid===currentUser?'<button type="button" class="primary" data-city-lobby>Wróć do pokoju</button>':'<p class="city-note">Host może wrócić do pokoju.</p>'}</div>`
    : roundAnswers(game,players,currentUser,categories,profile,state.reviewDraft);
  patchRoomView(root,reviewing?JSON.stringify([key,players]):key,`<main class="page city-page${reviewing||summarizing?" city-review-page":""}">
    <header class="city-header"><div><p class="eyebrow">RUNDA ${game.round} / ${game.totalRounds}</p><h1>Państwa–miasta</h1></div><button type="button" class="ghost" data-city-exit>Wyjdź</button>
      ${reviewing||summarizing?"":`<div class="city-roster">${[...players].sort((a,b)=>Number(game.scores[b])-Number(game.scores[a])).map(uid=>`<div class="${uid===currentUser?"is-you":""}"><b>${nick(uid)}</b><strong>${Number(game.scores[uid])||0} pkt</strong>${writing&&isBotId(uid)?`<small data-city-bot="${escapeHtml(uid)}"></small>`:""}</div>`).join("")}</div>`}</header>
    <section class="city-stage${stopped?" is-stop-rush":""}${summarizing?" is-round-summary":""}">
      <div class="city-stage-head">${!drawing&&!finished?`<span class="city-letter">${letter}</span>`:""}
        <div><h2>${stageName[game.phase]}</h2><p class="city-note">${writing ? (game.stoppedBy ? `STOP · ${nick(game.stoppedBy)} · ${submittedCount}/${players.length} oddało` : `Oddane odpowiedzi ${submittedCount}/${players.length}`) : summarizing ? (game.round===game.totalRounds?"Do wyników końcowych":"Do następnej rundy") : ""}</p></div>
        ${finished?"":`<div class="city-clock"><b data-city-clock>–</b>${accelerated?'<small aria-label="Dwa razy szybciej">×2</small>':""}<i aria-hidden="true" data-city-progress></i></div>`}</div>
      ${body}</section></main>`);
  root.querySelector("[data-city-exit]").onclick=()=>actions.leaveRoom("platform");
  const lobby=root.querySelector("[data-city-lobby]");
  if (lobby) lobby.onclick=actions.returnToRoom;

  views.set(root,state);
  if (reviewing && game.cityHints!==false && game.cityAiEnabled!==false && !game.cityAiHints && !state.hintsRequested && room.hostUid===currentUser) {
    state.hintsRequested = true;
    void actions.cityCountryRequestHints(room);
  }
  if (previous!==state) {
    clearInterval(previous?.timer);
    if (game.phase==="city-summary") Audio.play("reveal");
  }
  if (finished) return;

  const form=root.querySelector("[data-city-answers]");
  const stopButton=form?.querySelector("[data-city-stop]");
  const stopNotice=form?.querySelector("#city-stop-wait");
  const stopUnlockAt=writing ? cityStopUnlockAt(game) : 0;
  const draftKey=`city-draft:${game.siteGameId}:${game.round}:${currentUser}`;
  const startsWithLetter = value => value === "" || value.normalize("NFC")[0]?.toLocaleUpperCase("pl-PL") === letter;
  const values=()=>Object.fromEntries([...new FormData(form)].filter(([,value])=>startsWithLetter(value)));
  if (form) {
    const accepted = state.acceptedAnswers ??= new WeakMap();
    if (previous!==state || sent) {
      let draft=game.answers?.[currentUser];
      if (!draft) {
        try { draft=JSON.parse(sessionStorage.getItem(draftKey)); } catch {}
      }
      for (const input of form.querySelectorAll("input")) {
        const value = draft?.[input.name] || "";
        input.value = sent || startsWithLetter(value) ? value : "";
        accepted.set(input, {value:input.value, start:input.value.length, end:input.value.length});
      }
      if (sent) {
        try { sessionStorage.removeItem(draftKey); } catch {}
      }
    }
    form.onbeforeinput=event=>{
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      if (actions.cityNow()>=game.phaseEndsAt) {
        event.preventDefault();
        return;
      }
      if (event.isComposing || !startsWithLetter(input.value)) return;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      accepted.set(input, {value:input.value,start,end});
      if (event.inputType === "insertText" && event.data &&
          !startsWithLetter(input.value.slice(0,start) + event.data + input.value.slice(end))) {
        event.preventDefault();
      }
    };
    const saveInput = event => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || event.isComposing) return;
      if (!startsWithLetter(input.value)) {
        const previous = accepted.get(input) ?? {value:"",start:0,end:0};
        input.value = previous.value;
        input.setSelectionRange(previous.start, previous.end);
        return;
      }
      accepted.set(input, {value:input.value,start:input.selectionStart,end:input.selectionEnd});
      try { sessionStorage.setItem(draftKey,JSON.stringify(values())); } catch {}
    };
    form.oninput = saveInput;
    form.oncompositionend = saveInput;
    form.onsubmit=event=>{event.preventDefault();if (actions.cityNow()<game.phaseEndsAt) void send("submit",values());};
    stopButton.onclick=()=>{
      const now=actions.cityNow();
      if (now>=game.phaseEndsAt || game.stoppedBy) return;
      if (now<stopUnlockAt) {
        state.stopWaitUntil=now+4500;
        paintStop(now);
        return;
      }
      void send("stop",values());
    };
    form.onkeydown=event=>{
      if (event.key!=="Enter" || !event.target.matches("input") || event.isComposing) return;
      const inputs=[...form.querySelectorAll("input")];
      const next=inputs[inputs.indexOf(event.target)+1];
      if (next) {event.preventDefault();next.focus();}
    };
  }
  if (reviewing) {
    const review=root.querySelector("[data-city-review]");
    const readFlags=()=>{
      const flags=Object.create(null);
      for (const input of review.querySelectorAll("[data-city-flag]:checked")) {
        (flags[input.dataset.cityTarget]??={})[input.dataset.cityFlag]=true;
      }
      return flags;
    };
    review.onchange=()=>{state.reviewDraft=readFlags();};
    review.onsubmit=event=>{
      event.preventDefault();
      if (game.reviews?.[currentUser] || actions.cityNow()>=game.phaseEndsAt) return;
      void send("review",readFlags());
    };
  }
  async function send(action,payload) {
    const now=actions.cityNow();
    if (state.pending || (action==="advance" && now<(state.retryAt||0))) return;
    state.pending=true;
    state.retryAt=now+450;
    try { await actions.cityCountryAction(key,action,payload); }
    finally {state.pending=false;}
  }
  function paintStop(now) {
    if (!stopButton) return;
    const closed=now>=game.phaseEndsAt || Boolean(game.stoppedBy) || cityStopMode(game)===cityStopModes.off;
    const waiting=!closed && now<stopUnlockAt;
    stopButton.disabled=closed;
    stopButton.classList.toggle("is-cooling",waiting);
    const note=waiting && now<state.stopWaitUntil
      ? stopUnlockAt>=game.phaseEndsAt?"Runda skończy się przed odblokowaniem STOP.":`STOP będzie dostępny za ${secs(stopUnlockAt-now)} s.`
      : "";
    if (stopNotice.textContent!==note) stopNotice.textContent=note;
  }
  const botSteps = writing ? new Map(botIds(room).filter(uid=>!game.answers?.[uid])
    .map(uid=>[uid,cityBotWriting(game,uid,botDifficulty(room,uid).id).steps])) : new Map();
  const botLabels = [...root.querySelectorAll("[data-city-bot]")];
  const stage=root.querySelector(".city-stage");
  const clockSpan=root.querySelector("[data-city-clock]");
  const progress=root.querySelector("[data-city-progress]");
  const progressDuration=Math.max(1,accelerated?game.citySeconds*1000:
    game.phaseEndsAt-(stopped && game.cityStopStartedAt || game.phaseStartedAt));
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const tick=()=>{
    if (!root.isConnected) return clearInterval(state.timer);
    const now=actions.cityNow();
    if (!clockSpan) return;
    const { remaining:left,shown,pressure } = cityClock(game,now);
    paintStop(now);
    const label=`${secs(shown)} s`;
    if(clockSpan.textContent!==label) clockSpan.textContent=label;
    progress.style.transform=`scaleX(${Math.min(1,shown/progressDuration)})`;
    if(stopped) stage.style.setProperty("--city-rush",reducedMotion.matches?".48":String(.42+.58*pressure));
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
      form.querySelector("[data-city-submit]").disabled=true;
      for (const input of form.querySelectorAll("input")) input.readOnly=true;
      if (now < game.phaseEndsAt+citySubmitGraceMs) return void send("submit",values());
    }
    if (!left && (!writing || now>=game.phaseEndsAt+citySubmitGraceMs)) void send("advance");
  };
  state.tick=tick;
  if (previous!==state) state.timer=setInterval(()=>state.tick(),120);
  state.tick();
}
