import { tournamentCatalogForRegion, tournamentMusicCatalog } from "./tournamentMusic.js?v=20261214-8";
import { cupTrackKey } from "./tournamentMusicKey.js?v=20261117-10";
import { musicReflexMode, musicReflexDefaults } from "./deferredMusicModes.js?v=20261214-8";

export { musicReflexMode, musicReflexDefaults };
export const musicReflexRounds = [5,7,10,15];
export const musicReflexTimes = [10,15,20];
export const musicReflexRegions = [["global","Globalne"],["polish","Polskie"],["all","Mieszane"]];
export const musicReflexMaxPoints = 1000;
const leadMs = 2800;
export const musicReflexRevealMs = 5500;

const playable = track => track?.title && track.artist && /^https:\/\//.test(track.previewUrl);
const normalize = value => String(value || "").normalize("NFKC").trim().toLowerCase();
const titleKey = track => cupTrackKey(track).split("|")[1] || normalize(track.title);
const catalogById = new Map(tournamentMusicCatalog.filter(playable).map(track => [track.id,track]));
export const reflexTrack = id => catalogById.get(id);
export const reflexRound = game => game.deck[game.round-1];

export function musicReflexSettings(raw = {}) {
  const rounds=Number(raw.rounds), choiceTime=Number(raw.choiceTime);
  return {
    region:musicReflexRegions.some(([id])=>id===raw.region)?raw.region:musicReflexDefaults.region,
    rounds:musicReflexRounds.includes(rounds)?rounds:musicReflexDefaults.rounds,
    choiceTime:musicReflexTimes.includes(choiceTime)?choiceTime:musicReflexDefaults.choiceTime,
  };
}

function shuffle(items, random) {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) {
    const swap=Math.floor(random()*(i+1));
    [result[i],result[swap]]=[result[swap],result[i]];
  }
  return result;
}

function choicesFor(track, pool, random) {
  const year = Number(track.originalReleaseYear || track.year);
  const genre = normalize(track.genre);
  const eligible = shuffle(pool,random).filter(item=>titleKey(item)!==titleKey(track));
  const relevance = item => {
    const otherYear=Number(item.originalReleaseYear || item.year);
    return Number(Boolean(genre) && normalize(item.genre)===genre)*2 +
      Number(Boolean(year && otherYear) && Math.abs(otherYear-year)<=5);
  };
  eligible.sort((a,b)=>relevance(b)-relevance(a));
  const distractors=[];
  const titles=new Set([titleKey(track)]);
  const artists=new Set([normalize(track.artist)]);
  for (const item of eligible) {
    const title=titleKey(item), artist=normalize(item.artist);
    if (titles.has(title) || artists.has(artist)) continue;
    titles.add(title);
    artists.add(artist);
    distractors.push(item.id);
    if (distractors.length===3) break;
  }
  return distractors.length===3?shuffle([track.id,...distractors],random):null;
}

function startRound(game, now) {
  Object.assign(game,{
    phase:"reflex-listen",
    listenAt:now+leadMs,
    phaseEndsAt:now+leadMs+game.choiceTime*1000,
    answers:{},
  });
}

export function createMusicReflexGame(players, raw, now, random = Math.random) {
  const settings=musicReflexSettings(raw);
  const pool=(settings.region==="all"?tournamentMusicCatalog:tournamentCatalogForRegion(settings.region)).filter(playable);
  const deck=[];
  const playedTitles=new Set();
  for (const track of shuffle(pool,random)) {
    const title=titleKey(track);
    if (playedTitles.has(title)) continue;
    const choices=choicesFor(track,pool,random);
    if (!choices) continue;
    deck.push({ trackId:track.id, choices });
    playedTitles.add(title);
    if (deck.length===settings.rounds) break;
  }
  if (!deck.length) throw new Error("Brakuje utworów do przygotowania rundy.");
  const game={mode:musicReflexMode,players:[...new Set(players)],deck,round:1,...settings,totalRounds:deck.length,
    scores:Object.fromEntries(players.map(uid=>[uid,0])),history:[],finished:false};
  startRound(game,now);
  return game;
}

function reveal(game,survivors,now) {
  const {trackId}=reflexRound(game);
  const results={};
  for (const uid of survivors) {
    const answer=game.answers?.[uid];
    const elapsed=answer?Math.max(0,answer.at-game.listenAt):null;
    const correct=answer?.choice===trackId;
    const points=correct?Math.max(100,Math.round(musicReflexMaxPoints-900*elapsed/(game.choiceTime*1000))):0;
    game.scores[uid]=(Number(game.scores[uid])||0)+points;
    results[uid]={choice:answer?.choice||"",elapsed:elapsed??-1,points,correct};
  }
  game.history=[...(game.history||[]),{ trackId, results }];
  game.phase="reflex-reveal";
  game.phaseEndsAt=now+musicReflexRevealMs;
}

export function applyMusicReflexAction(game, uid, action, choice, roomPlayers, now, answeredAt = now) {
  const players=game.players.filter(player=>roomPlayers.includes(player));
  if (!players.includes(uid)) return "Nie bierzesz udziału w tej rozgrywce.";
  if (game.phase==="reflex-listen") {
    game.answers ||= {};
    if (action==="answer") {
      if (answeredAt<game.listenAt || answeredAt>=game.phaseEndsAt) return "Czas na tę odpowiedź minął.";
      if (Object.hasOwn(game.answers,uid)) return "Odpowiedź jest już zapisana.";
      if (!reflexRound(game).choices.includes(choice)) return "Wybierz jedną z czterech odpowiedzi.";
      game.answers[uid]={choice,at:answeredAt};
    } else if (action==="skip" && game.players.length===1) {
      reveal(game,players,now);
      return;
    } else if (action!=="advance") return "Ta akcja jest teraz niedostępna.";
    if (now>=game.phaseEndsAt || players.every(player=>Object.hasOwn(game.answers,player))) {
      reveal(game,players,now);
    } else if (action==="advance") return "Runda jeszcze trwa.";
    return;
  }
  if (action!=="advance" || game.phase!=="reflex-reveal" || now<game.phaseEndsAt) return "Ta runda już się zmieniła.";
  if (game.round<game.totalRounds) {
    game.round++;
    startRound(game,now);
  } else {
    const max=Math.max(0,...players.map(player=>game.scores[player]));
    game.winners=max>0?players.filter(player=>game.scores[player]===max):[];
    game.winner=game.winners[0]||"";
    game.phase="result";
    game.phaseEndsAt=0;
    game.finished=true;
    game.finishedAt=now;
  }
}
