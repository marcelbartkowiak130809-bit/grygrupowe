import { escapeHtml } from "./utils.js?v=20261208-13";

export const capsMode = "board-kapsle";
export const capsInfo = {
  id:capsMode, name:"Kapsle", icon:"🏁", art:capsMode,
  players:"2–4 osoby", minPlayers:2, maxPlayers:4,
  description:"Pstrykaj kapslem po kredowym torze. Przed zakrętem odpuść siłę i celuj w następny odcinek.",
  rules:[
    "Przeciągnij swój kapsel do tyłu i puść, aby wystrzelić go w przeciwną stronę.",
    "Po wypadnięciu za linię kapsel wraca na miejsce, a kolejka przechodzi dalej.",
    "Pierwszy gracz za szachownicą wygrywa. Upływ czasu oznacza pominięcie ruchu.",
  ],
};
export const capsTracks = {
  courtyard:{name:"Szkolne podwórko",width:64,points:[[68,259],[220,259],[330,168],[490,168],[640,331],[790,331],[868,259],[960,259]]},
  park:{name:"Parkowy slalom",width:51,points:[[68,285],[210,285],[322,405],[485,405],[574,145],[747,145],[851,285],[960,285]]},
  beach:{name:"Kredą po promenadzie",width:58,points:[[68,172],[206,172],[300,342],[421,342],[530,230],[652,230],[748,385],[823,385],[889,325],[971,325]]},
};
export const capsDefaults = { capsTrack:"courtyard", turnTime:30 };
export const capsTrack = key => Object.hasOwn(capsTracks,key) ? capsTracks[key] : capsTracks.courtyard;
const finishX = 926;
const capsuleRadius = 13;
const maxVelocity = 15;
const drag = .942;
const stopVelocity = .21;
const paint = ["#37a2d0","#dc526d","#e9ac42","#75ad6c"];

function distanceToTrack(track,x,y) {
  let distance = Infinity;
  for (let i=1;i<track.points.length;i++) {
    const [ax,ay] = track.points[i-1], [bx,by] = track.points[i];
    const dx = bx-ax, dy = by-ay;
    const t = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx**2+dy**2)));
    distance = Math.min(distance,Math.hypot(x-ax-t*dx,y-ay-t*dy));
  }
  return distance;
}

export function simulateCapsShot(track, origin, aim) {
  const magnitude = Math.hypot(aim.x,aim.y);
  const speed = maxVelocity*Math.min(1,magnitude/100);
  let vx = aim.x/magnitude*speed, vy = aim.y/magnitude*speed;
  let {x,y} = origin;
  const path = [[x,y]];
  let outcome = "rest";
  while (Math.hypot(vx,vy) >= stopVelocity) {
    x += vx; y += vy;
    path.push([Math.round(x*10)/10,Math.round(y*10)/10]);
    if (distanceToTrack(track,x,y) > track.width-capsuleRadius) { outcome = "out"; break; }
    if (x >= finishX) { outcome = "finish"; break; }
    vx *= drag; vy *= drag;
  }
  const [endX,endY] = path.at(-1);
  return { path, outcome, duration:(path.length-1)*17, landing:outcome === "out" ? origin : {x:endX,y:endY} };
}

export function createCapsGame(players,settings,now) {
  const track = capsTrack(settings.capsTrack);
  const [,y] = track.points[0];
  return {
    boardMode:capsMode, phase:"playing", players, seats:[...players], track:settings.capsTrack,
    currentUid:players[0], turnIndex:0, moveCount:0, phaseEndsAt:now+settings.turnTime*1000,
    caps:Object.fromEntries(players.map((player,i)=>[player,{x:82,y:y+(i-(players.length-1)/2)*21}])),
    scores:Object.fromEntries(players.map(player=>[player,0])), finished:false,
  };
}

export function capsAction(game,uid,action,payload,settings,now,finish) {
  if (action === "timeout") {
    if (now < game.phaseEndsAt) return "Czas na strzał jeszcze trwa.";
    game.shot = null;
  } else {
    if (action !== "caps-flick" || uid !== game.currentUid || now >= game.phaseEndsAt ||
      now < (game.turnOpensAt || 0)) return "Ten strzał jest już niedostępny.";
    const parts = /^(-?\d{1,3}),(-?\d{1,3})$/.exec(String(payload));
    const aim = parts ? {x:Number(parts[1]),y:Number(parts[2])} : {x:0,y:0};
    const power = Math.hypot(aim.x,aim.y);
    if (power < 5 || power > 101) return "Przeciągnij kapsel, aby wybrać kierunek i siłę.";
    const origin = game.caps[uid];
    const { landing, path, outcome, duration } = simulateCapsShot(capsTrack(game.track),origin,aim);
    game.caps[uid] = landing;
    game.shot = { uid, path, outcome, duration, startedAt:now };
    if (outcome === "finish") {
      game.moveCount++;
      return finish(game,[uid]);
    }
  }
  game.moveCount++;
  game.turnIndex = (game.players.indexOf(game.currentUid)+1)%game.players.length;
  game.currentUid = game.players[game.turnIndex];
  game.turnOpensAt = game.shot ? now+game.shot.duration+(game.shot.outcome === "out" ? 350 : 160) : now;
  game.phaseEndsAt = game.turnOpensAt+settings.turnTime*1000;
}

export function renderCaps(game,accounts,currentUser,timer) {
  const track = capsTrack(game.track), seats = game.seats || game.players;
  const active = game.phase === "playing" && game.currentUid === currentUser;
  const name = uid => escapeHtml(accounts[uid]?.nick || `Gracz ${Math.max(0,seats.indexOf(uid))+1}`);
  const last = game.shot?.outcome;
  const description = last === "out" ? "Poza torem. Kapsel wraca na miejsce strzału." :
    last === "finish" ? `${name(game.shot.uid)} przekracza metę!` :
    game.moveCount && !game.shot ? "Poprzedni gracz stracił kolejkę." : "Pociągnij kapsel do tyłu, wyceluj i puść.";
  const finishY = track.points.at(-1)[1];
  const line = track.points.map(point=>point.join(",")).join(" ");
  const caps = seats.filter(uid=>game.players.includes(uid)).map((uid,i)=>{
    const {x,y} = game.caps[uid];
    return `<g class="caps-token${uid === game.currentUid && !game.finished ? " is-active" : ""}" data-caps-seat="${i}" transform="translate(${x} ${y})" style="--cap-paint:${paint[i]}">
      <circle r="20" class="caps-token-ring"/><circle r="14" class="caps-token-rim"/><circle r="10.5" class="caps-token-top"/><text y="4">${i+1}</text>
    </g>`;
  }).join("");
  return `<section class="board-stage caps-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${game.finished ? "Koniec wyścigu" : active ? "Twój strzał" : `Strzela ${name(game.currentUid)}`}</h1><p role="status">${description}</p></div>${timer}</header>
    <svg class="caps-field caps-field-${game.track}" viewBox="-12 0 1060 500" aria-label="${track.name}. Pociągnij swój kapsel do tyłu i puść." role="img">
      <defs><pattern id="caps-checker" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#f3f0e2"/><path d="M0 0h9v9H0zm9 9h9v9H9z" fill="#242b35"/></pattern></defs>
      <polyline class="caps-track-border" points="${line}" stroke-width="${track.width*2+4}"/>
      <polyline class="caps-track-fill" points="${line}" stroke-width="${track.width*2-4}"/>
      <polyline class="caps-track-guide" points="${line}"/>
      <rect x="${finishX-8}" y="${finishY-track.width+4}" width="16" height="${track.width*2-8}" fill="url(#caps-checker)"/>
      <text class="caps-label" x="75" y="${track.points[0][1]-track.width-12}">START</text>
      <text class="caps-label" x="${finishX}" y="${finishY-track.width-12}">META</text>
      <line class="caps-aim" x1="0" x2="0" y1="0" y2="0" visibility="hidden"/>
      ${caps}
    </svg>
    <div class="caps-bottom"><div class="caps-roster">${seats.filter(uid=>game.players.includes(uid)).map(uid=>`<span style="--cap-paint:${paint[seats.indexOf(uid)]}"><i></i>${name(uid)}${uid === currentUser ? " (ty)" : ""}</span>`).join("")}</div>
    ${game.finished ? "" : `<details class="caps-input-controls"><summary>Kierunek i siła</summary>
      <form data-caps-form><label>Kierunek <input data-caps-angle type="range" min="-180" max="180" value="0" aria-label="Kierunek w stopniach" ${active?"":"disabled"}></label>
      <label>Siła <input data-caps-power type="range" min="5" max="100" value="45" ${active?"":"disabled"}></label>
      <button class="primary" type="submit" ${active?"":"disabled"}>Pstryknij</button></form></details>`}</div>
  </section>`;
}

const controlsByField = new WeakMap();

export function bindCaps(root,game,currentUser,clock,submit) {
  const field = root.querySelector(".caps-field");
  const form = root.querySelector("[data-caps-form]");
  const angle = form?.querySelector("[data-caps-angle]"), power = form?.querySelector("[data-caps-power]");
  const guide = field.querySelector(".caps-aim");
  const ownTurn = game.phase === "playing" && game.currentUid === currentUser;
  const seat = uid => (game.seats || game.players).indexOf(uid);
  const own = game.caps[currentUser];
  const key = `${game.siteGameId || game.startedAt || ""}:${game.moveCount}`;
  let state = controlsByField.get(field);
  if (state?.key !== key) {
    if (state?.pointer != null && field.hasPointerCapture(state.pointer)) field.releasePointerCapture(state.pointer);
    state = { key, pointer:null, pending:false };
    controlsByField.set(field,state);
    guide.setAttribute("visibility","hidden");
    const shot = game.shot;
    const token = shot && field.querySelector(`[data-caps-seat="${seat(shot.uid)}"]`);
    if (token && shot.path?.length && clock() < shot.startedAt + shot.duration + 240 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const setPosition = ([x,y])=>token.setAttribute("transform",`translate(${x} ${y})`);
      function frame() {
        if (!field.isConnected || controlsByField.get(field)?.key !== key) return;
        const time = Math.max(0,clock()-shot.startedAt);
        const sample = Math.min(shot.path.length-1,time/17);
        const next = shot.path[Math.ceil(sample)], previous = shot.path[Math.floor(sample)];
        const fraction = sample%1;
        setPosition(previous.map((value,i)=>value+(next[i]-value)*fraction));
        if (time < shot.duration) { requestAnimationFrame(frame); return; }
        if (shot.outcome === "out" && time < shot.duration + 240) {
          token.classList.add("is-out");
          requestAnimationFrame(frame);
          return;
        }
        const {x,y} = game.caps[shot.uid];
        setPosition([x,y]);
        token.classList.remove("is-out");
      }
      frame();
    }
  }
  const ready = () => ownTurn && own && clock() >= (game.turnOpensAt || 0) && !state.pending;
  const aimBetween = (start,end) => {
    const dx=start.x-end.x, dy=start.y-end.y, factor=Math.min(1,100/(Math.hypot(dx,dy)||1));
    return {x:Math.round(dx*factor),y:Math.round(dy*factor)};
  };
  const point = (event,inverse) => new DOMPoint(event.clientX,event.clientY).matrixTransform(inverse);
  const showGuide = aim => {
    guide.setAttribute("x1",own.x); guide.setAttribute("y1",own.y);
    guide.setAttribute("x2",own.x+aim.x*1.05); guide.setAttribute("y2",own.y+aim.y*1.05);
    guide.setAttribute("visibility","visible");
  };
  const send = async aim => {
    if (!ready() || Math.hypot(aim.x,aim.y)<5) return;
    state.pending = true;
    try { await submit("caps-flick",`${aim.x},${aim.y}`); }
    finally { state.pending = false; }
  };
  field.onpointerdown = event => {
    if (!ready() || event.button !== 0 || state.pointer != null) return;
    const inverse=field.getScreenCTM().inverse();
    const start=point(event,inverse);
    if (Math.hypot(start.x-own.x,start.y-own.y)>33) return;
    event.preventDefault();
    state.pointer=event.pointerId; state.start=start; state.inverse=inverse;
    field.setPointerCapture(event.pointerId);
  };
  field.onpointermove = event => {
    if (event.pointerId === state.pointer) showGuide(aimBetween(state.start,point(event,state.inverse)));
  };
  field.onpointerup = event => {
    if (event.pointerId !== state.pointer) return;
    const aim=aimBetween(state.start,point(event,state.inverse));
    state.pointer=null;
    guide.setAttribute("visibility","hidden");
    void send(aim);
  };
  field.onpointercancel = field.onlostpointercapture = event => {
    if (event.pointerId !== state.pointer) return;
    state.pointer=null;
    guide.setAttribute("visibility","hidden");
  };
  if (form) {
    const readAim = () => {
      const radians=Number(angle.value)*Math.PI/180;
      return {x:Math.round(Math.cos(radians)*Number(power.value)),y:Math.round(Math.sin(radians)*Number(power.value))};
    };
    form.oninput = () => { if (ownTurn) showGuide(readAim()); };
    form.onsubmit = event => {
      event.preventDefault();
      guide.setAttribute("visibility","hidden");
      void send(readAim());
    };
  }
}
