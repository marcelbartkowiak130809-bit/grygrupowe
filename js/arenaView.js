import { arenaAvailableCategories, arenaCategories, arenaDefaults, arenaDuels, arenaMode, arenaPicture, arenaPictureById, arenaSeconds, arenaSettings, applyArena, createArena, rememberArenaPictures } from "./arena.js?v=20261217-10";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml } from "./utils.js?v=20261217-10";
import { serverNow } from "./firebase.js?v=20261217-10";

let clock;
let soloGame;
let soloSettings = arenaDefaults;
const historyKey = "grygrupowe-arena-recent";

function recentPictures() {
  try { return JSON.parse(localStorage.getItem(historyKey)); } catch { return []; }
}
const pictures = new WeakMap();
const stages = new WeakMap();
export function stopArenaClock() { clearInterval(clock); }
export function closeArenaSolo() { soloGame=null; }

export function arenaLobby(room,isHost) {
  const settings=arenaSettings(room.settings,room.solo);
  const control=(name,label,values,unit="")=>`<label>${label}<select name="${name}" data-arena-setting="${name}" ${isHost?"":"disabled"}>${values.map(value=>`<option value="${value}" ${settings[name]===value?"selected":""}>${value}${unit}</option>`).join("")}</select></label>`;
  const selected = settings.arenaCategories;
  const packs = arenaAvailableCategories();
  return `<div class="impostor-settings-grid">
    ${control("arenaSeconds",room.solo?"Czas na serię":"Czas każdego gracza",arenaSeconds," s")}
    ${room.solo ? control("arenaDuels","Liczba serii",arenaDuels) : ""}
    <fieldset class="arena-category-settings"><legend>Kategorie</legend>
      ${packs.map(id=>`<label class="check category-chip">
        <input type="checkbox" name="arenaCategories" data-arena-category value="${id}"
          ${selected.includes(id)?"checked":""} ${!isHost || selected.length===1 && selected.includes(id)?"disabled":""}>
        <span>${arenaCategories[id]}</span>
      </label>`).join("")}
    </fieldset>
  </div>`;
}

function keepArenaCategorySelected(root) {
  const toggles = [...root.querySelectorAll("[data-arena-category]")];
  const checked = toggles.filter(input=>input.checked);
  for (const input of toggles) input.disabled = input.checked && checked.length===1;

}

function pictureNode(root,image,next) {
  const stage=root.querySelector("[data-arena-photo]");
  if(!image) return;
  const previous=pictures.get(root);
  const load=(entry,priority)=>{
    const node=new Image();
    node.fetchPriority=priority;
    node.src=entry.src;
    node.alt="Obraz do rozpoznania";
    node.draggable=false;
    return {src:entry.src,node};
  };
  const current=[previous?.current,previous?.next].find(item=>item?.src===image.src) || load(image,"high");
  if(stage && stage.firstChild!==current.node) stage.replaceChildren(current.node);
  pictures.set(root,{current,next:next ? previous?.next?.src===next.src ? previous.next : load(next,"low") : null});
}

function renderHistory(game,nick) {
  const history=Object.entries(game.history||{}).sort(([a],[b])=>a.localeCompare(b,"pl",{numeric:true})).map(([,entry])=>entry);
  return `<details class="arena-history"><summary>Odpowiedzi z rozgrywki · ${history.length}</summary><ol>${history.map(row=>{
    const item=arenaPictureById(row.category,row.id);
    return item?`<li><img src="${item.src}" width="48" height="38" alt="" loading="lazy"><div><b>${escapeHtml(item.name)}</b><small>${nick(row.uid)}</small></div><b class="${row.correct?"arena-right":"arena-wrong"}">${row.correct?"✓":row.expired?"Czas minął":"Pominięte"}</b></li>`:"";
  }).join("")}</ol></details>
  <details class="arena-history arena-credits"><summary>Źródła zdjęć</summary><ul>${[...new Set(history.map(row=>`${row.category}|${row.id}`))].map(key=>{
    const item=arenaPictureById(...key.split("|"));
    return item?.source?`<li>${escapeHtml(item.name)} · <a href="${escapeHtml(item.source)}" rel="noopener" target="_blank">${escapeHtml(item.author)}</a>${item.license?` · <a href="${escapeHtml(item.license)}" rel="noopener" target="_blank">Licencja</a>`:""} · WebP</li>`:"";
  }).join("")}</ul></details>`;
}

export function renderArena(root,{room,accounts={},currentUser,solo=false},actions) {
  stopArenaClock();
  const game=room.game;
  const profiles={...room.playerProfiles,...accounts};
  const nick=uid=>solo?"Ty":escapeHtml(profiles[uid]?.nick||"Gracz");
  const choosing=game.phase==="arena-category", interlude=game.phase==="arena-duel-result";
  const guessing=game.phase==="arena-guess", revealed=game.phase==="arena-reveal";
  const done=game.phase==="result", myTurn=guessing && currentUser===game.active;
  const category=arenaCategories[game.category];
  const drawOptions=Object.values(game.schedule).map(id=>arenaCategories[id]);
  const image=arenaPicture(game);
  const key=JSON.stringify([room.roomId,game.siteGameId,game.round,game.index,game.phase]);
  const previousStage=stages.get(root);
  stages.set(root,key);
  if(previousStage && previousStage!==key) {
    if(revealed) actions.playSound?.(game.last.correct ? "success" : "toggleOn");
    else if(choosing) actions.playSound?.("turn");
    else if(interlude || done) actions.playSound?.("roundEnd");
  }
  const ownership=Object.entries(game.owners);
  const before=root.querySelector("[name=arena-answer]");
  const racer=uid=>`<div class="arena-racer ${game.active===uid&&guessing?"is-active":""}"><span>${nick(uid)} <small>${game.duelScores[uid]} trafień</small></span><b data-arena-clock="${escapeHtml(uid)}"></b></div>`;
  patchRoomView(root,key,`<main class="page arena-page" data-arena-game>
    <section class="arena-studio">
      <header class="arena-header"><div><p class="eyebrow">${solo?`SOLO · SERIA ${game.round}/${game.settings.arenaDuels}`:`POJEDYNEK ${game.round}`}</p><h1>Arena obrazów</h1></div><button class="ghost" data-arena-exit>Wyjdź</button></header>
      ${solo?"":`<div class="arena-tiles" aria-label="Pola graczy">${ownership.map(([tile,uid])=>`<span data-seat="${game.seats[uid]}" title="${nick(tile)} → ${nick(uid)}">${nick(uid)}</span>`).join("")}</div>`}
      ${done?`<h2>${solo?`Rozpoznane obrazy · ${game.scores[currentUser]}`:`Wygrywa ${nick(game.winner)}`}</h2>
        ${solo?"":`<ol class="arena-standings" aria-label="Wyniki graczy">${Object.keys(game.scores).sort((a,b)=>game.scores[b]-game.scores[a]).map(uid=>`<li><b>${nick(uid)}</b><span>${game.scores[uid]} trafień</span></li>`).join("")}</ol>`}
        ${game.duelHistory?.length ? `<ol class="arena-standings" aria-label="Wyniki serii">
          ${game.duelHistory.map((duel,index)=>`<li><b>${index+1}. ${arenaCategories[duel.category]}</b><span>
            ${solo ? `${duel.scores[currentUser] || 0} trafień` : nick(duel.winner)}
          </span></li>`).join("")}</ol>` : ""}
        ${renderHistory(game,nick)}
        ${solo || room.hostUid===currentUser?`<button class="primary" data-arena-restart>${solo?"Zagraj jeszcze raz":"Wróć do pokoju"}</button>`:""}`
      :`<div class="arena-racers">${game.duelists.map(racer).join("")}</div>
        ${choosing?`<div class="arena-draw"><div class="arena-draw-options" aria-hidden="true">${drawOptions.map(name=>`<span class="${name===category?"is-drawn":""}">${name}</span>`).join("")}</div><h2>${solo?"Kategoria": "Losowanie kategorii"}</h2><strong>${category}</strong></div>`
          :interlude?`<div class="arena-draw"><h2>${solo?"Koniec serii":`${nick(game.winner)} przejmuje pola`}</h2><strong>${solo?`Seria ${game.round}/${game.settings.arenaDuels}`:"Następny pojedynek za chwilę"}</strong></div>`
          :`<div class="arena-frame" data-arena-photo></div>
          <div class="arena-answer-area">${revealed?`<p class="${game.last?.correct?"arena-right":"arena-wrong"}">${game.last?.correct?"✓":"↷"} ${escapeHtml(image?.name)}</p>`
          :myTurn?`<form data-arena-form><input name="arena-answer" aria-label="Odpowiedź" placeholder="Wpisz odpowiedź…" maxlength="90" autocomplete="off" required><button class="primary">Zgadnij</button><button type="button" class="ghost" data-arena-skip>Pomiń <small>−2,2 s</small></button></form><p data-arena-feedback role="status"></p>`
          :`<p>Odpowiada ${nick(game.active)}</p>`}</div>`}`}
    </section>
  </main>`);
  if(!done && !interlude) pictureNode(root,image,arenaPictureById(game.category,game.deck[game.index+1]));
  const input=root.querySelector("[name=arena-answer]");
  if(input && before!==input && !root.ownerDocument.querySelector(".modal-backdrop,dialog[open]")) input.focus({preventScroll:true});
  const expected={phase:game.phase,deadline:game.phaseEndsAt,round:game.round,index:game.index};
  root.querySelector("[data-arena-exit]").onclick=actions.exit;
  const restart=root.querySelector("[data-arena-restart]");
  if(restart) restart.onclick=actions.restart;
  if(done) return;
  const form=root.querySelector("[data-arena-form]");
  let pending=false;
  async function send(kind,value) {
    if(pending) return;
    pending=true;
    try {
      const result=await actions.arenaAction(kind,value,expected);
      if(result===false && kind==="guess" && input?.isConnected) {
        root.querySelector("[data-arena-feedback]").textContent="Spróbuj jeszcze raz.";
        input.select();
      }
    } finally { pending=false; }
  }
  if(form) {
    form.onsubmit=event=>{event.preventDefault(); if(input.value.trim()) void send("guess",input.value);};
    form.querySelector("[data-arena-skip]").onclick=()=>void send("skip");
  }
  function update() {
    if(!root.isConnected) return stopArenaClock();
    const now=solo ? Date.now() : serverNow();
    for(const node of root.querySelectorAll("[data-arena-clock]")) {
      const uid=node.dataset.arenaClock;
      const left=guessing && uid===game.active ? game.phaseEndsAt-now : game.clocks[uid];
      const text=(Math.max(0,Math.ceil(left/100))/10).toFixed(1).replace(".",",")+" s";
      if(node.textContent!==text) node.textContent=text;
    }
    if(now>=game.phaseEndsAt || Object.values(game.owners).some(uid=>!room.players.includes(uid))) void send("tick");
  }
  clock=setInterval(update,100);
  update();
}

export function renderArenaRoom(root,context,actions) {
  renderArena(root,context,{exit:actions.leaveRoom,restart:actions.returnToRoom,arenaAction:actions.arenaAction,playSound:actions.arenaSound});
}
export function renderArenaSolo(root,actions) {
  const solo="solo";
  function draw() {
    if(!soloGame) {
      stopArenaClock();
      root.innerHTML=`<main class="page arena-page" data-arena-game><section class="arena-studio">
        <header class="arena-header"><div><p class="eyebrow">TRYB SOLO</p><h1>Arena obrazów</h1></div><button class="ghost" data-arena-exit>Wróć do Wiedzy</button></header>
        <p>Rozpoznaj jak najwięcej obrazów z wybranych kategorii. Pominięcie obrazu kosztuje 2,2 sekundy.</p>
        <form data-arena-setup>${arenaLobby({solo:true,settings:soloSettings},true)}<button class="primary">Rozpocznij serię</button></form>
      </section></main>`;
      root.querySelector("[data-arena-exit]").onclick=actions.exit;
      const setup = root.querySelector("[data-arena-setup]");
      keepArenaCategorySelected(setup);
      setup.onchange=()=>keepArenaCategorySelected(setup);
      setup.onsubmit=event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const settings=new FormData(form);
        soloSettings={...Object.fromEntries(settings),
          arenaCategories:[...form.querySelectorAll("[data-arena-category]:checked")].map(input=>input.value)};
        soloGame=createArena([solo],{...soloSettings,arenaRecent:recentPictures()},Date.now());
        soloGame.siteGameId=crypto.randomUUID();
        draw();
      };
      return;
    }
    const game=soloGame;
    renderArena(root,{room:{roomId:arenaMode,hostUid:solo,players:[solo],game},currentUser:solo,solo:true},{
      exit:actions.exit,
      playSound:actions.playSound,
      restart:()=>{closeArenaSolo();draw();},
      arenaAction(kind,payload,expected){
        if(game!==soloGame || game.phase!==expected.phase || game.phaseEndsAt!==expected.deadline || game.index!==expected.index || game.round!==expected.round) return false;
        const past = Object.keys(game.history).length;
        if(applyArena(game,solo,kind,payload,[solo],Date.now())) return false;
        if (Object.keys(game.history).length > past) {
          try { localStorage.setItem(historyKey,JSON.stringify(rememberArenaPictures(game,recentPictures()))); } catch {}
        }
        if(game.finished) actions.complete?.(game);
        draw();
        return true;
      }
    });
  }
  draw();
}
