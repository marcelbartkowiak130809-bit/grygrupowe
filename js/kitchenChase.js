export const kitchenMode = "board-kuchenny-poscig";
export const kitchenTimes = [10, 15, 25, 40, 60];
export const kitchenTargets = [2, 3, 5, 7];
export const kitchenVariants = {
  classic:{ label:"Klasyczny", description:"Pokieruj karaluchem do swojej pułapki. Każde złapanie to 1 punkt." },
  snacks:{ label:"Wyścig po okruszek", description:"Karaluch zbiera okruszek po drodze. Następna pułapka, do której wpadnie, daje 2 punkty." },
  swap:{ label:"Karuzela pułapek", description:"Co 3 ruchy bez punktu pułapki zmieniają właścicieli. Pilnuj swojego numeru i koloru." },
};
export const kitchenDefaults = { turnTime:25, targetScore:3, kitchenVariant:"classic", kitchenStall:10, kitchenReverse:0, kitchenPreview:"off", kitchenBot:"normal" };
export const kitchenStallOptions = [6, 10, 15];
export const kitchenReverseOptions = [0, 1, 2];
export const kitchenBotOptions = { easy:"Spokojny", normal:"Średni", hard:"Trudny", expert:"Ekspert" };
export const kitchenInfo = {
  id:kitchenMode, name:"Kuchenny pościg", icon:"🪳", art:"kitchen-chase",
  minPlayers:2, maxPlayers:4, players:"2–4 osoby", description:"Przekręcaj sztućce i zmieniaj drogę uciekającego karalucha. Każdy punkt otwiera nowy układ kuchni.",
  rules:[
    "W swojej turze obróć jedno pole o 90° w prawo. Karaluch ruszy ścieżką, jeśli sąsiednie końce się łączą.",
    "Przy rozgałęzieniu najpierw biegnie prosto. Gdy musi skręcić, na zmianę preferuje prawą i lewą stronę.",
    "Punkt zdobywa właściciel wyjścia, nawet jeśli ruch wykonał ktoś inny.",
    "Wygrywa pierwszy gracz, który osiągnie cel. Po upływie limitu ruchów decyduje wynik.",
  ],
};

const size = 5;
const center = 12;
const turnsWithoutScore = 10;
const pauseMs = 2400;
const directions = [1, 2, 4, 8];
const opposite = bit => directions[(directions.indexOf(bit) + 2) % 4];

export function sanitizeKitchenSettings(raw = {}) {
  const turnTime = Number(raw.turnTime);
  const targetScore = Number(raw.targetScore);
  const variant = Object.hasOwn(kitchenVariants, raw.kitchenVariant) ? raw.kitchenVariant : kitchenDefaults.kitchenVariant;
  const stall = Number(raw.kitchenStall);
  const reverse = Number(raw.kitchenReverse);
  return { ...raw, turnTime:kitchenTimes.includes(turnTime) ? turnTime : kitchenDefaults.turnTime,
    targetScore:kitchenTargets.includes(targetScore) ? targetScore : kitchenDefaults.targetScore,
    kitchenVariant:variant, kitchenStall:kitchenStallOptions.includes(stall) ? stall : kitchenDefaults.kitchenStall,
    kitchenReverse:kitchenReverseOptions.includes(reverse) ? reverse : kitchenDefaults.kitchenReverse,
    kitchenPreview:raw.kitchenPreview === "on" ? "on" : "off",
    kitchenBot:Object.hasOwn(kitchenBotOptions,raw.kitchenBot) ? raw.kitchenBot : kitchenDefaults.kitchenBot };
}

function neighbor(cell, bit) {
  const row = Math.floor(cell / size), col = cell % size;
  if (bit === 1 && row > 0) return cell - size;
  if (bit === 2 && col < size - 1) return cell + 1;
  if (bit === 4 && row < size - 1) return cell + size;
  if (bit === 8 && col > 0) return cell - 1;
  return -1;
}

function rotate(mask) {
  return ((mask << 1) & 15) | (mask >> 3);
}

const exitPaths = [
  { cell:2, dir:1, path:[12, 7, 6, 1, 2] },
  { cell:14, dir:2, path:[12, 13, 8, 9, 14] },
  { cell:22, dir:4, path:[12, 17, 18, 23, 22] },
  { cell:10, dir:8, path:[12, 11, 16, 15, 10] },
];

function openStage(players, round, seed, options) {
  let randomState = (seed + Math.imul(round, 0x9e3779b9)) >>> 0;
  const randomShape = shapes => {
    randomState = (Math.imul(randomState,1664525) + 1013904223) >>> 0;
    return shapes[Math.floor(randomState / 0x100000000 * shapes.length)];
  };
  const shapes = [3, 5, 6, 7, 9, 10, 11, 12, 13, 14];
  const grid = Array.from({ length:size * size }, () => randomShape(shapes));
  const offset = (round - 1) % directions.length;
  const exits = players.map((owner,index) => {
    const seat = players.length === 2 ? index * 2 : index;
    const { cell, dir, path } = exitPaths[(offset + seat) % directions.length];
    path.forEach((at, step) => {
      if (!step) return;
      const incoming = directions.find(bit => neighbor(at,bit) === path[step-1]);
      const outgoing = step === path.length-1 ? dir : directions.find(bit => neighbor(at,bit) === path[step+1]);
      grid[at] = incoming | outgoing;
    });
    const gate = path[players.length === 2 ? 2 : 1 + (index + round) % 2];
    grid[gate] = rotate(rotate(rotate(grid[gate])));
    return { cell, dir, owner };
  });
  grid[center] = 15;
  const lane = exitPaths.find(path => path.cell === exits[round % exits.length]?.cell);
  const snackCell = options.kitchenVariant === "snacks" && lane ? lane.path[2] : -1;
  return { grid, exits, roach:center, heading:directions[offset], stageTurns:0, snackCell, hasSnack:false,
    reverseLeft:Object.fromEntries(players.map(uid => [uid,options.kitchenReverse])) };
}

export function createKitchenGame(players, rawSettings, now) {
  const settings = sanitizeKitchenSettings(rawSettings);
  const seed = Math.floor(Math.random() * 0x100000000);
  return {
    boardMode:kitchenMode, players, currentUid:players[0] || "", scores:Object.fromEntries(players.map(uid => [uid, 0])),
    phase:"playing", phaseEndsAt:now + settings.turnTime * 1000, finished:false, round:1, moveCount:0,
    turnLimit:settings.targetScore * 14, targetScore:settings.targetScore, seed, kitchenRules:settingsForMatch(settings),
    trail:[center], lastMove:{}, ...openStage(players,1,seed,settings),
  };
}

function settingsForMatch(settings) {
  const { kitchenVariant, kitchenStall, kitchenReverse, kitchenPreview } = settings;
  return { kitchenVariant, kitchenStall, kitchenReverse, kitchenPreview };
}

export function previewKitchenMove(game, cell, reverse = false) {
  const grid = [...game.grid];
  const mask = grid[cell];
  grid[cell] = reverse ? ((mask >> 1) | ((mask & 1) << 3)) : rotate(mask);
  let at = game.roach;
  let heading = Math.max(0, directions.indexOf(game.heading));
  const trail = [at];
  const seen = new Set(trail);
  const firstSide = game.moveCount % 2 === 0 ? 1 : 3;
  while (trail.length <= grid.length) {
    const choices = [0, firstSide, 4 - firstSide, 2].map(offset => directions[(heading + offset) % 4]);
    let found = false;
    for (const dir of choices) {
      if (!(grid[at] & dir)) continue;
      const next = neighbor(at,dir);
      if (next < 0) {
        const exit = game.exits.find(exit => exit.cell === at && exit.dir === dir);
        if (exit) return { grid, roach:at, trail, exit, heading:dir };
      } else if (!seen.has(next) && (grid[next] & opposite(dir))) {
        trail.push(next);
        seen.add(next);
        at = next;
        heading = directions.indexOf(dir);
        found = true;
        break;
      }
    }
    if (!found) break;
  }
  return { grid, roach:at, trail, heading:directions[heading] };
}

function leaders(game, players) {
  const best = Math.max(...players.map(uid => game.scores[uid] || 0));
  return players.filter(uid => (game.scores[uid] || 0) === best);
}

export function kitchenAction(game, uid, action, payload, players, settings, now, finish) {
  if (game.finished) return "Partia już się zakończyła.";
  const active = game.players.filter(player => players.includes(player));
  if (!active.includes(uid)) return "Nie ma Cię już przy stole.";
  if (active.length < 2) {
    game.players = active;
    finish(game, active, game.scores);
    return;
  }
  const expired = now >= game.phaseEndsAt;
  if (action === "timeout" && !expired) return "Czas jeszcze nie minął.";
  if (game.phase === "intermission") {
    if (action !== "timeout") return "Poczekaj na następny układ.";
    const round = game.round + 1;
    const options = game.kitchenRules || kitchenDefaults;
    Object.assign(game, openStage(active,round,game.seed || 0,options), { players:active, phase:"playing", round, trail:[center], lastMove:{}, phaseEndsAt:now + settings.turnTime * 1000 });
    if (!active.includes(game.currentUid)) game.currentUid = active[0];
    return;
  }
  const previous = game.players.indexOf(game.currentUid);
  const nextUid = [...game.players.slice(previous + 1), ...game.players.slice(0, previous + 1)].find(player => active.includes(player));
  if (!active.includes(game.currentUid)) {
    game.players = active;
    game.exits = game.exits.filter(exit => active.includes(exit.owner));
    game.currentUid = nextUid;
    game.phaseEndsAt = now + settings.turnTime * 1000;
    return;
  }
  if (action === "board-extend-time") {
    if (expired || game.currentUid !== uid) return "Możesz wydłużyć tylko swój ruch.";
    game.phaseEndsAt += 15000;
    return;
  }
  const reverse = action === "kitchen-reverse";
  const options = game.kitchenRules || kitchenDefaults;
  if (action !== "timeout" && ((!reverse && action !== "kitchen-rotate") || uid !== game.currentUid || expired)) return "Ruch jest już nieaktualny.";
  let cell = -1;
  if (action !== "timeout") {
    if (reverse && !game.reverseLeft?.[uid]) return "Nie masz już obrotu w lewo w tej rundzie.";
    cell = typeof payload === "string" && /^\d{1,2}$/.test(payload) ? Number(payload) : -1;
    if (cell < 0 || cell >= game.grid.length || cell === game.roach) return "Wybierz pole, na którym nie stoi karaluch.";
  }
  game.players = active;
  game.exits = game.exits.filter(exit => active.includes(exit.owner));
  game.lastMove = { cell, uid:game.currentUid };
  game.trail = [game.roach];
  if (cell >= 0) {
    const { exit, ...position } = previewKitchenMove(game, cell, reverse);
    Object.assign(game,position);
    if (reverse) {
      game.reverseLeft[uid] -= 1;
      game.lastMove.reverse = true;
    }
    if (game.snackCell >= 0 && game.trail.includes(game.snackCell)) {
      game.snackCell = -1;
      game.hasSnack = true;
      game.lastMove.snack = true;
    }
    if (exit) {
      const points = game.hasSnack ? 2 : 1;
      game.scores[exit.owner] += points;
      Object.assign(game.lastMove,{ exit, scorer:exit.owner, points });
    }
  }
  game.moveCount += 1;
  game.stageTurns += 1;
  if ((game.lastMove.scorer && game.scores[game.lastMove.scorer] >= game.targetScore) || game.moveCount >= game.turnLimit) {
    finish(game, leaders(game,active), game.scores);
    return;
  }
  game.currentUid = nextUid;
  if (game.lastMove.scorer || game.stageTurns >= (options.kitchenStall || turnsWithoutScore)) {
    game.phase = "intermission";
    game.phaseEndsAt = now + pauseMs;
    return;
  }
  if (options.kitchenVariant === "swap" && game.stageTurns % 3 === 0) {
    const owners = game.exits.map(exit => exit.owner);
    game.exits = game.exits.map((exit,index) => ({ ...exit, owner:owners[(index + owners.length - 1) % owners.length] }));
    game.lastMove.swap = true;
  }
  game.phaseEndsAt = now + settings.turnTime * 1000;
}

export function kitchenBotMove(game, uid, difficulty) {
  if (game.phase !== "playing" || game.currentUid !== uid) return null;
  const ownExit = game.exits.find(exit => exit.owner === uid);
  const candidates = game.grid.flatMap((mask,cell) => {
    if (cell === game.roach) return [];
    return (game.reverseLeft?.[uid] && difficulty !== "easy" ? [false,true] : [false]).map(reverse => {
      const movement = previewKitchenMove(game,cell,reverse);
      const distance = ownExit ? Math.abs(movement.roach % size - ownExit.cell % size) +
        Math.abs(Math.floor(movement.roach / size) - Math.floor(ownExit.cell / size)) : 0;
      const value = movement.exit ? (movement.exit.owner === uid ? 40 : -28) : 9 - distance * 2 +
        (movement.trail.length > 1 ? 2 : -1) + (rotate(mask) !== mask ? .25 : 0);
      const snack = game.snackCell >= 0 && movement.trail.includes(game.snackCell) && !movement.exit ? 3 : 0;
      return { cell, reverse, value:value + snack - (reverse ? 1 : 0) };
    });
  }).sort((a,b) => b.value - a.value);
  const skill = { easy:8, normal:4, hard:2, expert:1 }[difficulty] || 4;
  const uniqueBest = candidates.filter(item => item.value >= 40);
  const options = uniqueBest.length && difficulty !== "easy" ? uniqueBest : candidates.slice(0,skill);
  const move = options[Math.floor(Math.random() * options.length)];
  return move ? { action:move.reverse ? "kitchen-reverse" : "kitchen-rotate", payload:String(move.cell) } : null;
}
