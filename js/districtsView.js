import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { escapeHtml } from "./utils.js?v=20261217-10";
import { districtParkArt, districtTileArt } from "./districtsBoardArt.js?v=20261213-6";
import { districtProjects, districtsBid, districtsBoardTiles, districtsGroups, districtsInfo, districtsLots, districtsRent, districtsSale, districtsUpgradeCost, districtsWorth, ownsDistrict } from "./districts.js?v=20261213-7";

const colors=["#54e4ff","#ff8eb6","#ffd17d","#b79dff"];
const stages={roll:"Rzut kostkami",travel:"Przejazd przez miasto",offer:"Wolna działka",auction:"Licytacja",manage:"Zarządzanie",debt:"Rozliczenie opłaty",trade:"Oferta wymiany"};
const views=new WeakMap();
const money=amount=>`${amount} ₵`;
const cell=(index,edge)=>{
  const step=index%edge;
  return [[edge-step,edge],[0,edge-step],[step,0],[edge,step]][Math.floor(index/edge)];
};
const pawnPosition=(index,seat,edge)=>{
  const [col,row]=cell(index,edge);
  const corner=edge===10?1.55:1, total=edge-1+2*corner;
  const center=track=>track===0?corner/2:track===edge?total-corner/2:corner+track-.5;
  return {left:`${(center(col)+(seat%2-.5)*.24)*100/total}%`,top:`${(center(row)+(Math.floor(seat/2)-.5)*.25)*100/total}%`};
};
const coordinates=(index,edge)=>{
  const [col,row]=cell(index,edge);
  return `grid-column:${col+1};grid-row:${row+1}`;
};
const action=(id,label,payload="",primary=false,disabled=false)=>`<button type="button" class="${primary?"primary":"ghost"}" data-district-action="${id}" data-district-payload="${payload}" ${disabled?"disabled":""}>${label}</button>`;

function boardHtml(game, name) {
  const dice=game.dice || ["·","·"];
  const tiles=districtsBoardTiles(game), edge=tiles.length/4;
  return `<div class="district-scene"><div class="district-table ${edge===10?"district-table-expanded":""}">
    <div class="district-park" aria-hidden="true">${districtParkArt}</div>
    ${tiles.map((tile,index)=>{
      const lot=game.lots?.[index], color=districtsGroups[tile.district]?.color||"#859ab6";
      const current=game.positions[game.turnUid]===index;
      const ownerColor=lot?colors[game.seats.indexOf(lot.owner)]:color;
      return `<button type="button" class="district-tile ${index%edge===0?"district-corner":""} ${tile.district?"district-group-lot":""} ${lot?"district-owned":""} ${current?"district-active":""}" style="${coordinates(index,edge)};--lot:${color};--owner:${ownerColor}" data-district-tile="${index}" aria-label="${tile.name}${tile.district?", "+districtsGroups[tile.district].name:""}${lot?", "+name(lot.owner):""}">
        ${districtTileArt(tile,index,lot)}
        <span class="district-tile-name">${tile.name}</span>
      </button>`;
    }).join("")}
    ${game.players.map(uid=>{
      const seat=game.seats.indexOf(uid), point=pawnPosition(game.positions[uid],seat,edge);
      return `<span class="district-pawn district-pawn-${seat}" title="${name(uid)}" style="--pawn:${colors[seat]};left:${point.left};top:${point.top}" aria-hidden="true"></span>`;
    }).join("")}
  </div><div class="district-dice ${game.stage==="travel"&&!game.finished?"is-rolling":""}" aria-label="Kostki ${dice.join(" i ")}">${dice.map(d=>`<span data-face="${d}">${d}</span>`).join("")}</div></div>`;
}

function controlsHtml(game, me, name) {
  const tiles=districtsBoardTiles(game);
  if(game.finished) return "";
  if(game.stage==="travel") return "<p>Pionek jedzie przez miasto…</p>";
  if(game.stage==="trade") {
    const {from,to,offer,request,cash}=game.trade;
    return `<p><b>${name(from)}</b> daje ${tiles[offer].name}${cash?` i ${money(cash)}`:""}. W zamian prosi gracza <b>${name(to)}</b> o posesję ${tiles[request].name}.</p>
      ${to===me?`<div class="district-buttons">${action("district-trade-accept","Akceptuję","",true)}${action("district-trade-pass","Odrzuć")}</div>`:""}`;
  }
  if(game.stage==="auction") {
    const min=districtsBid(game), cash=game.cash[me]||0;
    return `<p><b>${tiles[game.auction.index].name}</b> · ${game.auction.leader?`${name(game.auction.leader)} prowadzi za <strong>${money(game.auction.bid)}</strong>`:"Czekamy na pierwszą ofertę"}</p>
      ${game.currentUid===me?`<div class="district-buttons">
        ${action("district-bid",`Licytuj ${money(min)}`,min,true,cash<min)}
        ${action("district-pass","Pasuję")}</div>
        ${cash>min?`<form class="district-bid-form" data-district-bid><label>Własna stawka (₵)<input type="number" name="bid" min="${min}" max="${cash}" placeholder="${min}" required></label>
          <button class="ghost">Podbij</button></form>`:""}`:""}`;
  }
  if(game.currentUid!==me) return `<p>Czekasz na ruch gracza <b>${name(game.currentUid)}</b>.</p>`;
  if(game.stage==="roll") return `<div class="district-buttons">${action("district-roll","🎲 Rzuć kostkami","",true)}</div>`;
  if(game.stage==="offer") {
    const tile=tiles[game.positions[me]];
    return `<p>${tile.name} · bazowy czynsz <b>${money(tile.rent)}</b></p><div class="district-buttons">
      ${action("district-buy",`Kup za ${money(tile.price)}`,"",true,game.cash[me]<tile.price)}
      ${action("district-auction","Wystaw na licytację")}</div>`;
  }
  if(game.stage==="debt") return `<p>Do zapłaty <b>${money(game.debt.amount)}</b>. Swoje posesje możesz sprzedać poniżej.</p>
    <div class="district-buttons">${action("district-pay",game.cash[me]>=game.debt.amount?"Zapłać":"Rozlicz z gotówki","",true)}</div>`;
  const entries=Object.entries(districtsLots(game));
  const mine=entries.filter(([,lot])=>lot.owner===me), theirs=entries.filter(([,lot])=>lot.owner!==me);
  const options=lots=>lots.map(([index,lot])=>`<option value="${index}">${tiles[index].name}${lot.owner!==me?` · ${name(lot.owner)}`:""}</option>`).join("");
  return `<p>${game.upgraded?"Wykorzystano rozbudowę w tej turze.":"Rozbuduj posesję lub uruchom projekt w kompletnej dzielnicy."}</p>
    ${!game.traded&&mine.length&&theirs.length?`<details class="district-trade"><summary>Zaproponuj wymianę</summary>
      <form data-district-trade><label>Oddaję<select name="offer">${options(mine)}</select></label>
      <label>Otrzymuję<select name="request">${options(theirs)}</select></label>
      <label>Moja dopłata (₵)<input type="number" name="cash" min="0" max="${game.cash[me]}" value="0" required></label>
      <button class="ghost">Wyślij ofertę</button></form></details>`:""}
    <div class="district-buttons">${action("district-end","Zakończ turę","",true)}</div>`;
}

function portfolioHtml(game, me) {
  const tiles=districtsBoardTiles(game);
  const lots=Object.entries(districtsLots(game)).filter(([,lot])=>lot.owner===me);
  if(!lots.length) return "<p>Twoje zakupione posesje pojawią się tutaj.</p>";
  const canManage=!game.finished&&game.currentUid===me&&game.stage==="manage";
  const canSell=canManage||!game.finished&&game.currentUid===me&&game.stage==="debt";
  const projects=Object.entries(districtProjects).filter(([id])=>ownsDistrict(game,me,id));
  return lots.map(([index,lot])=>{
    const tile=tiles[index], price=districtsUpgradeCost(tile,lot.level);
    return `<div class="district-deed" style="--accent:${districtsGroups[tile.district].color}">
      <div><b>${tile.name}</b><small>Poziom ${lot.level+1} · czynsz ${money(districtsRent(game,Number(index)))}</small></div>
      ${canManage&&!game.upgraded&&lot.level<2?action("district-upgrade",`Rozbuduj · ${money(price)}`,index,false,game.cash[me]<price):""}
      ${canSell?action("district-sell",`Sprzedaj · ${money(districtsSale(tile,lot))}`,index):""}</div>`;
  }).join("")+projects.map(([id,project])=>{
    const active=game.projects?.[id]===me;
    return `<div class="district-deed" style="--accent:${districtsGroups[id].color}">
      <div><b>${project.name}</b><small>${active?"Projekt działa":"Komplet dzielnicy"} · +${money(project.rent)} czynszu za posesję</small></div>
      ${!active&&canManage&&!game.upgraded?action("district-project",`Uruchom · ${money(project.cost)}`,id,false,game.cash[me]<project.cost):""}</div>`;
  }).join("");
}

function detailHtml(game, index, name) {
  const tiles=districtsBoardTiles(game);
  const tile=tiles[index], lot=game.lots?.[index];
  if(lot) return `<b>${tile.name}</b> · ${name(lot.owner)} · poziom ${lot.level+1} · czynsz ${money(districtsRent(game,index))}${game.projects?.[tile.district]===lot.owner&&ownsDistrict(game,lot.owner,tile.district)?` · ${districtProjects[tile.district].name}`:""}`;
  if(tile.type==="lot") return `<b>${tile.name}</b> · ${districtsGroups[tile.district].name} · ${money(tile.price)} · czynsz ${money(tile.rent)}`;
  const details={market:"85 ₵ za każdy przejazd przez Rynek",tram:"Przejazd o 2 dodatkowe pola",grant:"Premia od 30 do 70 ₵",fee:"Opłata w wysokości 45 ₵",rest:"Odpoczynek bez opłat"};
  return `<b>${tile.name}</b> · ${details[tile.type]}`;
}

function animateBoard(root, game, local, now) {
  const tiles=districtsBoardTiles(game);
  if(globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const travel=game.travel;
  if(game.stage==="travel"&&!game.finished&&travel&&local.travel!==travel.startedAt) {
    local.travel=travel.startedAt;
    const seat=game.seats.indexOf(travel.uid), pawn=root.querySelector(`.district-pawn-${seat}`);
    const steps=Array.from({length:travel.steps+1},(_,i)=>pawnPosition((travel.from+i)%tiles.length,seat,tiles.length/4));
    const path=steps.flatMap((step,i)=>{
      if(i===travel.steps) return [step];
      const next=steps[i+1];
      return [step,{left:`calc((${step.left} + ${next.left}) * .5)`,top:`calc((${step.top} + ${next.top}) * .5)`,transform:"translate(-50%,-50%) translateZ(32px)"}];
    });
    const animation=pawn?.animate?.(path,{duration:travel.duration,fill:"forwards"});
    if(animation) {
      local.pawn=animation;
      animation.currentTime=Math.max(0,now()-travel.startedAt);
    }
  } else if(game.stage!=="travel" || game.finished) {
    local.pawn?.cancel();
  }
  for(const [index,lot] of Object.entries(districtsLots(game))) {
    const previous=local.lots?.[index];
    if(local.lots && (lot.owner!==previous?.owner || lot.level!==previous.level)) {
      root.querySelector(`[data-district-tile="${index}"] .district-building`)?.animate?.(
        [{scale:".65",filter:"brightness(2)"},{scale:"1.18"},{scale:"1"}],{duration:480,easing:"ease-out"});
    }
  }
  local.lots=game.lots || {};
}

export function renderDistricts(root,{room,accounts,currentUser:me},actions,now) {
  const game=room.game, key=`${room.roomId}:${game.siteGameId||game.startedAt||"districts"}`;
  const old=views.get(root), local=old?.key===key?old:{key};
  views.set(root,local);
  const name=uid=>escapeHtml(accounts[uid]?.nick || room.playerProfiles?.[uid]?.nick || (uid===me?"Ty":"Gracz"));
  const ranked=[...game.players].sort((a,b)=>districtsWorth(game,b)-districtsWorth(game,a));
  const chosen=local.tile??game.positions[game.turnUid]??0;
  const markup=`<section class="board-game-page district-page"><header class="district-header">
    <div><span class="eyebrow">Planszówki · ${game.finished?"Koniec partii":`Runda ${game.round} / ${game.maxRounds}`}</span><h1>${districtsInfo.name}</h1></div>
    <div class="district-buttons"><button type="button" class="ghost" data-district-view aria-pressed="${Boolean(local.flat)}">Widok z góry</button><button type="button" class="ghost" data-district-leave>Wyjdź</button></div>
    </header><div class="district-layout">
      <section class="district-board-panel ${local.flat?"district-flat":""}" aria-label="Plansza miasta">
        ${boardHtml(game,name)}
        <p class="district-inspection" data-district-detail aria-live="polite">${detailHtml(game,chosen,name)}</p>
        <div class="district-legend">${Object.values(districtsGroups).map(group=>`<span style="--accent:${group.color}">${group.name}</span>`).join("")}</div>
      </section>
      <aside class="district-sidebar">
        <div class="district-panel district-turn">
          <div class="district-turn-title"><h2>${game.finished?(game.winners?.length===1?`Wygrywa ${name(game.winners[0])}`:"Remis"):stages[game.stage]}</h2>${game.finished?"":'<b class="district-clock" data-district-clock></b>'}</div>
          ${game.finished?`<p>Gotówka i wartość posesji po odjęciu niedopłat rozstrzygają wynik.</p><div class="district-buttons">
            ${room.hostUid===me?'<button type="button" class="primary" data-district-restart>Rewanż</button>':""}
          </div>`:`<p class="district-turn-player">${game.currentUid===me?"Twój ruch":name(game.currentUid)}</p><p class="district-notice" aria-live="polite">${escapeHtml(game.notice)}</p>${controlsHtml(game,me,name)}`}
        </div>
        <section class="district-panel"><h2>${game.finished?"Wyniki":"Gracze"}</h2><div class="district-players">${(game.finished?ranked:game.players).map(uid=>`<div class="district-player" style="--accent:${colors[game.seats.indexOf(uid)]}">
          <span class="district-player-dot" aria-hidden="true"></span><b>${name(uid)}</b><span><strong>${money(game.finished?game.scores[uid]:game.cash[uid])}</strong>
          ${game.finished?"":`<small>Majątek ${money(districtsWorth(game,uid))}</small>`}</span></div>`).join("")}</div></section>
        ${game.finished?"":`<section class="district-panel"><h2>Twoje posesje</h2>${portfolioHtml(game,me)}</section>`}
        ${game.activity?.length?`<details class="district-panel district-activity"><summary>Przebieg partii</summary><ol>${[...game.activity].reverse().map(line=>`<li>${escapeHtml(line)}</li>`).join("")}</ol></details>`:""}
      </aside>
    </div></section>`;
  patchRoomView(root,key,markup);
  animateBoard(root,game,local,now);
  const page=root.firstElementChild, clock=page.querySelector("[data-district-clock]");
  const expected={phase:game.phase,phaseEndsAt:game.phaseEndsAt,paperMove:game.moveCount,paperGame:game.siteGameId};
  const send=(id,payload)=>{
    if(local.pending===game.moveCount) return;
    local.pending=game.moveCount;
    Promise.resolve(actions.boardAction(id,payload,expected)).finally(()=>{
      if(local.pending===game.moveCount) delete local.pending;
    });
  };
  page.onsubmit=event=>{
    if(!event.target.matches("[data-district-trade],[data-district-bid]")) return;
    event.preventDefault();
    const fields=new FormData(event.target);
    if(event.target.matches("[data-district-bid]")) send("district-bid",Number(fields.get("bid")));
    else send("district-trade",{offer:Number(fields.get("offer")),request:Number(fields.get("request")),cash:Number(fields.get("cash"))});
  };
  page.onclick=event=>{
    const button=event.target.closest("button");
    if(!button) return;
    if(button.hasAttribute("data-district-leave")) actions.leaveRoom();
    else if(button.hasAttribute("data-district-restart")) actions.boardRestart();
    else if(button.hasAttribute("data-district-view")) {
      local.flat=!local.flat;
      page.querySelector(".district-board-panel").classList.toggle("district-flat",local.flat);
      button.setAttribute("aria-pressed",String(local.flat));
    } else if(button.dataset.districtTile!==undefined) {
      local.tile=Number(button.dataset.districtTile);
      page.querySelector("[data-district-detail]").innerHTML=detailHtml(game,local.tile,name);
    } else if(button.dataset.districtAction) send(button.dataset.districtAction,button.dataset.districtPayload);
  };
  return ()=>{
    if(!clock||!clock.isConnected) return true;
    const seconds=Math.max(0,Math.ceil((game.phaseEndsAt-now())/1000));
    const label=game.stage==="travel"?"🎲":`${seconds}s`;
    if(clock.textContent!==label) clock.textContent=label;
    if((!seconds || game.players.some(uid=>!room.players.includes(uid))) && now() >= (local.retryAt||0)) {
      local.retryAt=now()+850;
      send("timeout","");
    }
    return false;
  };
}
