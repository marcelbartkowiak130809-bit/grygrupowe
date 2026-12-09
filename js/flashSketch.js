export const flashSketchMode = "board-szkice-na-czas";
export const flashSketchInfo = {
  id:flashSketchMode, name:"Szkice na czas", icon:"✏️", art:"board-flash-sketch",
  players:"2 osoby", minPlayers:2, maxPlayers:2,
  description:"Rysuj przez parę sekund. Na końcu dostaniesz własne szkice w innej kolejności i spróbujesz odgadnąć, co przedstawiają.",
  rules:[
    "Jedna osoba podaje po kolei krótkie hasła. Druga ma po kilka sekund na każdy szkic.",
    "Po całej serii szkice zmieniają kolejność. Autor wpisuje, co przedstawia każdy z nich.",
    "Dokładne trafienia liczą się automatycznie. Osoba podająca może uznać odpowiedniki, a potem zamieniacie się rolami.",
  ],
};

const promptGroups = [
  "czajnik, kaktus w doniczce, karta do gry, kot w pudełku, parasol, mokry but, lornetka, puszka napoju, dziurawy kubek, jamnik",
  "rower bez koła, rękawica bokserska, statek w butelce, lis w lesie, balon na sznurku, śniegowa kula, dynia ze świeczką, flet, porwana skarpetka, złożony namiot",
  "księżyc w okularach, jabłko z robakiem, pizza nad ogniskiem, kubek z wąsami, czapka z pomponem, zegar bez wskazówek, lody na patyku, papuga na ramieniu, kij do hokeja, łopata",
  "trójkątny ser, widelec w rosole, gwizdek sędziego, grzyb w koszyku, tramwaj, wieloryb, kanapka z serem, gąbka do naczyń, skrzynia skarbów, piłka z kolcami",
  "dwa jajka na patelni, żelazko, fotel na kółkach, lodówka z magnesem, plecak, pingwin na lodzie, kieliszek z sokiem, muszla na plaży, duży klucz, telefon z pękniętym ekranem",
  "płetwy do pływania, krzywa wieża, wagon z węglem, rakieta z kartonu, żaba na liściu, królik w kapeluszu, czerwony kalosz, garnek z pokrywką, niebieski latawiec, piłka w siatce",
  "dinozaur za biurkiem, ręczna piła, chleb w tosterze, serce z plasteliny, szczoteczka w szklance, pączek z dziurką, akordeon, mapa skarbu, motorówka, duża agrafka",
  "choinka bez bombek, sanki, lampa naftowa, kaczątko w wannie, zestaw śrubokrętów, gałka lodów, herbata z cytryną, miotła czarownicy, kieszonkowy zegarek, krab z czapką",
  "wiatrak na wzgórzu, fort z poduszek, teleskop, szpulka nici, huśtawka na drzewie, rura odpływowa, konik szachowy, znak stop, cebula, boisko z bramką",
  "most nad rzeką, samochód z otwartym bagażnikiem, baletnica, kreda, opaska na oko, korona, garnitur na wieszaku, kanarek w klatce, rogal w opakowaniu, żółw z parasolem",
  "stare radio, medal na wstążce, klatka schodowa, klepsydra, odcisk łapy, krem do tortu, bagietka, nurkowanie, bałwan z kapeluszem, rękaw w paski",
  "wąż ogrodowy, zamek błyskawiczny, zaklejony karton, latający talerz, świetlik w słoiku, koraliki na nitce, laska cukrowa, tort ze świeczkami, czapka kucharska, łyżwy",
];
export const flashSketchPrompts = promptGroups.flatMap(group => group.split(", "));
export const flashSketchDefaults = { sketchCount:5, sketchSeconds:5, sketchStyle:"text" };
export const sketchCounts = [4,5,7,9];
export const sketchTimes = [3,5,7];
export const sketchStyles = [["text","Wpisujecie hasła w grze"],["externalVoice","Dyktujecie poza grą"]];
export const sketchSendGrace = 4500;
const inkLimit = 12;
const pointLimit = 180;
const roundTime = { cue:25000, guess:18000, verify:15000, reveal:4500 };

export function sanitizeSketchSettings(raw = {}) {
  const {sketchCount, sketchSeconds, sketchStyle} = raw;
  return {
    ...raw,
    sketchCount:sketchCounts.includes(Number(sketchCount)) ? Number(sketchCount) : flashSketchDefaults.sketchCount,
    sketchSeconds:sketchTimes.includes(Number(sketchSeconds)) ? Number(sketchSeconds) : flashSketchDefaults.sketchSeconds,
    sketchStyle:sketchStyles.some(([id]) => id === sketchStyle) ? sketchStyle : flashSketchDefaults.sketchStyle,
  };
}

function phase(game, name, now, duration) {
  game.phase = name;
  game.phaseEndsAt = now + duration;
}

function pick(items, count, random) {
  const available = [...items];
  return Array.from({length:count}, () => available.splice(Math.floor(random() * available.length),1)[0]);
}

function startSeries(game, round, now, random) {
  const words = flashSketchPrompts.filter(word => !(game.used ?? []).includes(word));
  const prompts = pick(words, game.count * 2, random);
  Object.assign(game,{
    round, director:game.players[(round - 1) % 2], artist:game.players[round % 2],
    sheet:0, reviewIndex:0, drawings:[], currentWord:"", currentSpoken:false, cues:prompts, used:[...(game.used ?? []), ...prompts],
    order:[], accepted:false,
  });
  phase(game,"sketch-cue",now,roundTime.cue);
}

export function createFlashSketch(players, raw, now, random = Math.random) {
  const settings = sanitizeSketchSettings(raw);
  const game = {
    boardMode:flashSketchMode, players, count:settings.sketchCount, duration:settings.sketchSeconds * 1000, style:settings.sketchStyle,
    moveCount:0, scores:Object.fromEntries(players.map(uid => [uid, 0])), finished:false,
  };
  startSeries(game,1,now,random);
  return game;
}

export const sketchSuggestion = game => game.cues[game.sheet * 2];
export const alternativeSketchSuggestion = game => game.cues[game.sheet * 2 + 1];
export const reviewDrawing = game => game.drawings[game.order[game.reviewIndex]];
const normalize = text => String(text ?? "").trim().replace(/\s+/gu," ").slice(0,100);
const answerKey = text => normalize(text).toLocaleLowerCase("pl").normalize("NFD").replace(/\p{M}/gu,"").replace(/ł/gu,"l").replace(/[^a-z0-9]+/gu," ").trim();
const usableWord = text => /[\p{L}\p{N}]/u.test(text);
export const openSketch = game => game.phase === "sketch-draw" ? game.phaseEndsAt - sketchSendGrace : 0;

export function cleanSketchInk(ink) {
  if (!Array.isArray(ink) || ink.length > inkLimit) return null;
  const strokes = ink.filter(stroke => Array.isArray(stroke) && stroke.length > 0);
  if (strokes.length !== ink.length || strokes.some(stroke => stroke.length % 2 !== 0 || stroke.length > pointLimit * 2 ||
    !stroke.every(n => Number.isInteger(n) && n >= 0 && n <= 1000))) return null;
  return strokes;
}

function beginDrawing(game, word, now, spoken) {
  game.currentWord = word;
  game.currentSpoken = spoken;
  // Give the shared room time to deliver the cue before the short drawing window.
  game.inkStartsAt = now + 2400;
  phase(game,"sketch-draw",game.inkStartsAt,game.duration + sketchSendGrace);
}

function saveDrawing(game, ink, now, random) {
  game.drawings = [...(game.drawings ?? []), {word:game.currentWord, ink, guess:"", verdict:"pending"}];
  game.currentWord = "";
  if (game.drawings.length < game.count) {
    game.sheet++;
    phase(game,"sketch-cue",now,roundTime.cue);
    return;
  }
  const indexes = game.drawings.map((_, i) => i);
  game.order = pick(indexes, indexes.length, random);
  if (game.order.every((index, i) => index === i)) game.order.push(game.order.shift());
  phase(game,"sketch-guess",now,roundTime.guess);
}

function grade(game, accepted, now) {
  reviewDrawing(game).verdict = accepted ? "yes" : "no";
  if (accepted) game.scores[game.artist]++;
  phase(game,"sketch-reveal",now,roundTime.reveal);
}

function receiveGuess(game, guess, now) {
  const drawing = reviewDrawing(game);
  drawing.guess = guess;
  if (guess && answerKey(guess) === answerKey(drawing.word)) grade(game,true,now);
  else if (guess) phase(game,"sketch-verify",now,roundTime.verify);
  else grade(game,false,now);
}

function nextReview(game, now, finish, random) {
  if (game.reviewIndex + 1 < game.order.length) {
    game.reviewIndex++;
    phase(game,"sketch-guess",now,roundTime.guess);
  } else if (game.round === 1) {
    startSeries(game,2,now,random);
  } else {
    const best = Math.max(0,...Object.values(game.scores));
    finish(game,game.players.filter(uid => game.scores[uid] === best),game.scores);
  }
}

export function flashSketchAction(game, uid, action, payload, now, finish, random = Math.random) {
  if (game.finished || !game.players.includes(uid)) return "Ta gra już się skończyła.";
  if (action === "timeout") {
    if (now < game.phaseEndsAt) return "Czas jeszcze nie minął.";
    switch (game.phase) {
      case "sketch-cue": beginDrawing(game,sketchSuggestion(game),now,false); break;
      case "sketch-draw": saveDrawing(game,[],now,random); break;
      case "sketch-guess": receiveGuess(game,"",now); break;
      case "sketch-verify": grade(game,false,now); break;
      case "sketch-reveal": nextReview(game,now,finish,random); break;
      default: return "Ten etap już się skończył.";
    }
    game.moveCount++;
    return;
  }
  if (now >= game.phaseEndsAt) return "Czas na tę akcję minął.";
  switch (action) {
    case "sketch-word": {
      if (game.phase !== "sketch-cue" || uid !== game.director) return "Teraz słowo wybiera druga osoba.";
      const word = normalize(payload);
      if (!usableWord(word)) return "Podaj krótkie hasło.";
      if (game.drawings?.some(drawing => answerKey(drawing.word) === answerKey(word))) return "To hasło już było w tej serii.";
      beginDrawing(game,word,now,game.style === "externalVoice");
      break;
    }
    case "sketch-save": {
      if (game.phase !== "sketch-draw" || uid !== game.artist || now < openSketch(game)) return "Szkic zapisuje się po sygnale.";
      const ink = cleanSketchInk(payload);
      if (!ink) return "Nie udało się odczytać tego szkicu.";
      saveDrawing(game,ink,now,random);
      break;
    }
    case "sketch-guess":
      if (game.phase !== "sketch-guess" || uid !== game.artist) return "Teraz zgaduje autor szkicu.";
      receiveGuess(game,normalize(payload),now);
      break;
    case "sketch-grade":
      if (game.phase !== "sketch-verify" || uid !== game.director || typeof payload !== "boolean") return "Odpowiedź sprawdza osoba podająca hasło.";
      grade(game,payload,now);
      break;
    default: return "Ta akcja już nie jest dostępna.";
  }
  game.moveCount++;
}

export const sketchInkLimits = {strokes:inkLimit,points:pointLimit};
