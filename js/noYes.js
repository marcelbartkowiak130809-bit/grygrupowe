import { escapeHtml } from "./utils.js?v=20261208-13";
import { noYesQuestions } from "./noYesQuestions.js?v=20261208-20";

export const noYesMode = "board-bez-tak-nie";
export const noYesDefaults = { rounds:4, turnTime:15, noYesCustom:"mixed" };
export const noYesRounds = [2,4,6];
export const noYesTimes = [10,15,20,30];
export const noYesInfo = {
  id:noYesMode, name:"Nie mów „tak” ani „nie”", icon:"💬", art:noYesMode,
  players:"2–6 osób", minPlayers:2, maxPlayers:6,
  description:"Zadawaj podchwytliwe pytania i odpowiadaj bez dwóch zakazanych słów.",
  rules:[
    "Pytający wybiera jedną z podpowiedzi albo wpisuje własne pytanie.",
    "Odpowiadający ma chwilę na wpisanie odpowiedzi. Samodzielne słowo „tak” lub „nie” i brak odpowiedzi dają punkt pytającemu.",
    "Jeśli odpowiedź omija zakazane słowa, punkt trafia do odpowiadającego. Role zmieniają się po każdym pytaniu.",
  ],
};
const questionTime = 18000;
export const noYesRevealMs = 5000;

function questionDeck(random) {
  const deck = Array.from({length:noYesQuestions.length},(_,i)=>i);
  for (let i=deck.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}

function beginQuestion(game,respondent,now) {
  game.respondent = respondent;
  game.turnIndex = game.players.indexOf(respondent);
  game.currentUid = game.players[(game.turnIndex+game.players.length-1)%game.players.length];
  game.asker = game.currentUid;
  game.stage = "question";
  game.question = "";
  game.outcome = null;
  game.phaseEndsAt = now + questionTime;
}

export function createNoYesGame(players,settings,now,random=Math.random) {
  const game = {
    boardMode:noYesMode, phase:"playing", players, rounds:settings.rounds, stage:"question",
    deck:questionDeck(random), cursor:0, moveCount:0, finished:false,
    scores:Object.fromEntries(players.map(uid=>[uid,0])),
    attempts:Object.fromEntries(players.map(uid=>[uid,0])),
  };
  beginQuestion(game,players[1],now);
  return game;
}

function suggestions(game) {
  return game.deck.slice(game.cursor,game.cursor+3).map(index=>noYesQuestions[index]);
}

export function forbiddenNoYes(text) {
  const tokens = String(text).normalize("NFKC").replace(/\p{Cf}/gu,"").toLocaleLowerCase("pl").match(/[\p{L}\p{M}]+/gu) || [];
  return [...new Set(tokens.filter(word=>word==="tak" || word==="nie"))];
}

const clean = value => String(value ?? "").replace(/\s+/gu," ").trim();
const validText = (text,max) => text.length<=max && /[\p{L}\p{N}]/u.test(text);

export function reconcileNoYes(game,players,now) {
  if (game.phase !== "playing" || players.length < 2) return false;
  const active = players.filter(uid=>(game.attempts?.[uid] || 0)<game.rounds);
  if (game.stage === "reveal" || players.includes(game.asker) && players.includes(game.respondent)) return false;
  const target = active.includes(game.respondent) ? game.respondent : active[0];
  if (!target) {
    game.phaseEndsAt = now;
    game.stage = "reveal";
  } else beginQuestion(game,target,now);
  game.moveCount++;
  return true;
}

export function noYesAction(game,uid,action,payload,settings,now,finish) {
  const expired = now >= game.phaseEndsAt;
  if (action === "timeout" ? !expired : uid !== game.currentUid || expired || game.stage === "reveal") return "Ta kolejka już się zmieniła.";
  if (game.stage === "question") {
    if (!["timeout","no-yes-preset","no-yes-question"].includes(action)) return "Wybierz lub wpisz pytanie.";
    if (action === "no-yes-question" && settings.noYesCustom !== "mixed") return "W tym pokoju gracie z gotowymi pytaniami.";
    const items = suggestions(game);
    const question = action === "timeout" ? items[0] : action === "no-yes-preset" && /^[0-2]$/.test(payload) ?
      items[Number(payload)] : action === "no-yes-question" ? clean(payload) : "";
    if (!question || !validText(question,150)) return "Wpisz pytanie do 150 znaków.";
    game.question = question;
    game.cursor = (game.cursor+3)%game.deck.length;
    game.stage = "answer";
    game.currentUid = game.respondent;
    game.phaseEndsAt = now + settings.turnTime * 1000;
  } else if (game.stage === "answer") {
    if (!["timeout","no-yes-answer"].includes(action)) return "Wpisz odpowiedź.";
    const text = action === "timeout" ? "" : clean(payload);
    if (action !== "timeout" && !validText(text,240)) return "Wpisz odpowiedź do 240 znaków.";
    const forbidden = forbiddenNoYes(text);
    const reason = !text ? "time" : forbidden.length ? "word" : "clean";
    const scorer = reason === "clean" ? game.respondent : game.asker;
    game.attempts[game.respondent]++;
    game.scores[scorer]++;
    game.outcome = {text,reason,forbidden,scorer};
    game.stage = "reveal";
    game.phaseEndsAt = now + noYesRevealMs;
  } else {
    const index = game.players.indexOf(game.respondent);
    const next = Array.from({length:game.players.length},(_,offset)=>
      game.players[(index+offset+1)%game.players.length]).find(player=>game.attempts[player]<game.rounds);
    if (!next) {
      const max = Math.max(...game.players.map(player=>game.scores[player]));
      game.moveCount++;
      return finish(game,game.players.filter(player=>game.scores[player]===max),game.scores);
    }
    beginQuestion(game,next,now);
  }
  game.moveCount++;
}

export function renderNoYes(game,settings,accounts,currentUser,timer) {
  const asking = game.stage === "question";
  const answering = game.stage === "answer";
  const isMine = !game.finished && game.currentUid === currentUser;
  const name = uid=>escapeHtml(accounts[uid]?.nick || "Gracz");
  const outcome = game.outcome;
  const title = game.finished ? "Koniec gry" : asking ?
    isMine ? "Zadaj pytanie" : `${name(game.asker)} wybiera pytanie` : answering ?
    isMine ? "Twoja odpowiedź" : `Odpowiada ${name(game.respondent)}` : "Wynik odpowiedzi";
  const prompt = game.question ? `<blockquote>${escapeHtml(game.question)}</blockquote>` :
    `<p>Odpowiada ${name(game.respondent)}.</p>`;
  const form = (kind,max,label,button) => `<form data-no-yes-form="${kind}">
    <label for="no-yes-${kind}">${label}</label><div><input id="no-yes-${kind}" type="text" maxlength="${max}" required autocomplete="off" spellcheck="false"><button class="primary" type="submit">${button}</button></div>
  </form>`;
  let action = "";
  if (asking && isMine) {
    action = `<div class="no-yes-prompts">${suggestions(game).map((text,index) =>
      `<button class="ghost" type="button" data-no-yes-preset="${index}">${escapeHtml(text)}</button>`).join("")}</div>
      ${settings.noYesCustom==="mixed" ? form("question",150,"Własne pytanie","Zapytaj") : ""}`;
  } else if (answering && isMine) action = form("answer",240,"Twoja odpowiedź","Odpowiedz");
  if (outcome) {
    const detail = outcome.reason === "word" ? `Zakazane słowo: ${outcome.forbidden.map(escapeHtml).join(", ")}` :
      outcome.reason === "time" ? "Czas na odpowiedź minął." : "Odpowiedź bez zakazanych słów.";
    action = `<div class="no-yes-outcome no-yes-${outcome.reason}" role="status">
      ${outcome.text ? `<p>${escapeHtml(outcome.text)}</p>` : ""}<strong>${detail}</strong><span>+1 pkt · ${name(outcome.scorer)}</span>
    </div>${game.finished ? "" : '<progress max="5000" value="5000" data-no-yes-progress aria-label="Czas do kolejnego pytania"></progress>'}`;
  }
  return `<section class="board-stage no-yes-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><div class="no-yes-taboos" aria-label="Zakazane słowa"><span>TAK</span><span>NIE</span></div><h1>${title}</h1></div>${timer}</header>
    ${prompt}${action}
    <div class="no-yes-scores" aria-label="Punkty i liczba odpowiedzi">${game.players.map(uid=>`<span>${name(uid)} <b>${game.scores[uid]} pkt</b> <small>${game.attempts[uid]}/${game.rounds}</small></span>`).join("")}</div>
  </section>`;
}
