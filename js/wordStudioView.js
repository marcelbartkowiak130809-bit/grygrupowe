import { Audio } from "./audio.js?v=20261210-11";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml } from "./utils.js?v=20261210-9";
import { studioLetters, studioPuzzle, studioSpinMs, studioUsed, studioVowelPrice, studioVowels, studioWheel } from "./wordStudio.js?v=20261210-11";

const views=new WeakMap();
const segment=360/studioWheel.length;
const point=(radius,degrees)=>{
  const radians=degrees*Math.PI/180;
  return [200+radius*Math.sin(radians),200-radius*Math.cos(radians)];
};
const wedge=`M200 200 L${point(173,-segment/2).join(" ")} A173 173 0 0 1 ${point(173,segment/2).join(" ")} Z`;
const disc=studioWheel.map(([label,color],index)=>{
  return `<g transform="rotate(${index*segment} 200 200)">
    <path d="${wedge}" fill="${color}" stroke="#f8e6bf" stroke-width="1.3"/>
    <path d="${wedge}" fill="url(#studio-enamel)"/>
    <text class="studio-wedge-label" x="200" y="106" transform="rotate(-90 200 106)">${label}</text>
    <g transform="rotate(${segment/2} 200 200)"><circle cx="200" cy="15.7" r="4.3" fill="#503220"/>
    <circle cx="199.5" cy="14.8" r="2.8" fill="#fff3c8"/></g>
  </g>`;
}).join("");
const lamps=studioWheel.flatMap((_,i)=>[i*segment+segment/2,i*segment]).map(angle=>{
  const [cx,cy]=point(182,angle);
  return `<circle cx="${cx}" cy="${cy}" r="2.7" fill="#ffdf9a"/>`;
}).join("");

function wheelHtml(game) {
  const angle=game.stage==="spin"?game.spin.from:game.angle;
  return `<div class="studio-prop">
    <div class="studio-plinth"></div>
    <div class="studio-rim"><svg class="studio-disc" viewBox="0 0 400 400" style="--angle:${angle}deg" aria-hidden="true">
      <defs>
        <radialGradient id="studio-enamel"><stop stop-color="#fff" stop-opacity=".04"/><stop offset=".65" stop-color="#ffeac8" stop-opacity=".19"/><stop offset="1" stop-color="#0d1731" stop-opacity=".38"/></radialGradient>
        <linearGradient id="studio-metal" x2="1" y2="1"><stop stop-color="#51382c"/><stop offset=".2" stop-color="#f8ce90"/><stop offset=".47" stop-color="#94704d"/><stop offset=".7" stop-color="#ffe8ba"/><stop offset="1" stop-color="#765338"/></linearGradient>
      </defs>
      <circle cx="200" cy="200" r="197" fill="url(#studio-metal)" stroke="#ffdfa8" stroke-width="2"/>
      <circle cx="200" cy="200" r="190" fill="#251928" stroke="#67452b" stroke-width="3"/>
      <circle cx="200" cy="200" r="176" fill="#120d1b" stroke="#cf9763" stroke-width="3"/>
      ${disc}${lamps}
      <circle cx="200" cy="200" r="43" fill="url(#studio-metal)"/>
      <circle cx="200" cy="200" r="36" fill="#1e2432" stroke="#ffe0a2" stroke-width="1.8"/>
      <path d="M178 200h44m-37-8h30m-30 16h30m-15-24v32" stroke="#f1c994" stroke-width="2.3" stroke-linecap="round"/>
    </svg><i class="studio-pointer"></i></div>
  </div>`;
}

function boardHtml(game,now) {
  const puzzle=studioPuzzle(game), used=studioUsed(game);
  const showAll=game.stage==="reveal"||game.finished;
  const recent=game.reveal&&now()-game.reveal.at<1900;
  let order=0;
  return `<div class="studio-board" aria-label="Plansza hasła"><div class="studio-category">${puzzle.category}</div>
    <div class="studio-tiles">${puzzle.answer.toUpperCase().split(" ").map(word=>`<div class="studio-word">${[...word].map(letter=>{
      const playable=studioLetters.includes(letter);
      const shown=showAll||used.includes(letter)||!playable;
      const flipped=recent&&letter===game.reveal.letter;
      const delay=flipped?Math.min(order++,9)*105:0;
      return `<span class="studio-tile ${shown?"is-open":""} ${flipped?"is-flipping":""}" style="--tile-delay:${delay}ms" aria-label="${shown?letter:"Nieodkryta litera"}"><span>${shown?letter:""}</span></span>`;
    }).join("")}</div>`).join("")}</div></div>`;
}

const title={choose:"Twoja decyzja",spin:"Tarcza w ruchu",consonant:"Wybierz spółgłoskę",handoff:"Chwila na zmianę",reveal:"Odsłaniamy hasło","letter-reveal":"Litery na tablicy"};
function controlsHtml(game,me) {
  if(game.finished) return "";
  const myTurn=game.currentUid===me, choose=myTurn&&game.stage==="choose", consonant=myTurn&&game.stage==="consonant";
  const price=studioVowelPrice(game), used=studioUsed(game);
  const canSolve=choose||consonant;
  const allConsonantsUsed=studioLetters.every(letter=>studioVowels.includes(letter)||used.includes(letter));
  return `<div class="studio-controls">
    <button type="button" class="studio-spin-button" data-studio-action="studio-spin" ${!choose||allConsonantsUsed?"disabled":""}>Zakręć tarczą <span aria-hidden="true">↻</span></button>
    <form class="studio-solve"><input id="studio-answer" name="answer" aria-label="Pełne hasło" placeholder="Wpisz całe hasło" maxlength="100" autocomplete="off" required ${canSolve?"":"disabled"}><button class="ghost" ${canSolve?"":"disabled"}>Rozwiąż</button></form>
    <div class="studio-key-label">${consonant?"Spółgłoski":`Samogłoski · ${price?price+" pkt":"bez opłaty"}`}</div>
    <div class="studio-keys" aria-label="Alfabet">${studioLetters.map(letter=>{
      const vowel=studioVowels.includes(letter), spent=used.includes(letter);
      const enabled=!spent&&(vowel?choose&&(game.bank[me]||0)>=price:consonant);
      return `<button type="button" data-studio-action="${vowel?"studio-vowel":"studio-letter"}" data-letter="${letter}" class="${vowel?"is-vowel":""} ${spent?"is-used":""}" ${enabled?"":"disabled"}>${letter}</button>`;
    }).join("")}</div></div>`;
}

// Cubic ease-out models the wheel slowing under friction. Each peg crossing
// drives the stationary pointer and click sound from that same angular position.
function playWheel(root,game,local,now) {
  if(game.stage!=="spin"||!game.spin||local.spin===game.spin.at) return;
  local.spin=game.spin.at;
  const {from,to,at}=game.spin;
  const wheel=root.querySelector(".studio-disc"), pointer=root.querySelector(".studio-pointer");
  if(!wheel||!pointer) return;
  const reduced=globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastPeg=Math.floor(from/segment+.5);
  const frame=()=>{
    if(!wheel.isConnected||local.spin!==at) return;
    const progress=Math.min(1,Math.max(0,(now()-at)/studioSpinMs));
    const angle=from+(to-from)*(1-(1-progress)**3);
    wheel.style.transform=`rotate(${reduced?to:angle}deg)`;
    const peg=Math.floor(angle/segment+.5);
    if(peg!==lastPeg&&!reduced) {
      lastPeg=peg;
      if(!document.hidden) Audio.play("studioPeg");
      pointer.getAnimations().forEach(animation=>animation.cancel());
      pointer.animate([{rotate:"-13deg"},{rotate:"4deg"},{rotate:"0deg"}],{duration:95,easing:"ease-out"});
    }
    if(progress<1&&!reduced) requestAnimationFrame(frame);
  };
  frame();
}

export function renderWordStudio(root,{room,accounts,currentUser:me},actions,now) {
  const game=room.game, key=`${room.roomId}:${game.siteGameId||game.startedAt||"studio"}`;
  const prior=views.get(root), local=prior?.key===key?prior:{key};
  views.set(root,local);
  const name=uid=>escapeHtml(accounts[uid]?.nick||room.playerProfiles?.[uid]?.nick||(uid===me?"Ty":"Gracz"));
  const active=game.currentUid===me;
  const ending=game.stage==="reveal"||game.finished;
  const ranked=game.finished?[...game.players].sort((a,b)=>game.scores[b]-game.scores[a]):game.players;
  const landed=game.spin&&game.stage!=="spin"?studioWheel[game.spin.index][0]:"";
  patchRoomView(root,key,`<section class="board-game-page studio-page ${ending?"studio-celebration":""}">
    <header class="studio-header">
      <div><p class="studio-kicker"><span></span> NA ANTENIE · RUNDA ${game.round}/${game.totalRounds}</p><h1>Studio Haseł</h1></div>
      <button type="button" class="ghost" data-studio-leave>Wyjdź</button>
    </header>
    <div class="studio-set"><div class="studio-lights" aria-hidden="true"></div>
      ${boardHtml(game,now)}
      <div class="studio-floor">
        <div class="studio-wheel-area"><div class="studio-wheel-halo"></div>${wheelHtml(game)}
          <div class="studio-stake" aria-live="polite">${landed?`<span>Pole tarczy</span><strong>${landed}</strong>`:""}</div></div>
        <div class="studio-console">
          <div class="studio-status"><div><p class="studio-kicker">${game.finished?"WYNIKI":ending?"KONIEC RUNDY":active?"TWÓJ RUCH":`GRA ${name(game.currentUid)}`}</p>
            <h2>${game.finished?(game.winners?.length===1?`Wygrywa ${name(game.winners[0])}`:"Remis"):game.stage==="choose"&&!active?"Decyzja gracza":title[game.stage]}</h2></div>
            ${game.finished?"":'<b class="studio-clock" data-studio-clock></b>'}</div>
          <p class="studio-notice" aria-live="polite">${escapeHtml(game.notice)}</p>
          ${game.finished&&room.hostUid===me?'<button class="studio-spin-button" type="button" data-studio-restart>Rewanż</button>':controlsHtml(game,me)}
        </div>
      </div>
    </div>
    <section class="studio-podium" aria-label="Punktacja">${ranked.map((uid,index)=>`<article class="studio-seat ${!ending&&game.currentUid===uid?"is-active":""}" style="--seat-color:${["#77dded","#e8ad77","#bcadef","#e68eaa","#91dcb0"][game.seats.indexOf(uid)]}">
      <span class="studio-seat-number">${String(index+1).padStart(2,"0")}</span><div><b>${name(uid)} ${game.shield===uid&&!ending?'<span title="Tarcza">⬡</span>':""}</b>
        <small>${game.finished?"Wynik końcowy":`Runda +${game.bank[uid]||0}`}</small></div><strong>${game.scores[uid]||0} <small>pkt</small></strong></article>`).join("")}</section>
  </section>`);
  const page=root.firstElementChild, clock=page.querySelector("[data-studio-clock]");
  if(game.stage==="spin") playWheel(root,game,local,now);
  else {
    local.spin=undefined;
    page.querySelector(".studio-disc").style.removeProperty("transform");
  }
  if(local.started&&local.move!==game.moveCount) {
    if(game.stage==="consonant") Audio.play("studioStop");
    if(game.stage==="letter-reveal") Audio.play("studioLetter");
    if(game.stage==="handoff") Audio.play("studioMiss");
    if(game.stage==="reveal"&&game.roundWinner) Audio.play("studioWin");
  }
  local.started=true;
  local.move=game.moveCount;
  const expected={phase:game.phase,phaseEndsAt:game.phaseEndsAt,paperMove:game.moveCount,paperGame:game.siteGameId};
  const send=(action,payload="")=>{
    if(local.pending===game.moveCount) return;
    local.pending=game.moveCount;
    Promise.resolve(actions.boardAction(action,payload,expected)).finally(()=>{
      if(local.pending===game.moveCount) delete local.pending;
    });
  };
  page.onclick=event=>{
    const button=event.target.closest("button");
    if(!button) return;
    if(button.hasAttribute("data-studio-leave")) actions.leaveRoom();
    else if(button.hasAttribute("data-studio-restart")) actions.boardRestart();
    else if(button.dataset.studioAction) send(button.dataset.studioAction,button.dataset.letter);
  };
  const form=page.querySelector(".studio-solve");
  if(form) {
    if(local.round!==game.round || game.stage==="handoff" || game.stage==="reveal") form.reset();
    form.onsubmit=event=>{
      event.preventDefault();
      if(!form.elements.answer.disabled) send("studio-solve",form.elements.answer.value);
    };
  }
  local.round=game.round;
  return ()=>{
    if(!clock?.isConnected) return true;
    const seconds=Math.max(0,Math.ceil((game.phaseEndsAt-now())/1000));
    const label=game.stage==="spin"?"↻":`${seconds}s`;
    if(clock.textContent!==label) clock.textContent=label;
    if((!seconds||game.players.some(uid=>!room.players.includes(uid)))&&now()>=(local.retryAt||0)) {
      local.retryAt=now()+800;
      send("timeout");
    }
    return false;
  };
}
