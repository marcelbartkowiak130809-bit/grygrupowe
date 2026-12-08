import { escapeHtml } from "./utils.js?v=20261208-13";

export const missingDeskMode = "board-znikajace-biurko";
export const missingDeskDefaults = {rounds:5, turnTime:15, deskSize:9, deskChanges:"mixed"};
export const missingDeskInfo = {
  id:missingDeskMode, name:"Co zniknęło z biurka?", icon:"🔎", art:missingDeskMode,
  players:"2–8 osób", minPlayers:2, maxPlayers:8,
  description:"Zapamiętaj biurko. Po odsłonięciu wskaż, czego brakuje albo co zamieniło się miejscami.",
  rules:["Obejrzyj przedmioty przed zasłonięciem biurka.",
    "Przy zniknięciu wybierz brakujący przedmiot. Przy zamianie zaznacz oba przesunięte przedmioty.",
    "Każda trafna odpowiedź daje punkt. Po rundzie zobaczycie, co się zmieniło."],
};

const objects = [
  ["✏️","Ołówek"],["📎","Spinacz"],["📏","Linijka"],["📐","Ekierka"],["✂️","Nożyczki"],["🖊️","Długopis"],
  ["🖍️","Kredka"],["📒","Zeszyt"],["📔","Notes"],["🧮","Liczydło"],["📌","Pinezka"],["📁","Teczka"],
  ["🏷️","Etykieta"],["📅","Kalendarz"],["✉️","Koperta"],["📷","Aparat"],["📻","Radio"],["🎧","Słuchawki"],
  ["🔋","Bateria"],["🔦","Latarka"],["☎️","Telefon"],["🖱️","Myszka"],["⌚","Zegarek"],["💾","Dyskietka"],
  ["🔑","Klucz"],["🧲","Magnes"],["🧵","Szpulka"],["🧷","Agrafka"],["🕯️","Świeca"],["🔔","Dzwonek"],
  ["🪮","Grzebień"],["🪥","Szczoteczka"],["🪞","Lusterko"],["🪙","Moneta"],["🧽","Gąbka"],["🧼","Mydło"],
  ["🧸","Miś"],["🪁","Latawiec"],["🪀","Jojo"],["🎲","Kostka"],["🧩","Puzzel"],["🛹","Deskorolka"],
  ["🎈","Balon"],["🎟️","Bilet"],["🎨","Paleta"],["🎺","Trąbka"],["🎾","Piłka tenisowa"],["🃏","Joker"],
  ["🍎","Jabłko"],["🍐","Gruszka"],["🍊","Pomarańcza"],["🍬","Cukierek"],["🍪","Ciastko"],["🥨","Precel"],
  ["☕","Filiżanka"],["🥄","Łyżka"],["🧂","Solniczka"],["🍴","Sztućce"],["🥤","Kubek ze słomką"],["🍵","Czarka"],
  ["🪴","Doniczka"],["🌰","Kasztan"],["🍂","Liść"],["🌼","Kwiat"],["🐚","Muszla"],["🪨","Kamyk"],
  ["💎","Kryształ"],["🧤","Rękawiczka"],["🕶️","Okulary"],["🧢","Czapka"],["🧦","Skarpetki"],["🧣","Szalik"],
];
const indices = Array.from({length:objects.length},(_,i)=>i);
export const deskRevealMs = 5000;
const lookMs = 6500;
const curtainMs = 1100;

function sample(pool,count,random) {
  const copy = [...pool];
  return Array.from({length:count},()=>copy.splice(Math.floor(random()*copy.length),1)[0]);
}

export function createMissingDesk(players,settings,now,random=Math.random) {
  const rounds = Array.from({length:settings.rounds},(_,index)=>{
    const items = sample(indices,settings.deskSize,random);
    const slots = sample(items.map((_,slot)=>slot),2,random);
    const swap = settings.deskChanges==="swap" || settings.deskChanges==="mixed" && index%2===1;
    const changed = swap ? slots : slots.slice(0,1);
    const options = swap ? [] : sample([items[slots[0]],...sample(indices.filter(id=>!items.includes(id)),3,random)],4,random);
    return {items,changed,options,kind:swap?"swap":"missing"};
  });
  return {boardMode:missingDeskMode,players,rounds,round:0,stage:"look",phase:"playing",
    phaseEndsAt:now+lookMs,turnIndex:0,moveCount:0,answers:{},scores:Object.fromEntries(players.map(uid=>[uid,0])),finished:false};
}

export function missingDeskAction(game,uid,action,payload,settings,now,finish) {
  const expired = now >= game.phaseEndsAt;
  const round = game.rounds[game.round];
  const advance = (stage, duration) => {
    game.stage = stage;
    game.phaseEndsAt = now + duration;
    game.moveCount++;
  };
  if (action === "desk-answer") {
    if (game.stage !== "guess" || expired || game.answers?.[uid]) return "Odpowiedź jest już zamknięta.";
    const text = String(payload);
    if (!/^\d{1,2}(,\d{1,2})?$/.test(text)) return "Wybierz odpowiedź.";
    const answer = text.split(",").map(Number);
    if (round.kind === "swap" ? answer.length !== 2 || new Set(answer).size !== 2 || answer.some(slot=>slot>=round.items.length) :
      answer.length !== 1 || !round.options.includes(answer[0])) return "Wybierz odpowiedź.";
    const correct = round.kind === "swap" ? round.changed.every(slot=>answer.includes(slot)) : answer[0]===round.items[round.changed[0]];
    (game.answers ||= {})[uid] = {answer,correct};
    if (!game.players.every(id=>game.answers[id])) return;
  } else if (action !== "timeout" || !expired) return "Czas tej fazy jeszcze trwa.";

  if (game.stage === "look") return advance("curtain",curtainMs);
  if (game.stage === "curtain") return advance("guess",settings.turnTime*1000);
  if (game.stage === "guess") {
    for (const id of game.players) if(game.answers?.[id]?.correct) game.scores[id]++;
    return advance("reveal",deskRevealMs);
  }
  if (game.round+1 >= game.rounds.length) {
    const max = Math.max(...game.players.map(id=>game.scores[id]));
    return finish(game,game.players.filter(id=>game.scores[id]===max),game.scores);
  }
  game.round++;
  game.answers = {};
  advance("look",lookMs);
}

function objectHtml(id) {
  if (id == null) return "";
  const [icon,name] = objects[id];
  return `<span aria-hidden="true">${icon}</span><small>${name}</small>`;
}

export function renderMissingDesk(game,accounts,currentUser,timer) {
  const round=game.rounds[game.round], stage=game.stage, result=stage==="reveal";
  const visible = stage==="look" || stage==="guess" || result;
  const shown = [...round.items];
  const swap = round.kind==="swap";
  const [first,second] = round.changed;
  if (stage==="guess" && swap) [shown[first],shown[second]]=[shown[second],shown[first]];
  if (stage==="guess" && !swap) {
    shown.splice(first,1);
    shown.push(null);
  }
  const answer=game.answers?.[currentUser];
  const title=stage==="look"?"Zapamiętaj biurko":stage==="curtain"?"Chwila przerwy":
    result?"Co się zmieniło?":swap?"Które dwa przedmioty się zamieniły?":"Czego brakuje?";
  const scores = game.players.map(uid=>`<span>${escapeHtml(accounts[uid]?.nick||"Gracz")} <b>${game.scores[uid]} pkt</b>${result ? ` <small>${game.answers?.[uid]?.correct?"✓":"–"}</small>` : ""}</span>`).join("");
  return `<section class="board-stage desk-stage" data-desk-phase="${stage}" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><p>Runda ${game.round+1}/${game.rounds.length}</p><h1>${title}</h1></div>${timer}</header>
    <div class="desk-surface" style="--desk-cols:${shown.length===12?4:3}">
      ${shown.map((id,slot)=>{
        const tag = stage==="guess" && swap && !answer ? "button":"div";
        const changed = result && round.changed.includes(slot);
        const pick = tag==="button" ? `type="button" class="desk-object" data-desk-slot="${slot}" aria-pressed="false"` : `class="desk-object${changed?" is-changed":""}"`;
        return `<${tag} ${pick}>${visible ? objectHtml(id) : ""}</${tag}>`;
      }).join("")}
      ${visible ? "" : "<div class='desk-curtain' role='status'>Biurko zasłonięte</div>"}
    </div>
    ${stage==="guess" && !answer && !swap ? `<div class="desk-options">${round.options.map(id=>`<button class="ghost" type="button" data-desk-answer="${id}">${objectHtml(id)}</button>`).join("")}</div>` : ""}
    ${stage==="guess" && swap && !answer ? '<button class="primary desk-confirm" type="button" data-desk-confirm disabled>Potwierdź zamianę</button>' : ""}
    ${stage==="guess" && answer ? '<p role="status">Odpowiedź zapisana. Czekamy na pozostałych.</p>' : ""}
    ${result ? `<p class="desk-result" role="status">${answer?.correct?"✓ +1 pkt":answer?"Tym razem bez punktu":"Czas na odpowiedź minął"} · ${round.changed.map(slot=>objects[round.items[slot]][1]).join(" i ")}</p><progress max="${deskRevealMs}" value="${deskRevealMs}" aria-label="Czas do kolejnej rundy"></progress>` : ""}
    <div class="desk-scores">${scores}</div>
  </section>`;
}
