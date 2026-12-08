import { escapeHtml } from "./utils.js?v=20261208-13";

export const snakesMode = "board-weze-drabiny";
export const snakesDefaults = { snakesBoard:"garden", turnTime:30 };
export const snakesInfo = {
  id:snakesMode, name:"Węże i drabiny", icon:"🐍", art:snakesMode,
  players:"2–4 osoby", minPlayers:2, maxPlayers:4,
  description:"Rzuć kostką i ruszaj do mety. Drabiny skracają drogę, a węże odsyłają w dół planszy.",
  rules:[
    "Ruszaj się po polach zgodnie z liczbą wyrzuconych oczek.",
    "Jeśli zakończysz ruch u dołu drabiny, wspinasz się. Na głowie węża zjeżdżasz do jego ogona.",
    "Do wygranej potrzebujesz dokładnego rzutu na ostatnie pole. Za duży wynik zostawia pionek na miejscu.",
    "Po upływie czasu kostka rzuca się automatycznie.",
  ],
};

export const snakesBoards = {
  garden:{name:"Ogród · 36 pól", size:6, lifts:{3:11,7:17,14:25,22:32}, slides:{13:5,20:10,29:18,34:24}},
  ruins:{name:"Ruiny · 64 pola", size:8, lifts:{3:17,8:15,19:29,27:43,38:54,49:60}, slides:{21:12,31:14,39:24,52:36,58:42,62:50}},
};
const boardFor = id => Object.hasOwn(snakesBoards,id) ? snakesBoards[id] : snakesBoards.garden;
const diceMs = 380, stepMs = 120, specialMs = 560;
const paint = ["#44cae3","#f6ad56","#e68cba","#adce66"];

export function createSnakesGame(players,settings,now) {
  return {
    boardMode:snakesMode, phase:"playing", players, seats:[...players], board:settings.snakesBoard,
    currentUid:players[0], turnIndex:0, moveCount:0, phaseEndsAt:now+settings.turnTime*1000,
    positions:Object.fromEntries(players.map(uid=>[uid,1])),
    scores:Object.fromEntries(players.map(uid=>[uid,0])), finished:false,
  };
}

export function snakesAction(game,uid,action,settings,now,finish,random=Math.random) {
  const expired=now>=game.phaseEndsAt;
  if (action==="timeout" ? !expired : action!=="snakes-roll" || uid!==game.currentUid || expired || now<(game.turnOpensAt || 0)) {
    return "To nie jest moment na rzut.";
  }
  const actor=game.currentUid, board=boardFor(game.board), last=board.size**2;
  const roll=1+Math.floor(random()*6), from=game.positions[actor], target=from+roll;
  const stepped=target>last ? from : target;
  const landed=stepped===from ? from : board.lifts[stepped] || board.slides[stepped] || stepped;
  const kind=stepped===from ? "overshoot" : landed>stepped ? "ladder" : landed<stepped ? "snake" : "walk";
  const duration=diceMs+(stepped-from)*stepMs+(landed!==stepped?specialMs:0);
  game.positions[actor]=landed;
  game.lastMove={uid:actor,roll,from,stepped,landed,kind,startedAt:now,duration};
  game.moveCount++;
  if(landed===last) return finish(game,[actor]);
  game.turnIndex=(game.players.indexOf(actor)+1)%game.players.length;
  game.currentUid=game.players[game.turnIndex];
  game.turnOpensAt=now+duration+140;
  game.phaseEndsAt=game.turnOpensAt+settings.turnTime*1000;
}

const gridPoint = (cell,size) => {
  const row=Math.floor((cell-1)/size);
  const offset=(cell-1)%size;
  return [row%2 ? size-offset-.5 : offset+.5, size-row-.5];
};
const tokenPoint = (cell,size,seat) => {
  const [x,y]=gridPoint(cell,size);
  return [x+(seat%2===0?-.18:.18),y+(seat<2?.13:-.13)];
};

function routeHtml(from,to,size,kind) {
  const [x,y]=gridPoint(from,size),[tx,ty]=gridPoint(to,size);
  if (kind==="snake") {
    const gap=(ty-y)/3, d=`M${x},${y} C${x+.65},${y+gap} ${tx-.8},${ty-gap} ${tx},${ty}`;
    return `<g class="snakes-slide"><path data-snakes-route="${from}" d="${d}"/><path class="snakes-spots" d="${d}"/>
      <circle cx="${x}" cy="${y}" r=".17"/><circle class="snakes-eye" cx="${x-.055}" cy="${y-.035}" r=".023"/><circle class="snakes-eye" cx="${x+.055}" cy="${y-.035}" r=".023"/></g>`;
  }
  const length=Math.hypot(tx-x,ty-y), nx=(ty-y)/length*.1, ny=(x-tx)/length*.1;
  const rail=sign=>`M${x+nx*sign},${y+ny*sign}L${tx+nx*sign},${ty+ny*sign}`;
  const count=Math.ceil(length/.25);
  let rungs="";
  for(let i=1;i<count;i++){
    const cx=x+(tx-x)*i/count,cy=y+(ty-y)*i/count;
    rungs+=`M${cx-nx},${cy-ny}L${cx+nx},${cy+ny}`;
  }
  return `<g class="snakes-ladder"><path data-snakes-route="${from}" d="M${x},${y}L${tx},${ty}" visibility="hidden"/><path d="${rail(-1)} ${rail(1)} ${rungs}"/></g>`;
}

export function renderSnakesGame(game,accounts,currentUser,timer) {
  const board=boardFor(game.board),{size,lifts,slides}=board,seats=game.seats||game.players,last=game.lastMove;
  const name=uid=>escapeHtml(accounts[uid]?.nick||"Gracz");
  const own=game.currentUid===currentUser && !game.finished;
  const detail=!last ? "Pierwszy rzut otwiera wyścig." : last.kind==="overshoot" ?
    `${name(last.uid)}: za dużo oczek na metę.` :
    `${name(last.uid)}: ${last.stepped}${last.landed===last.stepped?"":` → ${last.landed} · ${last.kind==="ladder"?"drabina":"wąż"}`}`;
  const cells=Array.from({length:size**2},(_,i)=>{
    const cell=i+1,[x,y]=gridPoint(cell,size);
    const theme=cell===size**2?"goal":cell===1?"start":lifts[cell]?"lift":slides[cell]?"slide":(Math.floor(x)+Math.floor(y))%2?"alternate":"plain";
    return `<g class="snakes-cell snakes-${theme}"><rect x="${x-.49}" y="${y-.49}" width=".98" height=".98" rx=".08"/><text x="${x-.37}" y="${y-.23}">${cell}</text></g>`;
  }).join("");
  const routes=Object.entries(lifts).map(([from,to])=>routeHtml(Number(from),to,size,"ladder")).join("")+
    Object.entries(slides).map(([from,to])=>routeHtml(Number(from),to,size,"snake")).join("");
  const tokens=seats.map((uid,seat)=>{
    if(!game.players.includes(uid))return "";
    const [x,y]=tokenPoint(game.positions[uid],size,seat);
    return `<g class="snakes-token" data-snakes-token="${seat}" transform="translate(${x} ${y})" style="--token:${paint[seat]}"><circle r=".15"/><text y=".064">${seat+1}</text></g>`;
  }).join("");
  return `<section class="board-stage snakes-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${game.finished?"Meta!":own?"Twój rzut":`Rzuca ${name(game.currentUid)}`}</h1><p role="status">${detail}</p></div>${timer}</header>
    <div class="snakes-layout"><svg class="snakes-field snakes-field-${game.board}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Plansza, ${board.name}">${cells}${routes}${tokens}</svg>
    <aside class="snakes-controls"><div class="snakes-dice" data-snakes-die aria-label="${last?`${last.roll} oczek`:"Czeka na rzut"}">${last?["⚀","⚁","⚂","⚃","⚄","⚅"][last.roll-1]:"🎲"}</div>
      ${game.finished?"":`<button class="primary" type="button" data-snakes-roll ${own?"":"disabled"}>Rzuć kostką</button>`}
      <div class="snakes-roster">${seats.filter(uid=>game.players.includes(uid)).map(uid=>`<div style="--token:${paint[seats.indexOf(uid)]}"><i>${seats.indexOf(uid)+1}</i><span>${name(uid)}</span><b>${game.positions[uid]}</b></div>`).join("")}</div>
    </aside></div>
  </section>`;
}

const renderedMoves = new WeakMap();
export function bindSnakesGame(root,game,currentUser,clock,submit) {
  const field=root.querySelector(".snakes-field"), button=root.querySelector("[data-snakes-roll]");
  const key=`${game.siteGameId||game.startedAt||""}:${game.moveCount}`;
  let state=renderedMoves.get(field);
  if(state?.key!==key) {
    state={key,pending:false};
    renderedMoves.set(field,state);
    const move=game.lastMove, seat=(game.seats||game.players).indexOf(move?.uid);
    const token=field.querySelector(`[data-snakes-token="${seat}"]`);
    if(move && token && clock()<move.startedAt+move.duration && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.querySelector("[data-snakes-die]").animate([{rotate:"-28deg",scale:.8},{rotate:"12deg",scale:1.13},{rotate:"0deg",scale:1}],diceMs);
      const {size}=boardFor(game.board);
      const path=field.querySelector(`[data-snakes-route="${move.stepped}"]`);
      function frame(){
        if(!field.isConnected || renderedMoves.get(field)!==state)return;
        const time=clock()-move.startedAt, walk=Math.max(0,(time-diceMs)/stepMs);
        const value=Math.min(move.stepped,move.from+walk), fraction=value%1;
        const first=tokenPoint(Math.floor(value),size,seat), second=tokenPoint(Math.ceil(value),size,seat);
        let [x,y]=first.map((point,i)=>point+(second[i]-point)*fraction);
        if(path && move.stepped!==move.landed && walk>=move.stepped-move.from){
          const progress=Math.min(1,(time-diceMs-(move.stepped-move.from)*stepMs)/specialMs);
          const p=path.getPointAtLength(progress*path.getTotalLength());
          const center=gridPoint(move.stepped,size);
          x=p.x+(first[0]-center[0]);y=p.y+(first[1]-center[1]);
        }
        token.setAttribute("transform",`translate(${x} ${y})`);
        if(time<move.duration)requestAnimationFrame(frame);
      }
      frame();
    }
  }
  if(button)button.onclick=async()=>{
    if(button.disabled || state.pending || game.currentUid!==currentUser || clock()<(game.turnOpensAt||0))return;
    state.pending=true;
    try { await submit("snakes-roll",""); }
    finally { state.pending=false; }
  };
}
