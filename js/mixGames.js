import { escapeHtml } from "./utils.js?v=20261208-13";
import { gameCategory, libraryCategories } from "./gameCategories.js?v=20261208-13";
import { isMixMiniGame, mixMiniGames } from "./mixMiniGames.js?v=20261208-13";

export const mixMode = "miks-gier";
export const mixTarget = 3;
export const mixMinCategories = 3;
const votingMs = 12000;
const drawMs = 1800;
const playMs = 240000;
const summaryMs = 5500;
const randomChoice = { id:"random", name:"Pełne losowanie", symbol:"🎲" };
const mixCategories = [{id:"mini",name:"Minigry",symbol:"🕹️"}, ...libraryCategories];
const mixChoices = [randomChoice, ...mixCategories];

export function mixBallot(modes, roundModes, playerCount, isLocked, miniModes = []) {
  const pool = modes.filter(mode => roundModes.has(mode.id) && mode.supportsLobby &&
    !mode.hiddenFromLibrary && playerCount >= mode.minPlayers && playerCount <= mode.maxPlayers && !isLocked(mode.id));
  return {
    random: [...pool.map(mode => mode.id), ...miniModes],
    ...(miniModes.length ? { mini:miniModes } : {}),
    ...Object.fromEntries(libraryCategories.map(category => [category.id, pool.filter(mode =>
      gameCategory(mode) === category.id || mode.collections?.includes(category.id)).map(mode => mode.id)
    ]).filter(([, ids]) => ids.length)),
  };
}

export function mixCategoryOptions(ballot, disabled) {
  const excluded = new Set(Array.isArray(disabled) ? disabled : []);
  const available = mixCategories.filter(({id}) => ballot[id]?.length);
  const enabled = new Set(available.filter(({id}) => !excluded.has(id)).map(({id}) => id));
  // A change in the room size can make a category unavailable.
  for (const {id} of available) {
    if (enabled.size >= mixMinCategories) break;
    enabled.add(id);
  }
  return available.map(category => ({...category, enabled:enabled.has(category.id)}));
}

export function filterMixBallot(ballot, disabled) {
  const categories = mixCategoryOptions(ballot, disabled).filter(category => category.enabled);
  const allowed = new Set(categories.flatMap(({id}) => ballot[id]));
  return {
    random:ballot.random.filter(mode => allowed.has(mode)),
    ...Object.fromEntries(categories.map(({id}) => [id, ballot[id]])),
  };
}

export function createMixGame(players, now) {
  return { mode:mixMode, phase:"mix-vote", round:1, phaseEndsAt:now + votingMs,
    scores:Object.fromEntries(players.map(uid => [uid, 0])), votes:{}, history:[] };
}

export function mixRoundRoom(room) {
  const mix = room?.game;
  if (room?.gameMode !== mixMode || mix?.phase !== "mix-play" || !mix.roundGame) return null;
  return { ...room, gameMode:mix.roundMode, players:mix.roundPlayers, settings:mix.roundSettings, game:mix.roundGame };
}

export function mixRosterChanged(game, players) {
  return game?.phase === "mix-play" && (!Array.isArray(game.roundPlayers) ||
    game.roundPlayers.length !== players.length || !players.every(uid => game.roundPlayers.includes(uid)));
}

export function mixWinner(game, players) {
  const winners = game.winners;
  if (Array.isArray(winners)) return winners.length === 1 && players.includes(winners[0]) ? winners[0] : "";
  const winner = game.winner || game.result?.winner;
  if (players.includes(winner)) return winner;
  const entries = players.map(uid => [uid, Number(game.scores?.[uid] ?? game.totals?.[uid]) || 0]);
  const best = Math.max(0, ...entries.map(([, score]) => score));
  const top = entries.filter(([, score]) => score === best);
  return best > 0 && top.length === 1 ? top[0][0] : "";
}

export function settleMixRound(game, players, now, reason = "") {
  if (game.phase !== "mix-play") return;
  const child = game.roundGame;
  if (!reason && !child?.finished && child?.phase !== "gameSummary") return;
  const winner = reason ? "" : mixWinner(child, players);
  if (winner) game.scores[winner] = (Number(game.scores[winner]) || 0) + 1;
  const result = { round:game.round, mode:game.roundMode, winner, reason };
  game.history = [...(game.history || []).slice(-39), result];
  game.roundResult = result;
  game.phase = "mix-summary";
  game.phaseEndsAt = now + summaryMs;
  delete game.roundGame;
  delete game.roundSettings;
  delete game.roundPlayers;
}

function drawMode(game, players, ballot, now, rng) {
  const categories = Object.keys(ballot).filter(key => ballot[key].length);
  const votes = Object.fromEntries(categories.map(key => [key, 0]));
  for (const uid of players) {
    const key = game.votes?.[uid];
    if (categories.includes(key)) votes[key]++;
  }
  const best = Math.max(0, ...Object.values(votes));
  const leaders = best ? categories.filter(key => votes[key] === best) : ["random"];
  const category = leaders[Math.floor(rng() * leaders.length)];
  const candidates = ballot[category];
  if (!candidates?.length) return "Brak dostępnych gier dla tej liczby graczy.";
  const seen = new Set((game.history || []).map(row => row.mode));
  const fresh = candidates.filter(id => !seen.has(id));
  const pool = fresh.length ? fresh : candidates.filter(id => id !== game.roundMode);
  const draw = pool.length ? pool : candidates;
  Object.assign(game, { phase:"mix-draw", phaseEndsAt:now + drawMs, category,
    roundMode:draw[Math.floor(rng() * draw.length)] });
}

export function voteMix(game, players, uid, category, ballot, now, rng = Math.random) {
  if (game.phase !== "mix-vote" || now >= game.phaseEndsAt) return "Głosowanie już się skończyło.";
  if (!players.includes(uid) || !ballot[category]?.length || !Object.hasOwn(ballot, category)) return "Ta kategoria jest niedostępna.";
  game.votes = { ...game.votes, [uid]:category };
  if (players.every(player => Object.hasOwn(game.votes, player))) return drawMode(game, players, ballot, now, rng);
}

export function advanceMix(game, players, ballot, createRound, now, rng = Math.random) {
  if (mixRosterChanged(game, players)) return settleMixRound(game, players, now, "roster");
  if (now < game.phaseEndsAt || game.finished) return "Ten etap trwa.";
  if (game.phase === "mix-vote") return drawMode(game, players, ballot, now, rng);
  if (game.phase === "mix-draw") {
    if (!ballot.random.includes(game.roundMode)) return drawMode(game, players, ballot, now, rng);
    const offset = (game.round - 1) % players.length;
    const roundPlayers = [...players.slice(offset), ...players.slice(0, offset)];
    const { settings, state, endsAt = now + playMs } = createRound(game.roundMode, roundPlayers, now);
    state.siteGameId = `${game.siteGameId}-${game.round}`;
    Object.assign(game, { phase:"mix-play", phaseEndsAt:endsAt, roundPlayers,
      roundSettings:settings, roundGame:state });
    return;
  }
  if (game.phase === "mix-play") {
    if (isMixMiniGame(game.roundMode) && game.roundGame) {
      game.roundGame.finished = true;
      return settleMixRound(game, players, now);
    }
    return settleMixRound(game, players, now, "timeout");
  }
  if (game.phase === "mix-summary") {
    const winner = game.roundResult?.winner;
    if (players.includes(winner) && game.scores[winner] >= mixTarget) {
      Object.assign(game, { phase:"result", finished:true, phaseEndsAt:0, winner, winners:[winner], finishedAt:now });
    } else {
      Object.assign(game, { phase:"mix-vote", round:game.round + 1, phaseEndsAt:now + votingMs, votes:{} });
    }
    return;
  }
  return "Ten etap już się skończył.";
}

const shownCategory = id => mixChoices.find(category => category.id === id) || randomChoice;

export function renderMixGame(root, { room, accounts, currentUser, ballot, getMode, renderRound }, actions) {
  const game = room.game;
  const roundInfo = id => mixMiniGames[id] || getMode(id);
  const roundMode = game.roundMode && roundInfo(game.roundMode);
  const category = shownCategory(game.category);
  const nick = uid => escapeHtml((accounts[uid] || room.playerProfiles?.[uid])?.nick || "Gracz");
  const stage = `${game.siteGameId}:${game.round}:${game.phase}:${game.roundMode || ""}`;
  if (root.dataset.mixStage !== stage) {
    root.dataset.mixStage = stage;
    root.innerHTML = `<div class="page mix-page">
      <header class="mix-header"><div><p class="eyebrow">RUNDA ${game.round} · GRA DO ${mixTarget} PUNKTÓW</p><h1>Miks gier</h1></div>
        <div class="mix-header-actions"><span class="mix-clock" data-mix-clock ${game.finished ? "hidden" : ""}></span><button type="button" class="ghost" data-mix-leave>Wyjdź</button></div>
        <div class="mix-scoreboard" data-mix-scores></div></header>
      <div data-mix-body></div></div>`;
    root.querySelector("[data-mix-leave]").onclick = () => actions.leaveRoom("platform");
  }
  const scores = root.querySelector("[data-mix-scores]");
  scores.innerHTML = [...room.players].sort((a, b) => (game.scores[b] || 0) - (game.scores[a] || 0)).map(uid => {
    const points = Number(game.scores[uid]) || 0;
    return `<div class="mix-score ${uid === currentUser ? "is-you" : ""}"><b>${nick(uid)}</b><span class="mix-pips" aria-hidden="true">${Array.from({length:mixTarget}, (_, i) => `<i class="${i < points ? "is-earned" : ""}"></i>`).join("")}</span><strong>${points}/${mixTarget}</strong></div>`;
  }).join("");
  const body = root.querySelector("[data-mix-body]");
  if (game.phase === "mix-play") return renderRound(body, mixRoundRoom(room));
  if (game.phase === "mix-vote") {
    const ballotKey = Object.keys(ballot).join(",");
    if (body.dataset.mixBallot !== ballotKey) {
      body.dataset.mixBallot = ballotKey;
      body.innerHTML = `<section class="mix-stage"><h2>Co gramy w tej rundzie?</h2>
        <div class="mix-votes">${mixChoices.filter(choice => ballot[choice.id]?.length).map((choice, index) =>
          `<button type="button" class="mix-choice" style="--mix-hue:${(265 + index * 51) % 360}" data-mix-choice="${choice.id}" aria-pressed="false"><span aria-hidden="true">${choice.symbol}</span><b>${choice.name}</b></button>`).join("")}</div>
        <p class="mix-vote-count" data-mix-vote-count></p></section>`;
      body.querySelectorAll("[data-mix-choice]").forEach(button => {
        button.onclick = () => actions.mixVote(game.round, button.dataset.mixChoice);
      });
    }
    body.querySelectorAll("[data-mix-choice]").forEach(button => {
      button.setAttribute("aria-pressed", String(game.votes?.[currentUser] === button.dataset.mixChoice));
    });
    const voted = room.players.filter(uid => game.votes?.[uid]).length;
    body.querySelector("[data-mix-vote-count]").textContent = `Głosy oddane ${voted}/${room.players.length}`;
    return;
  }
  if (body.firstElementChild) return;
  if (game.phase === "mix-draw") {
    body.innerHTML = `<section class="mix-stage mix-draw"><span class="mix-stage-icon" aria-hidden="true">${escapeHtml(roundMode.symbol)}</span><p class="eyebrow">${category.name}</p><h2>${escapeHtml(roundMode.name)}</h2><p>${escapeHtml(roundMode.description)}</p></section>`;
    return;
  }
  if (game.phase === "mix-summary") {
    const result = game.roundResult;
    const detail = result.reason === "timeout" ? "Skończył się czas na tę grę." : result.reason === "roster" ? "Skład pokoju się zmienił." : "Brak jednego zwycięzcy.";
    body.innerHTML = `<section class="mix-stage" aria-live="polite"><span class="mix-stage-icon" aria-hidden="true">${result.winner ? "✦" : "↻"}</span><p class="eyebrow">${escapeHtml(roundMode.name)}</p><h2>${result.winner ? `${nick(result.winner)} zdobywa punkt!` : "Runda bez punktu"}</h2><p>${result.winner ? (game.scores[result.winner] === mixTarget ? "Za chwilę wyniki." : "Za chwilę kolejne głosowanie.") : detail}</p></section>`;
    return;
  }
  body.innerHTML = `<section class="mix-stage mix-final"><span class="mix-stage-icon" aria-hidden="true">🏆</span><h2>${nick(game.winner)} wygrywa Miks gier!</h2>
    <div class="mix-history">${(game.history || []).slice(-8).reverse().map(row => `<div><span>${escapeHtml(roundInfo(row.mode).name)}</span><b>${row.winner ? nick(row.winner) : "Bez punktu"}</b></div>`).join("")}</div>
    ${room.hostUid === currentUser ? '<button type="button" class="primary" data-mix-lobby>Wróć do pokoju</button>' : '<p>Host może wrócić do pokoju.</p>'}</section>`;
  body.querySelector("[data-mix-lobby]")?.addEventListener("click", actions.returnToRoom);
}
