import { escapeHtml } from "./utils.js?v=20261208-13";

export const cupTossMode = "board-kubki";
export const cupTossInfo = {
  id:cupTossMode, name:"Rzut do kubków", icon:"🎾", art:cupTossMode,
  players:"2–4 osoby", minPlayers:2, maxPlayers:4,
  description:"Rzucaj piłką tenisową do plastikowych kubków. Ustaw kierunek, wysokość i siłę rzutu.",
  rules:[
    "Przeciągnij piłkę do siebie i puść lub użyj suwaków. Możesz trafić z powietrza albo po odbiciu od stołu.",
    "Każdy gracz ma własny zestaw kubków. Trafiony kubek znika z twojego zestawu i daje tyle punktów, ile ma na etykiecie.",
    "Po równej liczbie prób wygrywa najlepszy wynik. Upływ czasu zużywa próbę.",
  ],
};

const target = (x,y,points) => ({x,y,points});
export const cupLayouts = {
  triangle:{name:"Trójkąt",cups:[target(0,1.52,1),target(-.12,1.72,2),target(.12,1.72,2),target(-.24,1.91,3),target(0,1.91,3),target(.24,1.91,3)]},
  slalom:{name:"Zygzak",cups:[target(-.30,1.28,1),target(.23,1.48,2),target(-.19,1.70,2),target(.32,1.93,3),target(0,2.13,4)]},
  long:{name:"Długi stół",cups:[target(-.22,1.64,2),target(.22,1.64,2),target(0,1.92,3),target(-.30,2.15,4),target(.30,2.15,4),target(0,2.36,5)]},
};
export const cupTossDefaults = {cupLayout:"triangle",rounds:6,turnTime:30};
export const cupTossRounds = [4,6,8];
const cupHeight = .13, rimRadius = .081, ballRadius = .033;
const tableHalf = .57, tableLength = 2.6, gravity = 9.81;
const dt = 1/120, frameMs = 1000/40;
const start = {x:0,y:.14,z:.28};
const radians = degrees => degrees * Math.PI / 180;
const layoutFor = id => Object.hasOwn(cupLayouts,id) ? cupLayouts[id] : cupLayouts.triangle;
const sample = ({x,y,z}) => [x,y,z].map(value=>Math.round(value*1000)/1000);

function launch({direction,elevation,power}) {
  const speed = 1.65 + power * .046;
  const horizontal = speed * Math.cos(radians(elevation));
  return {
    x:horizontal*Math.sin(radians(direction)),
    y:horizontal*Math.cos(radians(direction)),
    z:speed*Math.sin(radians(elevation)),
  };
}

export function simulateCupToss(cups,cleared,aim) {
  const velocity = launch(aim);
  let position = {...start}, bounces = 0, rim = false;
  const path = [sample(position)];
  for (let step=1;step<=360;step++) {
    const previous = position;
    velocity.z -= gravity * dt;
    position = {x:previous.x+velocity.x*dt,y:previous.y+velocity.y*dt,z:previous.z+velocity.z*dt};
    const entryHeight = cupHeight + ballRadius;
    if (previous.z >= entryHeight && position.z < entryHeight) {
      const progress = (previous.z-entryHeight)/(previous.z-position.z);
      const x = previous.x + (position.x-previous.x)*progress;
      const y = previous.y + (position.y-previous.y)*progress;
      const index = cups.findIndex((cup,i) => !cleared[i] && Math.hypot(x-cup.x,y-cup.y) < rimRadius+ballRadius);
      if (index >= 0) {
        const cup = cups[index], distance = Math.hypot(x-cup.x,y-cup.y);
        if (distance <= rimRadius-ballRadius) {
          path.push(sample({x,y,z:entryHeight}),sample({x:cup.x,y:cup.y,z:ballRadius}));
          return {path,index,bounces,rim};
        }
        const nx = (x-cup.x)/distance, ny = (y-cup.y)/distance;
        const normal = velocity.x*nx+velocity.y*ny;
        velocity.x = (velocity.x - 1.6*Math.min(0,normal)*nx)*.63;
        velocity.y = (velocity.y - 1.6*Math.min(0,normal)*ny)*.63;
        velocity.z *= -.54;
        position.z = entryHeight;
        rim = true;
      }
    }
    if (position.z < ballRadius && Math.abs(position.x) < tableHalf && position.y >= 0 && position.y <= tableLength) {
      position.z = ballRadius;
      if (Math.abs(velocity.z) < .7) break;
      velocity.z *= -.68;
      velocity.x *= .84;
      velocity.y *= .84;
      bounces++;
    }
    if (step % 3 === 0) path.push(sample(position));
    if (position.z < -.48 || Math.abs(position.x) > 1.05 || position.y > 3.2) break;
  }
  return {path,index:-1,bounces,rim};
}

export function createCupToss(players,settings,now) {
  return {
    boardMode:cupTossMode, phase:"playing", players, seats:[...players], layout:settings.cupLayout,
    currentUid:players[0], turnIndex:0, moveCount:0, phaseEndsAt:now+settings.turnTime*1000,
    attempts:settings.rounds, scores:Object.fromEntries(players.map(player=>[player,0])),
    throws:Object.fromEntries(players.map(player=>[player,0])), cleared:{}, finished:false,
  };
}

const botSkill = {easy:.40, normal:.62, hard:.78, expert:.90};
const botTargets = new Map();
const payloadFor = ({direction,elevation,power}) => `${direction},${elevation},${power}`;

export function cupTossBotAction(game, uid, difficulty, random = Math.random) {
  const layout = layoutFor(game.layout);
  const cleared = game.cleared?.[uid] || {};
  const skill = botSkill[difficulty] ?? botSkill.normal;
  const randomInt = (min,max) => min + Math.floor(random() * (max-min+1));
  const open = layout.cups.map((cup,index)=>({...cup,index})).filter(cup=>!cleared[cup.index]);
  // Less accurate bots sometimes release a shot without calibrating its power.
  if (!open.length || random() >= skill) {
    const target = open[randomInt(0,open.length-1)];
    const angle = target ? Math.atan2(target.x,target.y-start.y)*180/Math.PI : 0;
    return {action:"cups-throw",payload:payloadFor({
      direction:Math.max(-28,Math.min(28,Math.round(angle)+randomInt(-9,9))),
      elevation:randomInt(14,47),power:randomInt(18,100),
    })};
  }
  const rack = layout.cups.map((_,index)=>cleared[index]?"1":"0").join("");
  const key = `${layout.name}:${rack}`;
  if (!botTargets.has(key)) {
    const candidates = [];
    for (const cup of open) {
      const direction = Math.round(Math.atan2(cup.x,cup.y-start.y)*180/Math.PI);
      for (const elevation of [12,16,21,27,34,41]) {
        for (let power=18;power<=100;power+=2) {
          const aim = {direction,elevation,power};
          if (simulateCupToss(layout.cups,cleared,aim).index === cup.index) candidates.push({aim,points:cup.points});
        }
      }
    }
    botTargets.set(key,candidates.sort((a,b)=>b.points-a.points));
  }
  const candidates = botTargets.get(key);
  const pool = difficulty==="expert" ? candidates.filter(shot=>shot.points===candidates[0]?.points) : candidates;
  const aim = pool[randomInt(0,pool.length-1)]?.aim || {direction:0,elevation:35,power:51};
  return {action:"cups-throw",payload:payloadFor(aim)};
}

export function cupTossAction(game,uid,action,payload,settings,now,finish) {
  const actor = game.currentUid;
  if (action === "timeout") {
    if (now < game.phaseEndsAt) return "Czas na rzut jeszcze trwa.";
    game.shot = null;
  } else {
    if (action !== "cups-throw" || uid !== actor || now >= game.phaseEndsAt ||
      now < (game.turnOpensAt || 0)) return "Ten rzut jest już niedostępny.";
    const values = /^(-?\d{1,2}),(\d{1,2}),(\d{1,3})$/.exec(String(payload));
    const [,direction,elevation,power] = values?.map(Number) || [];
    if (!values || Math.abs(direction)>28 || elevation<12 || elevation>55 || power<1 || power>100) return "Ustaw kierunek, wysokość i siłę rzutu.";
    const cups = layoutFor(game.layout).cups;
    const cleared = (game.cleared ||= {});
    cleared[actor] ||= {};
    const shot = simulateCupToss(cups,cleared[actor],{direction,elevation,power});
    const points = cups[shot.index]?.points || 0;
    if (points) {
      cleared[actor][shot.index] = true;
      game.scores[actor] += points;
    }
    game.shot = {...shot,uid:actor,points,startedAt:now,duration:(shot.path.length-1)*frameMs};
  }
  game.throws[actor]++;
  game.moveCount++;
  const next = Array.from({length:game.players.length},(_,i)=>
    game.players[(game.players.indexOf(actor)+i+1)%game.players.length]).find(player=>game.throws[player]<game.attempts);
  if (!next) {
    const best = Math.max(...game.players.map(player=>game.scores[player]));
    return finish(game,game.players.filter(player=>game.scores[player]===best),game.scores);
  }
  game.currentUid = next;
  game.turnIndex = game.players.indexOf(next);
  game.turnOpensAt = game.shot ? now+game.shot.duration+360 : now;
  game.phaseEndsAt = game.turnOpensAt+settings.turnTime*1000;
}

function project(x,y,z=0) {
  const scale = 1/(1+y*.35);
  return [400+x*590*scale,387-y*235*scale-z*410*scale,scale];
}

const [nearLeft, nearRight, farRight, farLeft] = [
  [-tableHalf,0],[tableHalf,0],[tableHalf,tableLength],[-tableHalf,tableLength],
].map(point=>project(...point).slice(0,2).join(" "));
const tabletop = `M${nearLeft}L${nearRight} ${farRight} ${farLeft}Z`;

function cupHtml({cup,index}) {
  const [x,y,scale] = project(cup.x,cup.y);
  return `<g class="cup-target cup-value-${cup.points}" data-cup="${index}" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse class="cup-shadow" rx="32" ry="8"/>
    <path class="cup-body" d="M-45-53L-29-8Q0 8 29-8L45-53Z"/>
    <path class="cup-shine" d="M-33-46-24-11-12-7-16-45Z"/>
    <ellipse class="cup-rim" cy="-53" rx="45" ry="12"/>
    <path class="cup-glint" d="M-38-55Q0-71 39-55"/>
    <text y="-21">${cup.points}</text>
  </g>`;
}

export function renderCupToss(game,accounts,currentUser,timer) {
  const layout = layoutFor(game.layout);
  const actor = game.finished ? game.shot?.uid || game.currentUid : game.currentUid;
  const own = actor === currentUser && !game.finished;
  const name = uid=>escapeHtml(accounts[uid]?.nick || "Gracz");
  const shots = game.throws?.[actor] || 0;
  const summary = game.shot?.points ? `${name(game.shot.uid)} +${game.shot.points} pkt${game.shot.bounces ? " po odbiciu" : ""}` :
    game.shot?.rim ? "Piłka odbiła się od brzegu kubka." :
    game.shot ? "Piłka minęła kubki." : game.moveCount ? "Minął czas na rzut." : layout.name;
  return `<section class="board-stage cup-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${game.finished ? "Koniec rzutów" : own ? "Twój rzut" : `Rzuca ${name(actor)}`}</h1>
    <p role="status">${summary}</p></div>${timer}</header>
    <svg class="cup-field" viewBox="0 0 800 440" role="img" aria-label="Stół z plastikowymi kubkami i piłką tenisową">
      <path class="cup-table-side" d="${tabletop}" transform="translate(0 13)"/>
      <path class="cup-table-top" d="${tabletop}"/>
      <path class="cup-table-lines" d="${tabletop} M400 ${project(0,tableLength)[1]}V387"/>
      <ellipse class="cup-ball-shadow" rx="17" ry="6" visibility="hidden"/>
      ${layout.cups.map((cup,index)=>({cup,index})).sort((a,b)=>b.cup.y-a.cup.y).map(cupHtml).join("")}
      <path class="cup-guide" visibility="hidden"/>
      <g class="cup-ball" visibility="hidden"><circle r="19"/><path d="M-16-10Q-3-4-7 17M6-17Q3-6 17 6"/></g>
    </svg>
    <div class="cup-bottom">
      <div class="cup-scores" aria-label="Wyniki graczy">${game.players.map(uid=>`<span>${name(uid)} <b>${game.scores[uid]} pkt</b> <small>${game.throws[uid]}/${game.attempts}</small></span>`).join("")}</div>
      ${game.finished ? "" : `<form class="cup-aim-controls" data-cup-form>
        <p>${own ? `Próba ${shots+1} z ${game.attempts} · przeciągnij piłkę albo ustaw rzut` : `Próba ${shots+1} z ${game.attempts}`}</p>
        <label>Kierunek<input type="range" min="-28" max="28" value="0" data-cup-direction ${own?"":"disabled"}></label>
        <label>Wysokość<input type="range" min="12" max="55" value="35" data-cup-elevation ${own?"":"disabled"}></label>
        <label>Siła<input type="range" min="1" max="100" value="51" data-cup-power ${own?"":"disabled"}></label>
        <button class="primary" type="submit" ${own?"":"disabled"}>Rzuć</button>
      </form>`}
    </div>
  </section>`;
}

const fieldState = new WeakMap();

export function bindCupToss(root,game,currentUser,clock,submit) {
  const field = root.querySelector(".cup-field"), ball = field.querySelector(".cup-ball");
  const shadow = field.querySelector(".cup-ball-shadow"), guide = field.querySelector(".cup-guide");
  const form = root.querySelector("[data-cup-form]");
  const controls = form && ["direction","elevation","power"].map(key=>form.querySelector(`[data-cup-${key}]`));
  const actor = game.currentUid, own = actor === currentUser && !game.finished;
  const key = `${game.siteGameId || game.startedAt || ""}:${game.moveCount}`;
  const moveBall = point => {
    const [x,y,scale] = project(...point), [sx,sy] = project(point[0],point[1]);
    ball.setAttribute("transform",`translate(${x} ${y}) scale(${scale})`);
    shadow.setAttribute("transform",`translate(${sx} ${sy}) scale(${scale})`);
  };
  const showRack = (uid,activeCup=-1) => {
    for (const cup of field.querySelectorAll("[data-cup]")) {
      const i = Number(cup.dataset.cup);
      cup.classList.toggle("is-cleared",i!==activeCup && Boolean(game.cleared?.[uid]?.[i]));
      cup.classList.remove("is-hit");
    }
  };
  let state = fieldState.get(field);
  if (state?.key !== key) {
    state = {key,pointer:null,pending:false};
    fieldState.set(field,state);
    const shot = game.shot;
    const animate = shot?.path?.length && clock() < shot.startedAt + shot.duration + 220 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    guide.setAttribute("visibility","hidden");
    const reset = () => {
      showRack(game.finished && shot ? shot.uid : actor);
      moveBall(sample(start));
      ball.setAttribute("visibility",game.finished ? "hidden" : "visible");
      shadow.setAttribute("visibility",game.finished ? "hidden" : "visible");
    };
    if (!animate) reset();
    else {
      showRack(shot.uid,shot.index);
      const hitCup = field.querySelector(`[data-cup="${shot.index}"]`);
      ball.setAttribute("visibility","visible");
      shadow.setAttribute("visibility","visible");
      function frame() {
        if (!field.isConnected || fieldState.get(field) !== state) return;
        const elapsed = Math.max(0,clock()-shot.startedAt);
        const fraction = Math.min(shot.path.length-1,elapsed/frameMs);
        const before = shot.path[Math.floor(fraction)], after = shot.path[Math.ceil(fraction)];
        moveBall(before.map((value,i)=>value+(after[i]-value)*(fraction%1)));
        if (elapsed < shot.duration + 220) {
          if (elapsed >= shot.duration) {
            ball.setAttribute("visibility","hidden");
            hitCup?.classList.add("is-hit");
          }
          requestAnimationFrame(frame);
        } else reset();
      }
      frame();
    }
  }
  const read = ()=>Object.fromEntries(["direction","elevation","power"].map((key,i)=>[key,Number(controls[i].value)]));
  const ready = () => {
    const now = clock();
    return own && !state.pending && now >= (game.turnOpensAt || 0) && now < game.phaseEndsAt;
  };
  const setControls = () => {
    const enabled = ready();
    for (const input of form?.elements || []) input.disabled = !enabled;
  };
  function preview(aim) {
    const v = launch(aim);
    const path = Array.from({length:9},(_,i)=>{
      const t = i*.033;
      return project(start.x+v.x*t,start.y+v.y*t,start.z+v.z*t-gravity*t*t/2).slice(0,2).join(" ");
    });
    guide.setAttribute("d",`M${path.join(" L")}`);
    guide.setAttribute("visibility","visible");
  }
  async function send({direction,elevation,power}) {
    if (!ready()) return;
    state.pending = true;
    setControls();
    guide.setAttribute("visibility","hidden");
    try { await submit("cups-throw",`${direction},${elevation},${power}`); }
    finally { state.pending = false; if (fieldState.get(field) === state) setControls(); }
  }
  const point = (event,matrix)=>new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix);
  const dragAim = event => {
    const end = point(event,state.inverse), dx = state.start.x-end.x, dy = end.y-state.start.y;
    return {
      direction:Math.round(Math.max(-28,Math.min(28,dx/3))),
      elevation:Number(controls[1].value),
      power:Math.round(Math.max(1,Math.min(100,dy*1.35))),
    };
  };
  field.onpointerdown = event => {
    if (!ready() || event.button!==0 || state.pointer!==null) return;
    const inverse = field.getScreenCTM().inverse(), pointer = point(event,inverse);
    const [x,y] = project(...sample(start));
    if (Math.hypot(pointer.x-x,pointer.y-y)>42) return;
    event.preventDefault();
    state.pointer = event.pointerId;
    state.start = pointer;
    state.inverse = inverse;
    field.setPointerCapture(event.pointerId);
  };
  field.onpointermove = event => {
    if (event.pointerId === state.pointer) preview(dragAim(event));
  };
  field.onpointerup = event => {
    if (event.pointerId !== state.pointer) return;
    const aim = dragAim(event);
    state.pointer = null;
    guide.setAttribute("visibility","hidden");
    if (aim.power >= 7) void send(aim);
  };
  field.onpointercancel = field.onlostpointercapture = event => {
    if (event.pointerId !== state.pointer) return;
    state.pointer = null;
    guide.setAttribute("visibility","hidden");
  };
  if (form) {
    setControls();
    form.oninput = () => { if (ready()) preview(read()); };
    form.onsubmit = event => { event.preventDefault(); void send(read()); };
  }
  return setControls;
}
