import { cityAnswerMatches, activeCityCategories, cityStopMode, cityStopModes, cityStopUnlockAt, citySubmitGraceMs } from "./cityCountry.js?v=20261217-18";
import { botDifficulty, botIds } from "./bots.js?v=20261121-8";
import { cityBotWords } from "../content/cityCountryBotWords.js?v=20261209-7";

const levels = {
  easy:   { recall:.51, mistake:.22, think:3150, typing:249, variety:.08, retry:.12 },
  normal: { recall:.72, mistake:.13, think:2450, typing:184, variety:.25, retry:.28 },
  hard:   { recall:.85, mistake:.075, think:1760, typing:142, variety:.58, retry:.49 },
  expert: { recall:.94, mistake:.035, think:1310, typing:108, variety:.80, retry:.68 },
};
const difficulty = { country:1.08, city:1.03, animal:1.06, plant:.81, name:1.10, thing:1.12, food:1.02,
  produce:.89, car:.84, person:.87, sport:.80, profession:.94, game:.92, movie:.85, song:.78, instrument:.72,
  body:.93, landmark:.75, character:.95, artist:.84, drink:.88, transport:.92, longWord:.78,
  boardGame:.85, myth:.73, iceCream:.94, exactWord:.9 };
const books = Object.fromEntries(Object.entries(cityBotWords).map(([category,words])=>[category,words.split("|")]));
books.exactWord = [...new Set(Object.values(books).flat())];

function seededRandom(key) {
  let seed = 2166136261;
  for (const char of key) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function shuffled(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function cityBotWriting(game, uid, levelId) {
  const level = levels[levelId] || levels.normal;
  const random = seededRandom(JSON.stringify([game.siteGameId,game.round,uid,levelId]));
  const letter = game.letters[game.round - 1];
  const categories = shuffled(activeCityCategories(game),random);
  const pace = .78 + random() * .53;
  const form = .86 + random() * .26;
  const base = game.phaseStartedAt;
  const originalEnd = base + game.citySeconds * 1000;
  const steps = [];
  const skipped = [];
  let cursor = base + 850 + random() * 2350;

  function attempt(id, candidates, retry) {
    const know = Math.min(.98,level.recall * difficulty[id] * form * (.78 + .055 * Math.min(candidates.length,4)));
    const remembered = candidates.length && random() < know * (retry ? level.retry : 1);
    const pondering = level.think * pace * (.58 + random() * 1.16) * (remembered ? 1 : 1.3);
    const startTyping = cursor + pondering;
    if (!remembered) {
      cursor = startTyping;
      if (!retry && candidates.length) skipped.push([id,candidates]);
      return;
    }
    const count = random() < level.variety ? candidates.length : Math.min(candidates.length,2);
    let answer = candidates[Math.floor(random() ** (count>2 ? 1 : 2) * count)];
    // A hurried answer may start with a different letter. The normal round rules reject it.
    if (random() < level.mistake) answer = books[id].find(word=>!cityAnswerMatches(word,letter)) || answer;
    cursor = startTyping + Math.max(330,[...answer].length * level.typing * pace * (.8 + random() * .45));
    steps.push({id,answer,startTyping,doneAt:Math.round(cursor)});
    cursor += 170 + random() * 410;
  }

  for (const [id] of categories) {
    if (books[id]) attempt(id,books[id].filter(word=>cityAnswerMatches(word,letter,id,game)),false);
  }
  for (const [id,candidates] of skipped) {
    if (cursor > originalEnd-2000) break;
    attempt(id,candidates,true);
  }
  const completed = steps.length===categories.length && steps.every(({id,answer})=>cityAnswerMatches(answer,letter,id,game));
  const submitAt = Math.round(completed ? cursor+550+random()*1100
    : Math.max(cursor+600,originalEnd-(1200+random()*3600)));
  return {steps,submitAt};
}

export function cityBotMove(room, uid, now) {
  const {game, players} = room;
  const level = botDifficulty(room,uid).id;
  if (game.phase==="city-write" && !game.answers?.[uid] && now < game.phaseEndsAt + citySubmitGraceMs) {
    const {steps,submitAt} = cityBotWriting(game,uid,level);
    const dueAt = Math.min(submitAt,game.phaseEndsAt);
    const answers = Object.fromEntries(steps.filter(step=>step.doneAt<=Math.min(dueAt,now)).map(({id,answer})=>[id,answer]));
    const canStop = cityStopMode(game)!==cityStopModes.off && !game.stoppedBy &&
      now>=cityStopUnlockAt(game) && now<game.phaseEndsAt &&
      activeCityCategories(game).every(([id])=>cityAnswerMatches(answers[id],game.letters[game.round-1],id,game));
    return {uid,dueAt,action:canStop?"stop":"submit",payload:answers};
  }
  if (game.phase==="city-review" && !game.reviews?.[uid] && now<game.phaseEndsAt) {
    const random=seededRandom(`${game.siteGameId}:${game.round}:${uid}:review`);
    const answerCount=players.reduce((count, player)=>count+Object.values(game.answers?.[player]||{}).filter(Boolean).length,0);
    const dueAt=Math.min(game.phaseEndsAt-350,game.phaseStartedAt+1300+Math.round(answerCount*105+random()*2300));
    // Players judge category fit. Bots acknowledge the review without voting against unknown answers.
    return {uid,dueAt,action:"review",payload:{}};
  }
  return null;
}

export function nextCityBotMove(room, now) {
  return botIds(room).map(uid=>cityBotMove(room,uid,now)).filter(Boolean).sort((a,b)=>a.dueAt-b.dueAt)[0];
}
