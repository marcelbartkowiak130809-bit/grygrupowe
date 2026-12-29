import { bindChessArrows } from "./chessArrows.js?v=20261217-23";
import { attackers, legalFour, localSquare } from "./fourChess.js?v=20261217-20";
import { chessInfo, chessMoveLog, chessPosition, chessTime } from "./chessGame.js?v=20261217-20";
import { serverNow } from "./firebase.js?v=20261217-16";
import { patchRoomView } from "./roomViewPatch.js?v=20261121-7";
import { escapeHtml } from "./utils.js?v=20261217-16";

const glyph = { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
const pieceNames = { k:"król", q:"hetman", r:"wieża", b:"goniec", n:"skoczek", p:"pion" };
const endings = {
  mate:"Mat", time:"Czas minął", resign:"Poddanie", left:"Gracz opuścił partię", agreement:"Remis za porozumieniem",
  stalemate:"Pat", material:"Brak materiału do mata", repetition:"Trzykrotne powtórzenie", fifty:"Reguła 50 ruchów",
};
const positions = new WeakMap();
const grades = {
  perfect:{ label:"Doskonały", symbol:"★" },
  good:{ label:"Dobry", symbol:"✓" },
  weak:{ label:"Słaby", symbol:"?!" },
  mistake:{ label:"Błąd", symbol:"??" },
};
const nick = (profiles,uid) => escapeHtml(profiles[uid]?.nick || "Gracz");
const clockText = ms => {
  const seconds = Math.ceil(ms/1000);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
};
const icon = (type,color) => `<span class="chess-piece chess-${color}" aria-hidden="true">${glyph[type]}︎</span>`;

function playerBar(game,profiles,color,captured,now) {
  const uid=(game.chessSeats||game.players)[color==="w"?0:1];
  const active=game.phase==="playing" && uid===game.currentUid;
  return `<div class="chess-player${active?" is-active":""}">
    <span class="chess-player-name">${icon("k",color)}<b>${nick(profiles,uid)}</b></span>
    <span class="chess-captured" aria-label="Zbite figury">${captured.map(move=>icon(move.captured,move.color==="w"?"b":"w")).join("")}</span>
    <time class="chess-clock" data-chess-clock="${color}">${clockText(chessTime(game,color,now))}</time>
  </div>`;
}

function chessBoard(position, ownColor, selected, moves, last, playable) {
  const cells=position.board().flat().map((piece,index)=>({piece,index}));
  if(ownColor==="b")cells.reverse();
  const checked=position.isCheck();
  const targets=new Map(moves.map(move=>[move.to,move]));
  return cells.map(({piece,index},offset)=>{
    const file="abcdefgh"[index%8],rank=8-Math.floor(index/8),square=file+rank;
    const target=targets.get(square), source=playable&&piece?.color===ownColor;
    const classes=["chess-cell",(index%8+Math.floor(index/8))%2?"dark":"light",
      square===selected?"is-selected":"",last&&(last.from===square||last.to===square)?"is-last":"",
      checked&&piece?.type==="k"&&piece.color===position.turn()?"is-check":"",
      target?(target.captured?"can-capture":"can-move"):""].join(" ");
    const label=piece?`${square}, ${piece.color==="w"?"białe":"czarne"}, ${pieceNames[piece.type]}`:square;
    const inner=`${offset%8===0?`<small class="chess-rank" aria-hidden="true">${rank}</small>`:""}${offset>=56?`<small class="chess-file" aria-hidden="true">${file}</small>`:""}${piece?icon(piece.type,piece.color):""}`;
    if(source||target)return `<button type="button" class="${classes}" data-chess-square="${square}" aria-label="${label}${target?", dostępny ruch":""}" ${source?`data-chess-source aria-pressed="${selected===square}"`:""}>${inner}</button>`;
    return `<div class="${classes}" data-chess-square="${square}" ${piece?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${inner}</div>`;
  }).join("");
}

function clearDrag(view) {
  const drag=view.drag;
  if(!drag)return;
  view.drag=null;
  drag.source.removeAttribute("data-chess-drag-origin");
  drag.hover?.removeAttribute("data-chess-drag-hover");
  for(const cell of drag.element.querySelectorAll("[data-chess-drag-target]"))cell.removeAttribute("data-chess-drag-target");
  drag.element.removeAttribute("data-chess-dragging");
  if(drag.element.hasPointerCapture(drag.id))drag.element.releasePointerCapture(drag.id);
}

function bindChessDrag(element, view, board, moveTo) {
  element.onpointerdown=event=>{
    const source=event.target.closest("[data-chess-source]");
    if(!source || event.button!==0 || !event.isPrimary || view.pending || view.drag)return;
    view.drag={element,source,id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  element.onpointermove=event=>{
    const drag=view.drag;
    if(drag?.id!==event.pointerId)return;
    if(!drag.moves){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;
      drag.moves=board.moves({square:drag.source.dataset.chessSquare,verbose:true});
      element.setPointerCapture(event.pointerId);
      element.setAttribute("data-chess-dragging","");
      drag.source.setAttribute("data-chess-drag-origin","");
      for(const move of drag.moves){
        element.querySelector(`[data-chess-square="${move.to}"]`).dataset.chessDragTarget=move.captured?"capture":"move";
      }
    }
    const rect=drag.source.getBoundingClientRect();
    element.style.setProperty("--chess-drag-x",`${event.clientX-(rect.left+rect.width/2)}px`);
    element.style.setProperty("--chess-drag-y",`${event.clientY-(rect.top+rect.height/2)}px`);
    drag.hover?.removeAttribute("data-chess-drag-hover");
    drag.hover=document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-chess-drag-target]");
    drag.hover?.setAttribute("data-chess-drag-hover","");
  };
  element.onpointerup=event=>{
    const drag=view.drag;
    if(drag?.id!==event.pointerId)return;
    const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-chess-square]");
    const square=element.contains(cell)?cell.dataset.chessSquare:"";
    clearDrag(view);
    if(drag.moves)moveTo(drag.source.dataset.chessSquare,square,drag.moves);
  };
  element.onpointercancel=event=>{if(view.drag?.id===event.pointerId)clearDrag(view);};
  element.onpointerleave=event=>{if(view.drag?.id===event.pointerId&&!view.drag.moves)clearDrag(view);};
  element.onlostpointercapture=event=>{if(event.target===element&&view.drag?.id===event.pointerId)clearDrag(view);};
}

function gradeBadge(grade) {
  const {label,symbol}=grades[grade];
  return `<span class="chess-grade grade-${grade}" title="${label}"><span aria-hidden="true">${symbol}</span><span class="chess-grade-label">${label}</span></span>`;
}

function historyMarkup(log,ply,live,reviews) {
  const rows=[];
  for(let i=0;i<log.length;i+=2){
    const button=index=>log[index]?`<button type="button" data-chess-ply="${index+1}" ${index+1===ply?'aria-current="step"':""}><span>${escapeHtml(log[index])}</span>${reviews?.[index]?gradeBadge(reviews[index].grade):""}</button>`:"<span></span>";
    rows.push(`<li><span>${i/2+1}.</span>${button(i)}${button(i+1)}</li>`);
  }
  return `<aside class="chess-history"><h2>Historia ruchów</h2>
    <ol class="chess-history-list">${rows.join("")||'<li class="chess-history-empty">Jeszcze bez ruchów</li>'}</ol>
    <div class="chess-history-controls">
      <button type="button" class="ghost" data-chess-ply="${ply-1}" aria-label="Poprzedni ruch" ${ply<=0?"disabled":""}>←</button>
      <button type="button" class="ghost" data-chess-ply="${ply+1}" aria-label="Następny ruch" ${ply>=log.length?"disabled":""}>→</button>
      <button type="button" class="ghost" data-chess-ply="live" ${live?"disabled":""}>Bieżąca pozycja</button>
    </div></aside>`;
}

function reviewMarkup(game,profiles,log,ply,view) {
  const reviews=view.reviews;
  const [white,black]=game.chessSeats||game.players;
  const active=reviews?.[ply-1];
  const player=(color,uid)=>{
    const own=reviews.filter(review=>review.color===color);
    const counts=Object.entries(grades).map(([grade,{label}])=>
      `<span class="grade-${grade}"><b>${own.filter(move=>move.grade===grade).length}</b> ${label}</span>`).join("");
    const turningPoint=reviews.findIndex(move=>move.color===color&&move.grade==="mistake");
    return `<div class="chess-review-player"><strong>${icon("k",color)} ${nick(profiles,uid)}</strong>
      <div class="chess-review-counts">${counts}</div>
      ${turningPoint>=0?`<button type="button" class="ghost" data-chess-ply="${turningPoint+1}">Obejrzyj błąd · ${escapeHtml(log[turningPoint])}</button>`:""}</div>`;
  };
  return `<section class="chess-review" aria-labelledby="chess-review-heading">
    <h2 id="chess-review-heading">Podsumowanie partii</h2>
    ${!log.length?'<p>Partia zakończyła się przed pierwszym ruchem.</p>'
      :view.reviewFailed?'<p>Analiza jest chwilowo niedostępna.</p>'
      :!reviews?'<p role="status">Oceniam ruchy…</p>'
      :`<div class="chess-review-players">${player("w",white)}${player("b",black)}</div>
        ${active?`<div class="chess-review-current"><b>${escapeHtml(log[ply-1])}</b> ${gradeBadge(active.grade)}
          ${active.alternative?`<span>Lepszy ruch w tej pozycji <strong>${escapeHtml(active.alternative)}</strong></span>`:""}</div>`:""}
        <p>Orientacyjna ocena silnika. Kliknij ruch w historii, aby zobaczyć pozycję.</p>`}
  </section>`;
}

function startReview(root,view,game,log) {
  const fail=()=>{
    view.reviewFailed=true;
    view.reviewWorker?.terminate();
    view.reviewWorker=null;
    if(root.isConnected&&positions.get(root)===view&&root.querySelector(".chess-review"))view.draw();
  };
  try {
    const worker=new Worker(new URL("./chessReviewWorker.js?v=20261217-20",import.meta.url),{type:"module"});
    view.reviewWorker=worker;
    worker.onmessage=({data})=>{
      if(!data.reviews)return fail();
      worker.terminate();
      view.reviewWorker=null;
      view.reviews=data.reviews;
      if(root.isConnected&&positions.get(root)===view&&root.querySelector(".chess-review"))view.draw();
    };
    worker.onerror=fail;
    worker.postMessage({fen:game.chessStartFen,moves:log});
  } catch {
    view.reviewFailed=true;
  }
}

export function renderChessGame(root, {room,accounts,currentUser}, actions) {
  if(room.game.fourChess)return renderFour(root,{room,accounts,currentUser},actions);
  const game=room.game, profiles={...room.playerProfiles,...accounts}, log=chessMoveLog(game);
  const key=JSON.stringify([room.roomId,currentUser,game.siteGameId||game.chessStartedAt]);
  let view=positions.get(root);
  if(view?.key!==key){
    if(view){clearDrag(view);view.reviewWorker?.terminate();}
    view={key,live:chessPosition(game),log:JSON.stringify(log)};
    positions.set(root,view);
  }
  const latest=JSON.stringify(log);
  const animateMove=view.log!==latest && view.ply===undefined && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(view.log!==latest){
    clearDrag(view);
    view.reviewWorker?.terminate();
    view.reviewWorker=null;
    view.reviews=null;
    view.reviewFailed=false;
    view.live=chessPosition(game);
    view.log=latest;
    view.selected="";
    view.promotion=null;
  }
  if(game.phase!=="playing"){view.selected="";view.promotion=null;}
  const ownColor=(game.chessSeats||game.players)[1]===currentUser?"b":"w", topColor=ownColor==="w"?"b":"w";
  const ply=view.ply??log.length, live=view.ply===undefined;
  const board=live?view.live:chessPosition(game,ply);
  const moves=board.history({verbose:true}), last=moves.at(-1);
  const turn=game.phase==="playing" && game.currentUid===currentUser;
  const playable=turn&&live&&!view.promotion;
  if(!playable)clearDrag(view);
  const targets=playable&&view.selected?board.moves({square:view.selected,verbose:true}):[];
  const header=game.phase==="result"?(game.winners?.length?`Wygrywa ${nick(profiles,game.winners[0])}`:"Remis")
    :turn?"Twój ruch":`Ruch gracza ${nick(profiles,game.currentUid)}`;
  const status=game.phase==="result"?(endings[game.chessEnd]||"Koniec partii"):!live?`Podgląd · ${ply}/${log.length}`:board.isCheck()?"Szach":"";
  const offer=game.chessDrawOffer;
  const commands=game.phase==="result"
    ? `${room.hostUid===currentUser&&game.players.length===2?'<button type="button" class="primary" data-chess-command="restart">Rewanż</button>':""}<button type="button" class="ghost" data-chess-command="lobby">Do pokoju</button>`
    : offer&&offer!==currentUser
      ? '<button type="button" class="ghost" data-chess-command="chess-accept">Przyjmij remis</button><button type="button" class="ghost" data-chess-command="chess-decline">Odrzuć</button>'
      : `<button type="button" class="ghost" data-chess-command="chess-offer" ${offer?"disabled":""}>${offer?"Remis zaproponowany":"Zaproponuj remis"}</button><button type="button" class="ghost" data-chess-command="chess-resign">Poddaj się</button>`;
  const promotion=view.promotion && `<div class="chess-promotion" role="group" aria-label="Promocja piona">
    <b>Wybierz figurę</b>${view.promotion.choices.map(type=>`<button type="button" class="ghost" data-chess-promote="${type}" aria-label="${pieceNames[type]}">${icon(type,ownColor)}</button>`).join("")}
    <button type="button" class="ghost" data-chess-promote="cancel" aria-label="Anuluj promocję">×</button></div>`;
  const now=serverNow(), draw=()=>renderChessGame(root,{room,accounts,currentUser},actions);
  view.draw=draw;
  const finished=game.phase==="result";
  if(finished&&log.length&&!view.reviews&&!view.reviewWorker&&!view.reviewFailed)startReview(root,view,game,log);
  const captured=color=>moves.filter(move=>move.color===color&&move.captured);
  patchRoomView(root,key,`<main class="page chess-page" data-chess-game>
    <header class="chess-heading"><h1>Szachy</h1><span role="status"><b>${header}</b>${status?` <small>${status}</small>`:""}</span></header>
    <div class="chess-layout"><section class="chess-play">
      ${playerBar(game,profiles,topColor,captured(topColor),now)}
      <div class="chess-board" aria-label="Szachownica">${chessBoard(board,ownColor,view.selected,targets,last,playable)}</div>
      ${playerBar(game,profiles,ownColor,captured(ownColor),now)}
      ${promotion||""}
    </section><div class="chess-side">${finished?reviewMarkup(game,profiles,log,ply,view):""}${historyMarkup(log,ply,live,finished?view.reviews:null)}<div class="chess-commands">${commands}</div></div></div>
    <footer class="chess-footer"><details><summary>Zasady</summary>${chessInfo.rules.map(rule=>`<p>${escapeHtml(rule)}</p>`).join("")}</details><button type="button" class="ghost" data-chess-command="leave">Wyjdź z pokoju</button></footer>
  </main>`);
  const expected={phase:game.phase,phaseEndsAt:game.phaseEndsAt};
  if(animateMove&&last){
    const from=root.querySelector(`[data-chess-square="${last.from}"]`)?.getBoundingClientRect();
    const to=root.querySelector(`[data-chess-square="${last.to}"]`);
    const target=to?.getBoundingClientRect();
    if(from&&target)to.querySelector(".chess-piece")?.animate(
      [{transform:`translate(${from.x-target.x}px,${from.y-target.y}px)`},{transform:"translate(0,0)"}],
      {duration:180,easing:"cubic-bezier(.18,.8,.3,1)"}
    );
  }
  const submit=async (kind,payload="")=>{
    if(view.pending)return;
    view.pending=true;
    try { await actions.boardAction(kind,payload,expected); }
    finally { view.pending=false; }
  };
  const moveTo=(from,to,moves)=>{
    const options=moves.filter(move=>move.to===to);
    if(!options.length||view.pending)return false;
    if(options[0].promotion){
      view.selected=from;
      view.promotion={from,to,choices:options.map(move=>move.promotion)};
      draw();
      root.querySelector("[data-chess-promote]")?.focus({preventScroll:true});
    }else{
      void submit("chess-move",`${from}|${to}`);
    }
    return true;
  };
  bindChessDrag(root.querySelector(".chess-board"),view,board,moveTo);
  const list=root.querySelector(".chess-history-list");
  if(live)list.scrollTop=list.scrollHeight;
  const main=root.querySelector("[data-chess-game]");
  main.onclick=event=>{
    const button=event.target.closest("button");
    if(!button||button.disabled||view.pending)return;
    if(button.hasAttribute("data-chess-ply")){
      clearDrag(view);
      const value=button.dataset.chessPly;
      view.ply=value==="live"||Number(value)===log.length?undefined:Number(value);
      view.selected="";
      view.promotion=null;
      draw();
    }else if(button.dataset.chessSquare){
      const square=button.dataset.chessSquare;
      if(!moveTo(view.selected,square,targets)){
        view.selected=view.selected===square?"":square;
        draw();
        if(event.detail===0)root.querySelector(".chess-cell.can-move,.chess-cell.can-capture")?.focus({preventScroll:true});
      }
    }else if(button.dataset.chessPromote){
      const choice=button.dataset.chessPromote;
      if(choice==="cancel"){view.promotion=null;draw();}
      else submit("chess-move",`${view.promotion.from}|${view.promotion.to}|${choice}`);
    }else if(button.dataset.chessCommand){
      const command=button.dataset.chessCommand;
      if(command==="leave")actions.leaveRoom();
      else if(command==="restart")actions.boardRestart();
      else if(command==="lobby")actions.returnToRoom();
      else if(command!=="chess-resign"||window.confirm("Poddać partię?"))submit(command);
    }
  };
  return ()=>{
    if(game.phase!=="playing")return;
    const now=serverNow();
    for(const node of main.querySelectorAll("[data-chess-clock]")){
      const ms=chessTime(game,node.dataset.chessClock,now);
      const value=clockText(ms);
      if(node.textContent!==value)node.textContent=value;
      node.classList.toggle("is-low",ms<15_000);
    }
    if(now>=game.phaseEndsAt && !view.timeout && now>=(view.retryTimeoutAt||0)){
      view.timeout=true;
      view.retryTimeoutAt=now+2000;
      Promise.resolve(actions.boardAction("timeout","",expected)).finally(()=>{view.timeout=false;});
    }
  };
}


const sides=["Czerwoni","Niebiescy","Żółci","Zieloni"];
const exits={mate:"Mat",stalemate:"Pat",time:"Koniec czasu",resign:"Poddanie",left:"Poza pokojem"};
const fourViews=new WeakMap();
function renderFour(root,{room,accounts,currentUser},actions){
  const g=room.game, ids=g.chessSeats, profiles={...room.playerProfiles,...accounts};
  const key=JSON.stringify(["four",room.roomId,currentUser,g.siteGameId,g.chessStartedAt]);
  const name=s=>nick(profiles,ids[s]);
  const mine=ids.indexOf(currentUser),seat=Math.max(0,mine);
  const turn=!g.finished&&mine===g.turnIndex;
  const arrows=g.teams&&!g.finished&&mine>=0&&!ids[(mine+2)%4].startsWith("bot:");
  let v=fourViews.get(root);
  if(v?.key!==key){
    v={key};
    fourViews.set(root,v);
  }
  const changed=v.ply!==g.moveCount;
  const animate=changed&&v.ply!=null&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(changed||!turn){clearDrag(v);v.selected="";}
  v.ply=g.moveCount;
  const legal=turn?legalFour(g):[];
  const bySource=square=>legal.filter(m=>m.from===square);
  const check=ids.map((_,s)=>!g.out?.[s]&&attackers(g,g.board,s).length>0);
  const last=g.lastFour;
  const tiles=[];
  for(let y=13;y>=0;y--)for(let x=0;x<14;x++){
    const sq=localSquare(x,y,seat);
    if(!sq)continue;
    const p=g.board[sq],s=Number(p?.[0]),t=p?.[1].toLowerCase();
    const neutral=g.out?.[s]&&!(g.ghost?.[s]&&t==="k");
    const target=legal.find(m=>m.from===v.selected&&m.to===sq);
    const classes=["chess-cell",(x+y)%2?"light":"dark",last&&(sq===last.from||sq===last.to)?"is-last":"",
      t==="k"&&check[s]?"is-check":"",sq===v.selected?"is-selected":"",target?(target.captured?"can-capture":"can-move"):""].join(" ");
    const label=p?sq+" · "+pieceNames[t]+" · "+(neutral?"neutralne":sides[s]):sq;
    tiles.push(`<button type="button" class="${classes}" style="grid-area:${14-y}/${x+1}" data-chess-square="${sq}" aria-label="${label}" ${turn&&s===seat?"data-chess-source":""}>${p?`<span aria-hidden="true" class="chess-piece fc-${neutral?"dead":s}">${glyph[t]}︎</span>`:""}</button>`);
  }
  const corners=[0,1,2,3].map(i=>{
    const s=(seat+i)%4;
    return `<div class="fc-corner fc-${s} fc-pos${i} ${!g.finished&&g.turnIndex===s?"fc-active":""}"><b>${name(s)}${s===mine?" · Ty":""}</b>
      <strong>${g.teams?(s===mine?"Ty":s===(mine+2)%4?"Partner":"Rywal"):Number(g.scores[ids[s]].toFixed(1))+" pkt"}</strong>
      ${g.out?.[s]?`<small>${exits[g.out[s]]}</small>`:`<time data-four-clock="${s}"></time>`}</div>`;
  }).join("");
  const winners=g.winners||[];
  const result=g.teams?(winners.length?"Wygrywają "+winners.map(id=>name(ids.indexOf(id))).join(" i "):"Remis"):
    (winners.length>1?"Remis · ":"Wygrywa ")+winners.map(id=>name(ids.indexOf(id))).join(", ");
  const status=g.finished?result:
    (turn?"Twój ruch":"Ruch · "+name(g.turnIndex))+(check[g.turnIndex]?" · Szach!":"");
  const history=[...(g.fourLog||[])].reverse().map((m,index)=>
    `<li class="fc-${Number(m.seat)}"><small>${Number(g.moveCount)-index}.</small> <span class="chess-piece">${glyph[m.kind||"p"]}︎</span>
      <b>${escapeHtml(m.from)} ${m.captured?"×":"→"} ${escapeHtml(m.to)}${m.promote?" ♛":""}</b> ${m.points?`<em>+${Number(m.points)}</em>`:""}</li>`).join("");
  const controls=g.finished&&room.hostUid===currentUser?
    `<button class="primary" data-fc="restart" ${room.players.length!==4?"disabled":""}>Rewanż</button><button class="ghost" data-fc="lobby">Do pokoju</button>`:
    !g.finished&&mine>=0&&!g.out?.[mine]?'<button class="ghost" data-fc="resign">Poddaj się</button>':"";
  patchRoomView(root,key,`<main class="page chess-page fc-page" data-chess-game>
    <header class="chess-heading"><div><p class="eyebrow">SZACHY · 4 OSOBY</p><h1>${g.teams?"Drużyny 2 na 2":"Każdy na każdego"}</h1></div>
    <div role="status">${status}<small>${g.finished?(endings[g.chessEnd]||"Koniec partii"):sides[g.turnIndex]+" · "+(g.moveCount+1)+". ruch"}</small></div></header>
    <div class="chess-layout"><div class="chess-board fc-board">${corners}${tiles.join("")}${arrows?' <svg class="fc-arrows" aria-hidden="true" viewBox="0 0 14 14"></svg>':""}</div>
    <aside class="fc-side">${g.teams?`<section class="fc-panel fc-team-list">
      ${[seat%2,1-seat%2].map((first,i)=>`<h3>${i?"Rywale":"Twoja drużyna"}${winners.includes(ids[first])?" 🏆":""}</h3>
      ${[first,first+2].map(s=>`<div class="fc-row fc-${s}"><span class="chess-piece">♚︎</span><b>${name(s)}</b><small>${exits[g.out?.[s]]||sides[s]}</small></div>`).join("")}`).join("")}
      ${arrows?'<p data-arrow-hint><span class="fc-mouse-tip">Prawy klik zaznacza pole na czerwono. Przeciągnij prawym przyciskiem, by narysować strzałkę.</span><span class="fc-touch-tip">Przytrzymaj pole, aż pojawi się obręcz. Puść, by zaznaczyć je na czerwono, lub przeciągnij, by narysować strzałkę.</span> Powtórz gest, by usunąć oznaczenie. Twoje strzałki są złote, partnera turkusowe.</p>':""}
      </section>
      <details class="fc-panel"><summary>Zasady gry w parach</summary>
      <p>Grasz z osobą naprzeciwko. Każdy rusza swoimi figurami. Nie możesz zbić figur partnera, a jego figury nie szachują Twojego króla.</p>
      <p>Pion awansuje na hetmana na 11. rzędzie od własnej krawędzi. Pierwszy mat wygrywa partię dla pary. Mat sprawdzamy na początku tury zagrożonego gracza.</p>
      <p>Pat oznacza remis. Poddanie, wyjście z partii lub utrata czasu oznaczają przegraną obu partnerów.</p></details>`:`
      <section class="fc-panel"><h3>${g.finished?"Wyniki":"Punkty"}</h3>
      ${[0,1,2,3].sort((a,b)=>g.scores[ids[b]]-g.scores[ids[a]]).map(s=>`<div class="fc-row fc-${s}"><span class="chess-piece">♚︎</span><b>${name(s)}</b><small>${exits[g.out?.[s]]||sides[s]}</small><strong>${Number(g.scores[ids[s]].toFixed(1))}</strong></div>`).join("")}</section>
      <details class="fc-panel"><summary>Zasady i punktacja</summary><p>Kolejność ruchów to czerwoni, niebiescy, żółci i zieloni. Gdy zostaje jedna osoba, wygrywa najlepszy wynik spośród całej czwórki.</p>
      <p>Pion i promowany hetman dają 1 pkt, skoczek 3, goniec i wieża 5, hetman 9. Pion na ósmym rzędzie od własnej krawędzi staje się hetmanem.</p>
      <p>Mat daje 20 pkt atakującym do podziału, pat 20 pkt graczowi bez ruchu. Liczy się pozycja na początku jego tury. Szach dwóch lub trzech królów jedną figurą daje 5 lub 20 pkt, hetmanem 1 lub 5 pkt.</p>
      <p>Szare figury można zbić bez punktów. Po poddaniu, wyjściu lub upływie czasu sam król gra dalej. Ostatni gracz dostaje po 20 pkt za każdego takiego aktywnego króla.</p>
      <p>Powtórzenie pozycji trzy razy, same króle lub 50 pełnych kolejek bez bicia i ruchu pionem dają po 10 pkt pozostałym graczom.</p></details>`}
      <section class="fc-panel"><h3>Ostatnie ruchy</h3><ol>${history||"<li>Partię zaczynają czerwoni.</li>"}</ol></section>
      <div class="fc-actions">${controls}<button class="ghost" data-fc="leave">Wyjdź</button></div>
    </aside></div></main>`);
  const el=root.querySelector(".fc-board");
  const cell=sq=>el.querySelector(`[data-chess-square="${sq}"]`);
  if(animate&&last){
    const a=cell(last.from).getBoundingClientRect(),b=cell(last.to).getBoundingClientRect();
    cell(last.to).querySelector("span")?.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:"translate(0,0)"}],{duration:245,easing:"ease-out"});
  }
  const expected={phase:g.phase,phaseEndsAt:g.phaseEndsAt,fourPly:g.moveCount,fourStart:g.chessStartedAt};
  async function send(action,payload=""){
    if(v.pending)return;
    v.pending=true;
    try{await actions.boardAction(action,payload,expected);}finally{v.pending=false;}
  }
  function move(from,to,moves){
    if(moves.some(m=>m.to===to))send("chess-move",from+"|"+to);
  }
  bindChessArrows(el,room,currentUser,()=>clearDrag(v));
  bindChessDrag(el,v,{moves:({square})=>bySource(square)},move);
  el.onclick=e=>{
    const sq=e.target.closest("[data-chess-square]")?.dataset.chessSquare;
    if(!sq||!turn||v.pending)return;
    if(bySource(v.selected).some(m=>m.to===sq))return send("chess-move",v.selected+"|"+sq);
    v.selected=v.selected!==sq&&bySource(sq).length?sq:"";
    for(const node of el.querySelectorAll(".chess-cell")){
      const at=node.dataset.chessSquare;
      node.classList.toggle("is-selected",at===v.selected);
      node.classList.remove("can-move","can-capture");
    }
    for(const m of bySource(v.selected))cell(m.to).classList.add(m.captured?"can-capture":"can-move");
  };
  root.querySelector(".fc-actions").onclick=e=>{
    const cmd=e.target.closest("[data-fc]")?.dataset.fc;
    if(cmd==="restart")actions.boardRestart();
    if(cmd==="leave")actions.leaveRoom();
    if(cmd==="lobby")actions.returnToRoom();
    if(cmd==="resign"&&confirm(g.teams?"Poddać partię? Oboje przegracie.":"Poddać partię? Twój król będzie poruszał się sam."))send("chess-resign");
  };
  function tick(){
    const now=serverNow();
    for(const node of el.querySelectorAll("[data-four-clock]")){
      const s=Number(node.dataset.fourClock);
      const ms=!g.finished&&s===g.turnIndex?Math.max(0,g.phaseEndsAt-now):g.chessClock[s];
      const time=clockText(ms);
      if(node.textContent!==time)node.textContent=time;
      node.classList.toggle("is-low",ms<15000);
    }
    if(!g.finished&&now>=g.phaseEndsAt&&now>=(v.retry||0)){v.retry=now+2000;send("timeout");}
  }
  tick();
  return tick;
}
