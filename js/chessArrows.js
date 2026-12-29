import { getFirebaseSession, serverNow } from "./firebase.js?v=20261217-16";

const lifetime=12000;
let active;

export function stopChessArrows(){
  active?.dispose();
  active=null;
}

export function arrowGeometry(from,to){
  const [x,y]=from, dx=to[0]-x, dy=to[1]-y;
  const length=Math.hypot(dx,dy);
  if(!length)return "";
  const angle=Math.atan2(dy,dx)*180/Math.PI;
  return {angle,length,x,y};
}

// A line with identical endpoints represents a single highlighted square.
export function toggleChessHint(lines,from,to){
  const line=from+"-"+to;
  return lines.includes(line)?lines.filter(v=>v!==line):[...lines,line].slice(-8);
}

function draw(layer,cells,list,kind){
  const svg="http://www.w3.org/2000/svg";
  for(const arrow of layer.querySelectorAll("."+kind))arrow.remove();
  for(const line of list){
    const [a,b]=line.split("-");
    if(!cells.has(a)||!cells.has(b))continue;
    if(a===b){
      if(kind==="fc-preview")continue;
      const [x,y]=cells.get(a);
      const mark=document.createElementNS(svg,"rect");
      mark.setAttribute("class",kind+" fc-mark");
      mark.setAttribute("data-square",a);
      mark.setAttribute("x",x-.46);
      mark.setAttribute("y",y-.46);
      mark.setAttribute("width",".92");
      mark.setAttribute("height",".92");
      mark.setAttribute("rx",".07");
      layer.prepend(mark);
      continue;
    }
    const geometry=arrowGeometry(cells.get(a),cells.get(b));
    if(!geometry)continue;
    const {x,y,length,angle}=geometry;
    const path=document.createElementNS(svg,"path");
    path.setAttribute("class",kind);
    path.setAttribute("transform",`translate(${x} ${y}) rotate(${angle})`);
    path.setAttribute("d",`M .05 -.092 H ${length-.48} v -.17 L ${length} 0 l -.48 .262 v -.17 H .05 a .092 .092 0 0 1 0 -.184 Z`);
    layer.append(path);
  }
}

// Coordinates stay in the shared board notation. Each client rotates them locally.
export function bindChessArrows(board,room,uid,cancelPiece){
  const g=room.game, seat=g.chessSeats.indexOf(uid),partner=g.chessSeats[(seat+2)%4];
  if(!g.teams||g.finished||seat<0||!partner||partner.startsWith("bot:"))return stopChessArrows();
  const key=JSON.stringify([room.roomId,g.siteGameId,uid,partner]);
  if(active?.key===key&&active.board===board)return;
  stopChessArrows();
  const layer=board.querySelector(".fc-arrows");
  const hint=board.closest(".fc-page").querySelector("[data-arrow-hint]");
  const cells=new Map([...board.querySelectorAll("[data-chess-square]")].map(el=>
    [el.dataset.chessSquare,[Number(el.style.gridColumnStart)-.5,Number(el.style.gridRowStart)-.5]]));
  const events=new AbortController();
  let own=[],drag,hold,ignoreTap=false,localTimer,remoteTimer,unsubscribe,write,timestamp,disconnect,closed=false;
  active={key,board,dispose(){
    closed=true;
    clearHold();
    board.removeAttribute("data-arrow-start");
    events.abort();
    clearTimeout(localTimer);
    clearTimeout(remoteTimer);
    unsubscribe?.();
    if(write)write(null).then(()=>disconnect?.cancel()).catch(()=>{});
    layer.replaceChildren();
  }};
  const error=()=>{if(!closed)hint.textContent="Brak połączenia z partnerem. Oznaczenia widzisz tylko Ty.";};
  const publish=()=>{
    if(!write)return;
    const packet=own.length?{lines:own.join(","),sentAt:timestamp()}:null;
    write(packet).catch(error);
  };
  function update(lines){
    own=lines;
    clearTimeout(localTimer);
    draw(layer,cells,own,"fc-own");
    publish();
    if(own.length)localTimer=setTimeout(()=>update([]),lifetime);
  }
  async function connect(){
    const db=await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js");
    if(closed)return;
    if(getFirebaseSession()?.uid!==uid||!g.siteGameId)return error();
    const base="chessArrows/"+room.roomId+"/"+g.siteGameId+"/";
    const database=db.getDatabase();
    const outgoing=db.ref(database,base+uid+"/"+partner);
    disconnect=db.onDisconnect(outgoing);
    await disconnect.remove();
    if(closed)return;
    timestamp=db.serverTimestamp;
    write=value=>db.set(outgoing,value);
    unsubscribe=db.onValue(db.ref(database,base+partner+"/"+uid),snapshot=>{
      if(closed)return;
      const data=snapshot.val();
      clearTimeout(remoteTimer);
      const left=Math.min(lifetime,lifetime+Number(data?.sentAt)-serverNow());
      draw(layer,cells,left>0&&typeof data?.lines==="string"?data.lines.split(","):[],"fc-partner");
      if(left>0)remoteTimer=setTimeout(()=>draw(layer,cells,[],"fc-partner"),left);
    },error);
    if(own.length)publish();
  }
  connect().catch(error);
  const on=(type,fn,options={})=>board.addEventListener(type,fn,{signal:events.signal,...options});
  const square=event=>{
    const el=document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-chess-square]");
    return board.contains(el)?el.dataset.chessSquare:"";
  };
  on("contextmenu",event=>event.preventDefault());
  function clearHold(){
    clearTimeout(hold?.timer);
    hold=null;
  }
  // Until the hold completes, leave ordinary taps, scrolling and piece drags alone.
  on("pointerdown",event=>{
    clearHold();
    ignoreTap=false;
    if(event.pointerType!=="touch"||!event.isPrimary||drag)return;
    const from=square(event);
    if(!from)return;
    const id=event.pointerId;
    hold={id,x:event.clientX,y:event.clientY,timer:setTimeout(()=>{
      hold=null;
      if(!board.isConnected||!board.hasPointerCapture(id)&&!event.target.hasPointerCapture(id))return;
      cancelPiece();
      drag={from,id,touch:true};
      board.setPointerCapture(id);
      board.setAttribute("data-arrow-start",from);
      const [cx,cy]=cells.get(from);
      const ring=document.createElementNS(layer.namespaceURI,"circle");
      ring.setAttribute("cx",cx);
      ring.setAttribute("cy",cy);
      ring.setAttribute("r",".43");
      layer.append(ring);
    },430)};
  },{capture:true});
  on("pointermove",event=>{
    if(hold?.id===event.pointerId&&Math.hypot(event.clientX-hold.x,event.clientY-hold.y)>=6)clearHold();
  },{capture:true});
  on("touchmove",event=>{
    if(drag?.touch&&event.cancelable)event.preventDefault();
  },{passive:false});
  on("click",event=>{
    if(!ignoreTap||event.detail===0)return;
    ignoreTap=false;
    event.preventDefault();
    event.stopImmediatePropagation();
  },{capture:true});
  on("pointerdown",event=>{
    if(event.button!==2||event.buttons!==2||drag)return;
    const from=square(event);
    if(!from)return;
    event.preventDefault();
    drag={from,id:event.pointerId};
    board.setPointerCapture(event.pointerId);
  });
  on("pointermove",event=>{
    if(drag?.id===event.pointerId)draw(layer,cells,[drag.from+"-"+square(event)],"fc-preview");
  });
  function cancel(event){
    if(hold?.id===event.pointerId)clearHold();
    if(drag?.id!==event.pointerId)return;
    if(drag.touch){
      ignoreTap=true;
      board.removeAttribute("data-arrow-start");
      layer.querySelector("circle")?.remove();
    }
    drag=null;
    draw(layer,cells,[],"fc-preview");
  }
  on("pointercancel",cancel);
  on("lostpointercapture",event=>{if(event.target===board)cancel(event);});
  on("pointerup",event=>{
    if(hold?.id===event.pointerId)clearHold();
    if(drag?.id!==event.pointerId)return;
    const {from,touch}=drag,to=square(event);
    cancel(event);
    if(!to||(!touch&&event.button!==2))return;
    update(toggleChessHint(own,from,to));
  });
}
