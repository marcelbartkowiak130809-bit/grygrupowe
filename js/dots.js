import { escapeHtml } from "./utils.js?v=20261208-13";

export const dotsMode = "board-kropki";
export const dotsInfo = {
  id:dotsMode, name:"Kropki", icon:"🔵", art:dotsMode,
  players:"2 osoby", minPlayers:2, maxPlayers:2,
  description:"Otaczaj kropki rywala własnymi i zamykaj je w pętlach na kartce w kratkę.",
  rules:[
    "Postaw jedną kropkę na wolnym skrzyżowaniu. Sąsiednie kropki tego samego koloru mogą połączyć się również po skosie.",
    "Za każdą kropkę przeciwnika zamkniętą w pętli dostajesz punkt. W przejętym obszarze nie można stawiać kropek.",
    "Pusta pętla nie daje punktów. Gdy oba ruchy z rzędu to pas lub zabraknie wolnych pól, wygrywa większa liczba przejętych kropek.",
  ],
};
export const dotsSizes = [9, 13, 17];
export const dotsDefaults = { boardSize:9, turnTime:30 };
const connections = [[0,1],[1,-1],[1,0],[1,1]];

export function createDotsGame(players, settings, now) {
  return {
    boardMode:dotsMode, players, seats:[...players], size:settings.boardSize, phase:"playing",
    currentUid:players[0], turnIndex:0, phaseEndsAt:now + settings.turnTime * 1000,
    stones:{}, territory:{}, scores:Object.fromEntries(players.map(uid => [uid, 0])),
    passes:0, moveCount:0, finished:false,
  };
}

// Draw a player's connections at double resolution and flood the gaps between
// them. The extra margin keeps the paper boundary from acting as a wall.
function enclosures(stones, territory, size, owner, placed) {
  const width = size * 2 + 1, bitmap = new Uint8Array(width ** 2);
  const pixel = index => (Math.floor(index / size) * 2 + 1) * width + (index % size) * 2 + 1;
  for (let index = 0; index < size ** 2; index++) {
    if (stones[index] !== owner || territory[index]) continue;
    const row = Math.floor(index / size), col = index % size, offset = pixel(index);
    bitmap[offset] = 1;
    for (const [dr, dc] of connections) {
      if (row + dr >= size || col + dc < 0 || col + dc >= size) continue;
      const neighbor = index + dr * size + dc;
      if (stones[neighbor] === owner && !territory[neighbor]) bitmap[offset + dr * width + dc] = 1;
    }
  }
  function flood(start, mark) {
    const queue = [start];
    bitmap[start] = mark;
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i], col = cell % width;
      for (const next of [cell >= width ? cell-width : -1,
        cell+width < bitmap.length ? cell+width : -1, col ? cell-1 : -1, col+1 < width ? cell+1 : -1]) {
        if (bitmap[next] === 0) { bitmap[next] = mark; queue.push(next); }
      }
    }
    return queue;
  }
  flood(0, 2);
  const pointsByPixel = new Map(Array.from({length:size ** 2},(_,index) => [pixel(index), index]));
  const result = [];
  for (const [start] of pointsByPixel) {
    if (bitmap[start] !== 0) continue;
    const region = flood(start, 3);
    const marker = pixel(placed);
    const bordersMove = region.some(index => Math.abs(index % width - marker % width) <= 1 &&
      Math.abs(Math.floor(index / width) - Math.floor(marker / width)) <= 1);
    const points = region.map(index => pointsByPixel.get(index)).filter(index => index !== undefined && !territory[index]);
    if (bordersMove && points.some(index => stones[index] && stones[index] !== owner)) result.push(...points);
  }
  return result;
}

export function dotsAction(game, uid, action, payload, settings, now, finish) {
  const expired = now >= game.phaseEndsAt;
  if (action === "timeout" ? !expired : uid !== game.currentUid || expired) return "Ten ruch jest już niedostępny.";
  if (!["timeout","dots-place","dots-pass"].includes(action)) return "Wybierz pole lub spasuj.";
  const owner = game.currentUid, size = game.size;
  const stones = game.stones ||= {}, territory = game.territory ||= {};
  const position = /^\d{1,3}$/.test(String(payload)) ? Number(payload) : -1;
  if (action === "dots-place" && (position < 0 || position >= size ** 2 || stones[position] || territory[position])) return "To pole jest niedostępne.";
  game.lastCapture = 0;
  game.lastTerritory = [];
  if (action === "dots-place") {
    stones[position] = owner;
    game.lastPoint = position;
    const enclosed = enclosures(stones, territory, size, owner, position);
    game.lastTerritory = enclosed;
    for (const point of enclosed) {
      territory[point] = owner;
      if (stones[point] && stones[point] !== owner) game.lastCapture++;
    }
    game.scores[owner] += game.lastCapture;
    game.passes = 0;
  } else {
    game.passes++;
    game.lastPoint = -1;
  }
  game.moveCount++;
  const full = Array.from({length:size ** 2},(_,index) => stones[index] || territory[index]).every(Boolean);
  if (game.passes >= game.players.length || full) {
    const best = Math.max(...game.players.map(player => game.scores[player]));
    finish(game, game.players.filter(player => game.scores[player] === best), game.scores);
    return;
  }
  game.turnIndex = (game.players.indexOf(owner) + 1) % game.players.length;
  game.currentUid = game.players[game.turnIndex];
  game.phaseEndsAt = now + settings.turnTime * 1000;
}

export function renderDotsBoard(game, accounts, currentUser, timer, animate) {
  const {size, stones = {}, territory = {}, seats = game.players} = game;
  const ownTurn = game.phase === "playing" && game.currentUid === currentUser;
  const color = id => seats.indexOf(id) === 1 ? "plum" : "teal";
  const name = id => escapeHtml(accounts[id]?.nick || `Gracz ${seats.indexOf(id)+1}`);
  const firstFree = Array.from({length:size ** 2},(_,index) => index).find(index => !stones[index] && !territory[index]);
  const gridLines = Array.from({length:size}, (_,i) => `M0 ${i}H${size-1} M${i} 0V${size-1}`).join(" ");
  const points = Array.from({length:size ** 2},(_,index) => {
    const row = Math.floor(index / size), col = index % size, stone = stones[index], area = territory[index];
    const recent = animate && index === game.lastPoint;
    const captured = animate && game.lastTerritory?.includes(index);
    return `<button type="button" class="dots-point${recent || captured ? " is-new" : ""}" data-paper-place="${index}" tabindex="${index === firstFree && ownTurn ? 0 : -1}" ${ownTurn && !stone && !area ? "" : "disabled"} aria-label="Wiersz ${row+1}, kolumna ${col+1}${stone ? ` · ${name(stone)}` : ""}${area ? " · przejęte" : ""}">${area ? `<span class="dots-area dots-${color(area)}"></span>` : ""}${stone ? `<i class="dots-chip dots-${color(stone)}${area ? " is-taken" : ""}"></i>` : ""}</button>`;
  }).join("");
  const lines = [];
  for (let index = 0; index < size ** 2; index++) {
    const owner = stones[index];
    if (!owner || territory[index]) continue;
    const row = Math.floor(index / size), col = index % size;
    for (const [dr,dc] of connections) {
      if (row+dr >= size || col+dc < 0 || col+dc >= size) continue;
      const target = index + dr*size+dc;
      if (stones[target] !== owner || territory[target]) continue;
      const recent = animate && (index === game.lastPoint || target === game.lastPoint);
      lines.push(`<line class="dots-link dots-${color(owner)}${recent ? " is-new" : ""}" pathLength="1" x1="${col}" y1="${row}" x2="${col+dc}" y2="${row+dr}"/>`);
    }
  }
  const title = game.finished ? "Plansza na koniec partii" : ownTurn ? "Twój ruch" : `Ruch gracza ${name(game.currentUid)}`;
  const detail = game.lastCapture ? `+${game.lastCapture} pkt za zamkniętą pętlę` : game.passes ? "Ostatni ruch to pas." : "Połącz własne kropki wokół kropek rywala.";
  return `<section class="board-stage dots-stage" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>${title}</h1><p role="status">${detail}</p></div>${timer}</header>
    <div class="squares-layout"><div class="dots-paper">
      <div class="dots-grid" style="--dots-size:${size}" role="group" aria-label="Plansza Kropek">
        <svg class="dots-lines" viewBox="-.5 -.5 ${size} ${size}" aria-hidden="true"><path class="dots-grid-rules" d="${gridLines}"/>${lines.join("")}</svg>${points}
      </div>
    </div><aside class="squares-scores" aria-label="Przejęte kropki">
      ${game.players.map(uid=>`<div class="squares-score dots-score dots-${color(uid)}${uid === game.currentUid && !game.finished ? " is-active" : ""}"><i></i><span>${name(uid)}</span><strong>${game.scores[uid]}</strong></div>`).join("")}
      ${game.finished ? "" : `<button class="ghost" type="button" data-paper-pass ${ownTurn ? "" : "disabled"}>Pasuj</button><small>Dwa pasy z rzędu kończą partię.</small>`}
    </aside></div>
  </section>`;
}
