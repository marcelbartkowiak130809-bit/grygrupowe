import { escapeHtml } from "./utils.js?v=20261208-13";

export const squaresMode = "board-kwadraty";
export const squaresInfo = {
  id:squaresMode, name:"Kwadraty", icon:"✏️", art:"board-kwadraty",
  players:"2–4 osoby", minPlayers:2, maxPlayers:4,
  description:"Rysuj kreski między kropkami i przejmuj kwadraty jak na kartce w kratkę.",
  rules:[
    "W swoim ruchu połącz jedną parę sąsiednich kropek.",
    "Za każdy domknięty kwadrat dostajesz punkt. Jeśli zamkniesz choć jeden, ruszasz jeszcze raz.",
    "Gdy zabraknie wolnych kresek, wygrywa osoba z największą liczbą kwadratów.",
  ],
};
export const squaresSizes = [3, 4, 5];
export const squaresDefaults = { boardSize:4, turnTime:30 };

function makeBoard(size) {
  const edges = [], cells = [];
  for (let row = 0; row <= size; row++) {
    for (let col = 0; col <= size; col++) {
      if (col < size) edges.push({ id:`h-${row}-${col}`, row, col, axis:"h" });
      if (row < size) edges.push({ id:`v-${row}-${col}`, row, col, axis:"v" });
      if (row < size && col < size) cells.push({
        id:`${row}-${col}`, row, col,
        sides:[`h-${row}-${col}`, `h-${row+1}-${col}`, `v-${row}-${col}`, `v-${row}-${col+1}`],
      });
    }
  }
  const adjacent = new Map(edges.map(edge => [edge.id, []]));
  for (const cell of cells) {
    for (const side of cell.sides) adjacent.get(side).push(cell);
  }
  return { edges, cells, adjacent };
}
const boards = new Map(squaresSizes.map(size => [size, makeBoard(size)]));
const boardFor = size => boards.get(size) || boards.get(squaresDefaults.boardSize);

export function createSquaresGame(players, settings, now) {
  return {
    boardMode:squaresMode, size:settings.boardSize, players, seats:[...players], phase:"playing",
    currentUid:players[0], turnIndex:0, edgeOwners:{}, cellOwners:{}, moveCount:0,
    scores:Object.fromEntries(players.map(uid => [uid, 0])), phaseEndsAt:now + settings.turnTime * 1000, finished:false,
  };
}

function chooseTimeoutEdge(board, edgeOwners) {
  let choice, best = -Infinity;
  for (const { id } of board.edges) {
    if (edgeOwners[id]) continue;
    const marked = board.adjacent.get(id).map(cell => cell.sides.filter(side => edgeOwners[side]).length);
    const score = marked.filter(count => count === 3).length * 4 - marked.filter(count => count === 2).length;
    if (score > best) { choice = id; best = score; }
  }
  return choice;
}

export function squaresAction(game, uid, action, payload, settings, now, finish) {
  const expired = now >= game.phaseEndsAt;
  if (action === "timeout" && !expired) return "Czas na ruch jeszcze trwa.";
  if (action !== "timeout" && (uid !== game.currentUid || expired || action !== "squares-line")) return "Ten ruch jest już niedostępny.";
  const { currentUid } = game;
  const board = boardFor(game.size);
  const edgeOwners = game.edgeOwners ||= {}, cellOwners = game.cellOwners ||= {};
  const edge = action === "timeout" ? chooseTimeoutEdge(board, edgeOwners) : payload;
  const adjacent = board.adjacent.get(edge);
  if (!adjacent || edgeOwners[edge]) return "Ta kreska jest już zajęta albo leży poza planszą.";

  edgeOwners[edge] = currentUid;
  const closed = adjacent.filter(cell => !cellOwners[cell.id] && cell.sides.every(side => edgeOwners[side]));
  for (const { id } of closed) cellOwners[id] = currentUid;
  game.scores[currentUid] += closed.length;
  game.moveCount += 1;
  game.lastEdge = edge;
  game.lastClosed = closed.map(cell => cell.id);
  if (game.moveCount === board.edges.length) {
    const best = Math.max(...game.players.map(player => game.scores[player]));
    finish(game, game.players.filter(player => game.scores[player] === best), game.scores);
    return;
  }
  const current = game.players.indexOf(currentUid);
  game.turnIndex = closed.length ? current : (current + 1) % game.players.length;
  game.currentUid = game.players[game.turnIndex];
  game.phaseEndsAt = now + settings.turnTime * 1000;
}

export function renderSquaresBoard(game, accounts, currentUser, timer, animate) {
  const { size, cellOwners = {}, edgeOwners = {}, seats = game.players } = game;
  const { edges, cells } = boardFor(size);
  const seat = uid => Math.max(0, seats.indexOf(uid));
  const initial = uid => escapeHtml((accounts[uid]?.nick || `Gracz ${seat(uid)+1}`).trim().slice(0, 1));
  const playing = game.phase === "playing", ownTurn = playing && game.currentUid === currentUser;
  const focusEdge = edges.find(edge => !edgeOwners[edge.id])?.id;
  const location = (row, col) => `--row:${row};--col:${col}`;
  const points = Array.from({length:(size + 1) ** 2}, (_, index) =>
    `<i class="squares-dot" style="${location(Math.floor(index/(size+1)), index%(size+1))}"></i>`).join("");
  const claimed = cells.map(({ id, row, col }) => {
    const owner = cellOwners[id];
    return `<span class="squares-cell${owner ? " is-claimed" : ""}${animate && game.lastClosed?.includes(id) ? " is-new" : ""}" data-squares-seat="${seat(owner)}" style="${location(row,col)}">${owner ? initial(owner) : ""}</span>`;
  }).join("");
  const lines = edges.map(({ id, row, col, axis }) => {
    const owner = edgeOwners[id];
    const label = `Kreska ${axis === "h" ? "pozioma" : "pionowa"}, wiersz ${row+1}, kolumna ${col+1}`;
    return `<button type="button" class="squares-line squares-line-${axis}${owner ? " is-drawn" : ""}${animate && id === game.lastEdge ? " is-new" : ""}" data-squares-seat="${seat(owner)}" style="${location(row,col)}" data-squares-edge="${id}" aria-label="${label}" tabindex="${ownTurn && id === focusEdge ? 0 : -1}" ${ownTurn && !owner ? "" : "disabled"}><i></i></button>`;
  }).join("");
  const scores = game.players.map(uid => `<div class="squares-score${playing && game.currentUid === uid ? " is-active" : ""}" data-squares-seat="${seat(uid)}"><i aria-hidden="true">${initial(uid)}</i><span>${escapeHtml(accounts[uid]?.nick || `Gracz ${seat(uid)+1}`)}</span><strong aria-label="${game.scores[uid]} punktów">${game.scores[uid]}</strong></div>`).join("");
  const closed = game.lastClosed?.length || 0;
  const turn = !playing ? "Plansza na koniec partii" : ownTurn ? "Twój ruch" : `Ruch gracza ${accounts[game.currentUid]?.nick || "Gracz"}`;
  return `<section class="board-stage squares-stage" data-squares-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${escapeHtml(turn)}</h1><p role="status">${!playing ? `${Object.keys(cellOwners).length} / ${size*size} pól` : closed ? `+${closed} pkt · ten sam gracz rysuje dalej` : "Wybierz kreskę między sąsiednimi kropkami."}</p></div>${timer}</header>
    <div class="squares-layout"><div class="squares-paper"><div class="squares-board" role="group" aria-label="Plansza Kwadratów. Strzałki wybierają kreskę." style="--size:${size}">${claimed}${lines}${points}</div></div>
    <aside class="squares-scores" aria-label="Punkty graczy">${scores}</aside></div>
  </section>`;
}
