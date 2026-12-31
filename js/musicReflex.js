import { seasonalOrder } from "./holidaySeason.js?v=20261231-1";
import { tournamentCatalogForRegion, tournamentMusicCatalog } from "./tournamentMusic.js?v=20261231-1";
import { cupTrackKey } from "./tournamentMusicKey.js?v=20261117-10";
import { musicReflexMode, musicReflexDefaults } from "./deferredMusicModes.js?v=20261231-1";

export { musicReflexMode, musicReflexDefaults };
export const musicReflexRounds = [5,7,10,15,20,30];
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

const recentLimit = 120;

export function rememberMusicReflexRounds(game, previous) {
  const shown = (game?.deck || []).slice(0, game?.history?.length || 0).reverse();
  const earlier = Array.isArray(previous) ? previous : [];
  return [...new Set([...shown.flatMap(round => [round.trackId, ...round.choices]), ...earlier])]
    .filter(id => catalogById.has(id)).slice(0,recentLimit);
}

function choicesFor(track, pool, usedTitles, recentTitles, random) {
  const year = Number(track.originalReleaseYear || track.year);
  const genre = normalize(track.genre);
  const titles = new Set([titleKey(track)]);
  const artists = new Set([normalize(track.artist)]);
  const distractors = [];
  const weight = item => {
    const otherYear = Number(item.originalReleaseYear || item.year);
    return 1 + Number(Boolean(genre) && normalize(item.genre)===genre) +
      Number(Boolean(year && otherYear) && Math.abs(otherYear-year)<=5);
  };
  const eligible = pool.map(item => {
    const title = titleKey(item);
    const reuse = usedTitles.has(title) ? 2 : recentTitles.has(title) ? 1 : 0;
    // Weighted random order gives similar songs a slight edge while every song can appear.
    const draw = -Math.log(1-random()) / weight(item);
    return {item,title,reuse,draw};
  }).sort((a,b) => a.reuse-b.reuse || a.draw-b.draw);
  for (const {item,title} of eligible) {
    const artist = normalize(item.artist);
    if (titles.has(title) || artists.has(artist)) continue;
    titles.add(title);
    artists.add(artist);
    distractors.push(item.id);
    usedTitles.add(title);
    if (distractors.length===3) return shuffle([track.id,...distractors],random);
  }
  return null;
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
  const recent = rememberMusicReflexRounds(null,raw?.reflexRecent);
  const recentTitles = new Set(recent.map(id=>titleKey(reflexTrack(id))));
  const shuffled = seasonalOrder(shuffle(pool,random),random);
  const ordered = [...shuffled.filter(track=>!recentTitles.has(titleKey(track))),
    ...shuffled.filter(track=>recentTitles.has(titleKey(track)))];
  const correctTracks = [];
  const usedTitles = new Set();
  const artists = new Set();
  for (const allowArtistsToRepeat of [false,true]) {
    for (const track of ordered) {
      if (correctTracks.length===settings.rounds) break;
      const title = titleKey(track), artist = normalize(track.artist);
      if (usedTitles.has(title) || (!allowArtistsToRepeat && artists.has(artist))) continue;
      correctTracks.push(track);
      usedTitles.add(title);
      artists.add(artist);
    }
  }
  const deck=[];
  for (const track of correctTracks) {
    const choices = choicesFor(track,pool,usedTitles,recentTitles,random);
    if (choices) deck.push({trackId:track.id,choices});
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
