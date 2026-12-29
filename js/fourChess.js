// Board keys are algebraic coordinates. A piece stores its seat and type.
// Uppercase K/R retain castling rights, q* is a promoted one-point queen.
const seats = [0,1,2,3];
const files = "abcdefghijklmn";
const straight = [[0,1],[0,-1],[1,0],[-1,0]];
const diagonal = [[1,1],[1,-1],[-1,1],[-1,-1]];
const adjacent = [...straight,...diagonal];
const knight = diagonal.flatMap(([x,y])=>[[2*x,y],[x,2*y]]);
const values = {p:1,n:3,b:5,r:5,q:9,k:20};
const type = piece=>piece?.[1].toLowerCase();
const owner = piece=>Number(piece?.[0]);
const allied = (g,a,b)=>a===b || (g.teams && a%2===b%2);

// Firebase may return the lobby roster in a different key order on each device.
export function teamSeats(room,players=room.players) {
  const others=players.filter(id=>id!==room.hostUid).sort((a,b)=>
    (room.joinedAt?.[a]||0)-(room.joinedAt?.[b]||0) || (a<b?-1:a>b?1:0));
  const partner=others.includes(room.settings?.chessPartner)?room.settings.chessPartner:others[1];
  const rivals=others.filter(id=>id!==partner);
  return [room.hostUid,rivals[0],partner,rivals[1]];
}
const coords = square=>[files.indexOf(square[0]),Number(square.slice(1))-1];
export function squareAt(x,y) {
  if(x<0||x>13||y<0||y>13||((x<3||x>10)&&(y<3||y>10)))return "";
  return files[x]+(y+1);
}
export function localSquare(x,y,seat) {
  for(let i=0;i<seat;i++) [x,y]=[y,13-x];
  return squareAt(x,y);
}
const forward = [[0,1],[1,0],[0,-1],[-1,0]];
const rank = (x,y,s)=>[y,x,13-y,13-x][s];
const active = (g,s)=>!g.out?.[s];
const live = (g,p)=>p && (active(g,owner(p)) || (type(p)==="k" && g.ghost?.[owner(p)]));
const price = (g,p)=>live(g,p)?(p.length===3?1:values[type(p)]):0;
const king = (board,s)=>Object.keys(board).find(k=>board[k]===s+"K"||board[k]===s+"k");
const contenders = g=>seats.filter(s=>active(g,s));

export function createFour(players,settings,now) {
  if(players.length!==4 || new Set(players).size!==4)throw new Error("Do gry potrzebne są cztery osoby.");
  const board={}, time=settings.chessMinutes*60000;
  for(const s of seats) for(let x=3;x<=10;x++){
    board[localSquare(x,0,s)]=s+(s%2?"RnbKqbnR":"RnbqKbnR")[x-3];
    board[localSquare(x,1,s)]=s+"p";
  }
  const game={boardMode:"board-szachy",fourChess:true,teams:settings.chessVariant==="teams",board,players:[...players],chessSeats:[...players],
    turnIndex:0,currentUid:players[0],phase:"playing",finished:false,chessStartedAt:now,phaseEndsAt:now+time,
    chessIncrementMs:settings.chessIncrement*1000,chessClock:seats.map(()=>time),scores:Object.fromEntries(players.map(id=>[id,0])),
    quiet:0,moveCount:0};
  game.positions=[positionKey(game)];
  return game;
}

// Attack rays stop on the first piece, including a neutral one.
export function attackers(g,board,s,square=king(board,s)) {
  if(!square)return [];
  const [x,y]=coords(square), hits=[];
  for(const [dx,dy] of [...adjacent,...knight]){
    const jump=Math.abs(dx)+Math.abs(dy)===3;
    for(let d=1;d<=14;d++){
      const at=squareAt(x+d*dx,y+d*dy);
      if(!at)break;
      const p=board[at];
      if(!p){if(jump)break;continue;}
      if(!allied(g,owner(p),s)&&live(g,p)){
        const t=type(p),[fx,fy]=forward[owner(p)];
        if(jump?t==="n":t==="q"||t===(dx*dy?"b":"r")||
          (d===1&&(t==="k"||(t==="p"&&dx*dy&&dx*fx+dy*fy===-1))))hits.push(at);
      }
      break;
    }
  }
  return hits;
}
function after(board,m) {
  const b={...board}, p=board[m.from];
  delete b[m.from];
  if(m.ep)delete b[m.ep];
  if(m.rook){delete b[m.rook];b[m.cross]=p[0]+"r";}
  b[m.to]=m.promote?p[0]+"q*":p.toLowerCase();
  return b;
}
export function legalFour(g,s=g.turnIndex,only="") {
  const board=g.board, moves=[], k=king(board,s);
  if(!k||(!active(g,s)&&!g.ghost?.[s]))return [];
  for(const from of only?[only]:Object.keys(board)){
    const piece=board[from];
    if(owner(piece)!==s||!live(g,piece))continue;
    const t=type(piece),[x,y]=coords(from);
    function add(to,extra={}){
      if(!to)return;
      const captured=board[extra.ep||to];
      if(captured&&(allied(g,owner(captured),s)||(type(captured)==="k"&&live(g,captured))))return;
      const m={from,to,...extra};
      if(captured)m.captured=captured;
      if(t==="p"&&rank(...coords(to),s)>=(g.teams?10:7))m.promote=true;
      if(!attackers(g,after(board,m),s,t==="k"?to:k).length)moves.push(m);
    }
    if(t==="p"){
      const [dx,dy]=forward[s],one=squareAt(x+dx,y+dy),two=squareAt(x+2*dx,y+2*dy);
      if(one&&!board[one]){
        add(one);
        if(rank(x,y,s)===1&&!board[two])add(two,{passed:one});
      }
      for(const sign of [-1,1]){
        const to=squareAt(x+dx+sign*dy,y+dy+sign*dx);
        if(board[to])add(to);
        else for(const ep of Object.values(g.passes||{})){
          if(ep.via===to&&board[ep.at]===ep.pawn&&live(g,ep.pawn))add(to,{ep:ep.at});
        }
      }
      continue;
    }
    const dirs={r:straight,b:diagonal,q:adjacent,n:knight,k:adjacent}[t];
    for(const [dx,dy] of dirs){
      for(let d=1;d<=14;d++){
        const to=squareAt(x+dx*d,y+dy*d);
        if(!to)break;
        add(to);
        if(board[to]||t==="n"||t==="k")break;
      }
    }
    if(piece[1]==="K"&&active(g,s)&&!attackers(g,board,s,k).length){
      for(const sign of [-1,1]){
        const step=d=>squareAt(x+(s%2?0:sign*d),y+(s%2?sign*d:0));
        let d=1;
        while(step(d)&&!board[step(d)])d++;
        const cross=step(1);
        if(d>2&&board[step(d)]===s+"R"&&!attackers(g,after(board,{from,to:cross}),s,cross).length)
          add(step(2),{rook:step(d),cross});
      }
    }
  }
  return moves;
}
function positionKey(g){
  return [g.turnIndex,...Object.keys(g.board).sort().map(k=>k+g.board[k]),...Object.values(g.passes||{}).map(e=>e.via)].join("");
}
function award(g,s,n){
  const id=g.chessSeats[s];
  g.scores[id]=(g.scores[id]||0)+n;
}
function play(g,s,m){
  const piece=g.board[m.from], next=after(g.board,m);
  let points=g.teams?0:price(g,m.captured);
  const checks=g.teams?0:contenders(g).filter(i=>i!==s&&attackers(g,next,i).some(at=>at===m.to||at===m.cross)).length;
  if(checks>=2)points+=(type(next[m.to])==="q"?[0,0,1,5]:[0,0,5,20])[checks];
  if(active(g,s))award(g,s,points);
  g.board=next;
  g.passes ||= {};
  for(const [id,e] of Object.entries(g.passes))if(next[e.at]!==e.pawn)delete g.passes[id];
  if(m.passed)g.passes["s"+s]={via:m.passed,at:m.to,pawn:piece};
  const reset=!!m.captured||type(piece)==="p";
  if(reset)g.positions=[];
  g.quiet=reset?0:g.quiet+1;
  g.moveCount++;
  g.lastFour={...m,kind:type(piece),seat:s,points:active(g,s)?points:0};
  g.fourLog=[...(g.fourLog||[]).slice(-79),g.lastFour];
}
function eliminate(g,s,reason){
  g.out={...g.out,[s]:reason};
  g.ghost={...g.ghost,[s]:reason==="time"||reason==="resign"||reason==="left"};
  g.positions=[];
  g.quiet=0;
}
function teamEnd(g,reason,finish,loser=null){
  g.chessEnd=reason;
  const winners=loser===null?[]:g.chessSeats.filter((_,s)=>!allied(g,s,loser));
  finish(g,winners);
}
function end(g,reason,finish){
  if(g.teams)return teamEnd(g,reason,finish);
  const remaining=contenders(g);
  if(remaining.length===1)award(g,remaining[0],20*seats.filter(i=>g.ghost?.[i]).length);
  else remaining.forEach(i=>award(g,i,10));
  const top=Math.max(...g.chessSeats.map(id=>g.scores[id]));
  g.chessEnd=reason;
  finish(g,g.chessSeats.filter(id=>g.scores[id]===top),g.scores);
}
function advance(g,now,finish){
  // Resolve mate only when the threatened army is due to move.
  while(contenders(g).length>1){
    const s=g.turnIndex=(g.turnIndex+1)%4;
    delete g.passes?.["s"+s];
    if(!active(g,s)&&!g.ghost?.[s])continue;
    const moves=legalFour(g,s);
    if(!moves.length){
      const threats=attackers(g,g.board,s);
      if(g.teams){
        if(!threats.length)return teamEnd(g,"stalemate",finish);
        eliminate(g,s,"mate");
        return teamEnd(g,"mate",finish,s);
      }
      if(threats.length){
        const by=[...new Set(threats.map(at=>owner(g.board[at])))].filter(i=>active(g,i));
        by.forEach(i=>award(g,i,20/by.length));
      }else if(active(g,s))award(g,s,20);
      else contenders(g).forEach(i=>award(g,i,20/contenders(g).length));
      eliminate(g,s,threats.length?"mate":"stalemate");
      continue;
    }
    if(!active(g,s)){
      // Stable choice across retries of the same multiplayer transaction.
      moves.sort((a,b)=>a.to.localeCompare(b.to));
      play(g,s,moves[(g.moveCount*31+s*7)%moves.length]);
      continue;
    }
    g.currentUid=g.chessSeats[s];
    g.phaseEndsAt=now+g.chessClock[s];
    const key=positionKey(g);
    g.positions=[...(g.positions||[]),key];
    if(g.positions.filter(p=>p===key).length>=3)return end(g,"repetition",finish);
    if(g.quiet>=50*(contenders(g).length+seats.filter(i=>g.ghost?.[i]).length))return end(g,"fifty",finish);
    if(Object.values(g.board).every(p=>!live(g,p)||type(p)==="k"))return end(g,"material",finish);
    return;
  }
  end(g,"last",finish);
}
export function reconcileFour(g,players,now,finish){
  if(g.finished)return false;
  const missing=contenders(g).filter(s=>!players.includes(g.chessSeats[s]));
  if(!missing.length)return false;
  missing.forEach(s=>eliminate(g,s,"left"));
  if(g.teams){
    teamEnd(g,"left",finish,missing.every(i=>allied(g,i,missing[0]))?missing[0]:null);
    return true;
  }
  if(!active(g,g.turnIndex)||contenders(g).length<=1)advance(g,now,finish);
  return true;
}
export function fourAction(g,uid,action,payload,players,now,finish){
  if(g.finished||!players.includes(uid)||!g.chessSeats.includes(uid))return "Nie grasz w tej partii.";
  if(reconcileFour(g,players,now,finish))return;
  const s=g.turnIndex, seat=g.chessSeats.indexOf(uid);
  if(now>=g.phaseEndsAt){
    g.chessClock[s]=0;
    eliminate(g,s,"time");
    if(g.teams)return teamEnd(g,"time",finish,s);
    return advance(g,now,finish);
  }
  if(action==="timeout")return;
  if(!active(g,seat))return "Twoja gra już się zakończyła.";
  if(action==="chess-resign"){
    eliminate(g,seat,"resign");
    if(g.teams)return teamEnd(g,"resign",finish,seat);
    if(seat===s||contenders(g).length<=1)advance(g,now,finish);
    return;
  }
  if(uid!==g.currentUid)return "Poczekaj na swoją kolej.";
  if(!/^[a-n](?:[1-9]|1[0-4])\|[a-n](?:[1-9]|1[0-4])$/.test(payload))return "Ten ruch jest niedozwolony.";
  const [from,to]=String(payload).split("|");
  const move=action==="chess-move"&&legalFour(g,s,from).find(m=>m.from===from&&m.to===to);
  if(!move)return "Ten ruch jest niedozwolony.";
  g.chessClock[s]=g.phaseEndsAt-now+g.chessIncrementMs;
  play(g,s,move);
  advance(g,now,finish);
}
export function fourBot(g,uid,level){
  if(g.finished||uid!==g.currentUid)return null;
  const s=g.turnIndex,noise={easy:8,normal:3,hard:1,expert:.35}[level]??3;
  const ranked=legalFour(g).map(m=>{
    const b=after(g.board,m), p=b[m.to];
    const danger=attackers(g,b,s,m.to).length>0;
    const checks=contenders(g).filter(i=>!allied(g,s,i)&&attackers(g,b,i).includes(m.to)).length;
    const score=price(g,m.captured)+(m.promote?7:0)+(m.rook?1:0)+checks*1.6
      +(type(p)==="p" ? .4 : 0)-(danger?values[type(p)]*(level==="easy" ? .15 : .85):0)+Math.random()*noise;
    return {m,score};
  }).sort((a,b)=>b.score-a.score);
  const best=ranked[0]?.m;
  return best?{action:"chess-move",payload:best.from+"|"+best.to}:null;
}
