import { escapeHtml } from "./utils.js?v=20261208-13";

export const ticTacToeMode = "board-kolko-krzyzyk";
export const ticTacToeDefaults = { boardSize:11, turnTime:30 };
export const ticTacToeSizes = [3,11,15];
export const ticTacToeInfo = {
  id:ticTacToeMode, name:"Kółko i krzyżyk", icon:"❌", art:ticTacToeMode,
  players:"2 osoby", minPlayers:2, maxPlayers:2,
  description:"Zagraj klasyczne 3×3 albo spróbuj ułożyć pięć znaków w linii na dużej planszy.",
  rules:[
    "Gracze na zmianę stawiają X i O. Krzyżyk zaczyna.",
    "Na małej planszy wygrywają trzy znaki w linii. Na większej potrzeba co najmniej pięciu.",
    "Liczą się linie w pionie, poziomie i po skosie. Pełna plansza bez zwycięzcy oznacza remis.",
    "Gdy skończy ci się czas na ruch, wygrywa rywal. W rewanżu zamieniacie się znakami.",
  ],
};

export function createTicTacToe(players, settings, now) {
  return {
    boardMode:ticTacToeMode, players, seats:[...players], size:settings.boardSize, phase:"playing",
    currentUid:players[0], turnIndex:0, phaseEndsAt:now + settings.turnTime * 1000,
    marks:{}, scores:Object.fromEntries(players.map(uid => [uid,0])), moveCount:0, finished:false,
  };
}

function winningLine(marks, size, point, uid) {
  const row = Math.floor(point/size), col = point%size;
  for (const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
    const line = [point];
    for (const direction of [-1,1]) {
      let r = row + dr*direction, c = col + dc*direction;
      while (r >= 0 && r < size && c >= 0 && c < size && marks[r*size+c] === uid) {
        const index = r*size+c;
        if (direction === -1) line.unshift(index);
        else line.push(index);
        r += dr*direction;
        c += dc*direction;
      }
    }
    if (line.length >= (size === 3 ? 3 : 5)) return line;
  }
  return [];
}

export function ticTacToeAction(game, uid, action, payload, settings, now, finish) {
  const expired = now >= game.phaseEndsAt;
  const opponent = game.players.find(player => player !== game.currentUid);
  if (action === "timeout") {
    if (!expired) return "Czas na ruch jeszcze trwa.";
    game.timedOut = game.currentUid;
    return finish(game,[opponent]);
  }
  if (action !== "tic-tac-toe-place" || uid !== game.currentUid || expired) return "Ten ruch jest już niedostępny.";
  const point = /^\d{1,3}$/.test(String(payload)) ? Number(payload) : -1;
  const marks = game.marks ||= {};
  if (point < 0 || point >= game.size ** 2 || marks[point]) return "To pole jest niedostępne.";
  marks[point] = uid;
  game.moveCount++;
  game.lastPoint = point;
  const line = winningLine(marks,game.size,point,uid);
  if (line.length) {
    game.winningLine = line;
    return finish(game,[uid]);
  }
  if (game.moveCount === game.size ** 2) return finish(game,[]);
  game.currentUid = opponent;
  game.turnIndex = game.players.indexOf(opponent);
  game.phaseEndsAt = now + settings.turnTime * 1000;
}

export function renderTicTacToe(game, accounts, currentUser, timer, animate) {
  const {size, marks = {}, seats = game.players} = game;
  const ownTurn = game.phase === "playing" && game.currentUid === currentUser;
  const mark = uid => seats[1] === uid ? "o" : "x";
  const name = uid => escapeHtml(accounts[uid]?.nick || `Gracz ${Math.max(0,seats.indexOf(uid))+1}`);
  const firstFree = Array.from({length:size ** 2},(_,index) => index).find(index => !marks[index]);
  const cells = Array.from({length:size ** 2},(_,point) => {
    const uid = marks[point], symbol = uid ? mark(uid) : "";
    const row = Math.floor(point/size)+1, col = point%size+1;
    const recent = animate && point === game.lastPoint;
    const winner = game.winningLine?.includes(point);
    return `<button type="button" class="tic-cell${recent ? " is-new" : ""}${winner ? " is-winning" : ""}" data-paper-place="${point}" data-tic-mark="${symbol}" tabindex="${ownTurn && firstFree === point ? 0 : -1}" ${ownTurn && !uid ? "" : "disabled"} aria-label="Wiersz ${row}, kolumna ${col}${uid ? ` · ${symbol.toUpperCase()}` : ""}"><i aria-hidden="true"></i></button>`;
  }).join("");
  const title = game.finished ? "Koniec partii" : ownTurn ? "Twój ruch" : `Ruch gracza ${name(game.currentUid)}`;
  const detail = game.timedOut ? `Graczowi ${name(game.timedOut)} minął czas na ruch.` : size === 3 ? "Trzy znaki w linii" : "Pięć znaków w linii";
  return `<section class="board-stage tic-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${title}</h1><p role="status">${detail}</p></div>${timer}</header>
    <div class="squares-layout"><div class="tic-paper">
      <div class="tic-grid" style="--tic-size:${size}" role="group" aria-label="Plansza ${size} na ${size}">${cells}</div>
    </div><aside class="squares-scores" aria-label="Gracze i znaki">
      ${game.players.map(uid=>`<div class="squares-score tic-player${uid === game.currentUid && !game.finished ? " is-active" : ""}" data-tic-mark="${mark(uid)}"><i>${mark(uid).toUpperCase()}</i><span>${name(uid)}</span></div>`).join("")}
    </aside></div>
  </section>`;
}
