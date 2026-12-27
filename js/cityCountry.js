import { isBotId } from "./bots.js?v=20261121-8";

export const cityCountryMode = "panstwa-miasta";
export const cityLetters = [..."ABCDEFGHIJKLMNOPRSTUWZ"];
export const cityCategories = [
  ["country","Państwo","🌍"], ["city","Miasto","🏙️"], ["animal","Zwierzę","🐾"],
  ["plant","Roślina","🌿"], ["name","Imię","✍️"], ["thing","Rzecz","📦"],
  ["food","Jedzenie","🍲"], ["produce","Owoc lub warzywo","🍐"],
  ["car","Marka samochodu","🚘"], ["person","Znana osoba","⭐"],
  ["sport","Sport","🏅"], ["profession","Zawód","🛠️"],
  ["game","Gra wideo","🎮"], ["movie","Film lub serial","🎬"],
  ["song","Piosenka","🎵"], ["instrument","Instrument","🎸"],
  ["body","Część ciała","🦵"], ["landmark","Rzeka, jezioro lub góra","⛰️"],
  ["character","Postać fikcyjna","🐉"], ["artist","Wykonawca lub zespół","🎤"],
  ["drink","Napój","🧃"], ["transport","Środek transportu","🚲"],
  ["longWord","Słowo z co najmniej 10 literami","🔤"],
  ["boardGame","Gra planszowa","🎲"], ["myth","Postać mitologiczna","🏛️"], ["iceCream","Smak lodów","🍦"],
  ["budget","Co kupisz za 20 zł?","🛍️"], ["exactWord","Słowo na 5 liter","🔠"],
];
export const cityCustomCategoryLimit = 12;
export const cityStopModes = { off:0, double:1, countdown:2, instant:3 };
export const cityCountryDefaults = { cityRounds:5, citySeconds:45, cityStopMode:cityStopModes.off, cityHints:true, cityAiEnabled:true,
  cityCustomCategories:[], cityBudget:20, cityWordLength:5,
  cityLetterPool:cityLetters, cityCategoryIds:cityCategories.slice(0,6).map(([id])=>id) };
export const cityRoundOptions = [3,5,7,10];
export const cityTimeOptions = [30,45,60,90,120,150,180,210,240,300];
const drawMs = 2350;
export const citySubmitGraceMs = 2300;
const reviewMs = 20000;

export function cityStopMode(settings) {
  if (Object.values(cityStopModes).includes(settings.cityStopMode)) return settings.cityStopMode;
  return settings.cityStop===true ? cityStopModes.double : cityStopModes.off;
}

export function cityCategoryName(value) {
  return typeof value === "string" ? value.normalize("NFC").trim().replace(/\s+/gu," ").slice(0,48).trim() : "";
}

const categoryKey = name => name.toLocaleLowerCase("pl-PL");
const boundedInteger = (value,min,max,fallback) => {
  const number=Number(value);
  return Number.isInteger(number) && number>=min && number<=max ? number : fallback;
};

function customCategories(raw) {
  if (!Array.isArray(raw)) return [];
  const names = new Set(cityCategories.map(([,name])=>categoryKey(name)));
  const ids = new Set();
  const items = [];
  for (const item of raw) {
    if (items.length>=cityCustomCategoryLimit) break;
    const name=cityCategoryName(item?.name);
    if (typeof item?.id!=="string" || !/^custom-[a-zA-Z0-9]{6,24}$/.test(item.id) ||
        (name.match(/[\p{L}\p{N}]/gu)?.length ?? 0)<2 || names.has(categoryKey(name)) || ids.has(item.id)) continue;
    items.push({id:item.id,name});
    names.add(categoryKey(name));
    ids.add(item.id);
  }
  return items;
}

export function availableCityCategories(settings) {
  const budget=boundedInteger(settings.cityBudget,1,100000,cityCountryDefaults.cityBudget);
  const length=boundedInteger(settings.cityWordLength,2,20,cityCountryDefaults.cityWordLength);
  return [...cityCategories.map(entry=>{
    const [id,,icon]=entry;
    if (id==="budget") return [id,`Co kupisz za ${budget} zł?`,icon];
    if (id==="exactWord") return [id,`Słowo na ${length} ${length>=2 && length<=4 ? "litery" : "liter"}`,icon];
    return entry;
  }),...customCategories(settings.cityCustomCategories).map(({id,name})=>[id,name,"✨"])];
}

export function cityCountrySettings(raw = {}) {
  const cityRounds = Number(raw.cityRounds), citySeconds = Number(raw.citySeconds);
  const rounds = cityRoundOptions.includes(cityRounds) ? cityRounds : cityCountryDefaults.cityRounds;
  const letters = cityLetters.filter(letter=>Array.isArray(raw.cityLetterPool)&&raw.cityLetterPool.includes(letter));
  const cityBudget=boundedInteger(raw.cityBudget,1,100000,cityCountryDefaults.cityBudget);
  const cityWordLength=boundedInteger(raw.cityWordLength,2,20,cityCountryDefaults.cityWordLength);
  const cityCustomCategories=customCategories(raw.cityCustomCategories);
  const categories = availableCityCategories({cityCustomCategories,cityBudget,cityWordLength}).map(([id])=>id)
    .filter(id=>Array.isArray(raw.cityCategoryIds)&&raw.cityCategoryIds.includes(id));
  return {
    cityRounds:rounds, cityStopMode:cityStopMode(raw), cityHints:raw.cityHints!==false, cityAiEnabled:raw.cityAiEnabled!==false,
    citySeconds:cityTimeOptions.includes(citySeconds) ? citySeconds : cityCountryDefaults.citySeconds,
    cityLetterPool:letters.length>=rounds ? letters : cityLetters,
    cityCategoryIds:categories.length>=3 ? categories : cityCountryDefaults.cityCategoryIds,
    cityBudget,cityWordLength,cityCustomCategories,
  };
}

function beginDraw(game, now) {
  Object.assign(game, {
    phase:"city-draw", phaseStartedAt:now, phaseEndsAt:now + drawMs,
    answers:{}, reviews:{}, points:{}, rejected:{}, cityAiHints:null, stoppedBy:"", cityStopStartedAt:0,
  });
}

export function createCityCountryGame(players, settings, now, rng = Math.random) {
  const {cityRounds,citySeconds,cityStopMode,cityHints,cityAiEnabled,cityLetterPool,cityCategoryIds,cityBudget,cityWordLength,cityCustomCategories} = cityCountrySettings(settings);
  const letters = [...cityLetterPool];
  for (let i = letters.length - 1; i > 0; i--) {
    const index = Math.floor(rng() * (i + 1));
    [letters[i], letters[index]] = [letters[index], letters[i]];
  }
  const game = { mode:cityCountryMode, round:1, totalRounds:cityRounds, citySeconds, cityStopMode, cityHints, cityAiEnabled, cityCategoryIds,cityBudget,cityWordLength,cityCustomCategories,
    letters:letters.slice(0,cityRounds), scores:Object.fromEntries(players.map(uid=>[uid,0])) };
  beginDraw(game,now);
  return game;
}

export function cityAnswerIssue(value, letter, category, settings = {}) {
  const word = typeof value === "string" ? value.normalize("NFC").trim() : "";
  if (!word) return "Brak odpowiedzi";
  if ((word.match(/[\p{L}\p{N}]/gu)?.length ?? 0)<2) return "Za krótka odpowiedź (min. 2 znaki)";
  if (!word.toLocaleUpperCase("pl-PL").startsWith(letter)) return "Zła litera";
  if (category==="longWord" && (!/^\p{L}+$/u.test(word) || [...word].length<10)) return "Wymagane jedno słowo, min. 10 liter";
  const length=boundedInteger(settings.cityWordLength,2,20,cityCountryDefaults.cityWordLength);
  if (category==="exactWord" && (!/^\p{L}+$/u.test(word) || [...word].length!==length)) return `Wymagane jedno słowo o długości ${length}`;
  return "";
}

export function cityAnswerMatches(value, letter, category, settings) {
  return cityAnswerIssue(value,letter,category,settings)==="";
}

export function cityClock(game, now) {
  const remaining = Math.max(0,game.phaseEndsAt-now);
  const stopped = game.phase==="city-write" && Boolean(game.stoppedBy) && game.cityStopStartedAt>0;
  const accelerated = stopped && cityStopMode(game)===cityStopModes.double;
  const stopDuration = stopped ? game.phaseEndsAt-game.cityStopStartedAt : 0;
  return {
    remaining,
    shown:remaining*(accelerated ? 2 : 1),
    accelerated,
    pressure:stopDuration>0 ? 1-Math.min(1,remaining/stopDuration) : 0,
  };
}

const normalized = value => value.normalize("NFC").toLocaleLowerCase("pl-PL")
  .normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ł","l").replace(/[^\p{L}\p{N}]+/gu,"");
const submitted = (game, players) => players.every(uid=>game.answers?.[uid]);
const reviewed = (game, players) => players.every(uid=>game.reviews?.[uid]);
export const activeCityCategories = game => availableCityCategories(game).filter(([id])=>game.cityCategoryIds.includes(id));

export const cityStopUnlockAt = game => game.phaseStartedAt + activeCityCategories(game).length * 10_000;

function finishReview(game, players, now) {
  const letter = game.letters[game.round - 1];
  const points = Object.fromEntries(players.map(uid=>[uid,{}]));
  const rejected = Object.fromEntries(players.map(uid=>[uid,{}]));
  const categories = activeCityCategories(game);
  for (const [category] of categories) {
    const accepted = new Map();
    for (const uid of players) {
      const value = game.answers?.[uid]?.[category];
      const judges = players.filter(reviewer=>reviewer!==uid && !isBotId(reviewer));
      const votes = judges.filter(reviewer=>game.reviews?.[reviewer]?.[uid]?.[category]===true).length;
      if (cityAnswerMatches(value,letter,category,game) && votes <= judges.length / 2) accepted.set(uid,normalized(value));
      else if (value) rejected[uid][category] = true;
    }
    const counts = new Map();
    for (const value of accepted.values()) counts.set(value,(counts.get(value)||0)+1);
    for (const uid of players) {
      points[uid][category] = accepted.has(uid) ? (counts.get(accepted.get(uid))===1 ? 10 : 5) : 0;
      game.scores[uid] = (Number(game.scores[uid])||0) + points[uid][category];
    }
  }
  const summaryMs = Math.max(9000,categories.length*1200);
  Object.assign(game,{phase:"city-summary",phaseStartedAt:now,phaseEndsAt:now+summaryMs,points,rejected});
}

function beginReview(game, players, now) {
  const letter = game.letters[game.round - 1];
  const categories = activeCityCategories(game);
  const answerCount = players.reduce((total,uid)=>total+categories.filter(([category])=>
    cityAnswerMatches(game.answers?.[uid]?.[category],letter,category,game)).length,0);
  if (!answerCount) return finishReview(game,players,now);
  const reviewDuration = reviewMs + Math.max(0,answerCount-12)*550;
  Object.assign(game,{phase:"city-review",phaseStartedAt:now,phaseEndsAt:now+reviewDuration});
}

export function applyCityCountryAction(game, players, uid, action, payload, now) {
  if (game.finished || !players.includes(uid)) return "Ta runda już się skończyła.";
  const categories = activeCityCategories(game);
  if ((action === "submit" || action === "stop") && game.phase === "city-write") {
    const wantsStop = action==="stop";
    const saved = game.answers?.[uid];
    const mode = cityStopMode(game);
    const remaining = game.phaseEndsAt-now;
    if (wantsStop) {
      if (mode===cityStopModes.off) return "STOP jest wyłączony.";
      if (game.stoppedBy || remaining<=0) return "Nie można już użyć STOP w tej rundzie.";
      if (now<cityStopUnlockAt(game)) return "STOP jeszcze się nie odblokował.";
    } else if (saved || now >= game.phaseEndsAt + citySubmitGraceMs) {
      return "Zgłoszenia są już zamknięte.";
    }
    if (!saved) {
      const answers=Object.fromEntries(categories.map(([id])=>[id,String(payload?.[id] ?? "").trim().slice(0,60)]));
      game.answers = {...game.answers,[uid]:answers};
    }
    if (submitted(game,players)) return beginReview(game,players,now);
    if (wantsStop) {
      const timeLeft = mode===cityStopModes.double ? Math.ceil(remaining/2)
        : mode===cityStopModes.countdown ? Math.min(10000,remaining) : 0;
      Object.assign(game,{stoppedBy:uid,cityStopStartedAt:now,phaseEndsAt:now+timeLeft});
    }
    return;
  }
  if (action === "review" && game.phase === "city-review" && now < game.phaseEndsAt) {
    if (game.reviews?.[uid]) return "Twoje sprawdzenie zostało już zapisane.";
    const letter = game.letters[game.round - 1];
    const flags = Object.fromEntries(players.filter(target=>target!==uid).map(target=>[target,
      Object.fromEntries(categories.filter(([id])=>payload?.[target]?.[id]===true &&
        cityAnswerMatches(game.answers?.[target]?.[id],letter,id,game)).map(([id])=>[id,true])),
    ]));
    game.reviews = {...game.reviews,[uid]:{...flags,submitted:true}};
    if (reviewed(game,players)) finishReview(game,players,now);
    return;
  }
  if (action !== "advance") return "Ta runda już się skończyła.";
  if (game.phase === "city-write") {
    if (submitted(game,players) || now >= game.phaseEndsAt + citySubmitGraceMs) return beginReview(game,players,now);
  } else if (now >= game.phaseEndsAt) {
    if (game.phase === "city-draw") {
      Object.assign(game,{phase:"city-write",phaseStartedAt:now,phaseEndsAt:now+game.citySeconds*1000});
      return;
    }
    if (game.phase === "city-review") return finishReview(game,players,now);
    if (game.phase !== "city-summary") return "Ten etap już się skończył.";
    if (game.round < game.totalRounds) {
      game.round++;
      return beginDraw(game,now);
    }
    const highest = Math.max(0,...players.map(player=>Number(game.scores[player])||0));
    Object.assign(game,{phase:"result",finished:true,finishedAt:now,phaseEndsAt:0,
      winners:players.filter(player=>highest>0&&game.scores[player]===highest)});
    return;
  }
  return "Ten etap jeszcze trwa.";
}
