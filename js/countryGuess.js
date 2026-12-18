import { normalizeAnswer } from "./utils.js?v=20261217-10";
import { animalPhotos } from "./animalGuessData.js?v=20261217-1";

import { logoGuessEntries } from "./logoGuessData.js?v=20261217-2";

export const countryGuessMode = "guess-the-country";
export const countryGuessSoloMode = "guess-the-country-solo";
export const animalGuessMode = "zgadnij-zwierze";
export const animalGuessSoloMode = "zgadnij-zwierze-solo";
export const logoGuessMode = "guess-the-logo";
export const logoGuessSoloMode = "guess-the-logo-solo";
export const isPhotoGuessMode = mode => [countryGuessMode,animalGuessMode,logoGuessMode].includes(mode);
export const countryGuessDefaults = {rounds:10,flagSeconds:20,flagLevel:"all",includeTerritories:false};
export const countryGuessRounds = [3,5,10,15,20,30];
export const countryGuessTimes = [10,15,20,30,45];
export const countryFlagLevels = [["all","Wszystkie"],["easy","Łatwe"],["medium","Średnie"],["hard","Trudne"]];
const revealMs = 3500;

export const countryFlagCodes = "ad ae af ag al am ao ar at au az ba bb bd be bf bg bh bi bj bn bo br bs bt bw by bz ca cd cf cg ch ci ck cl cm cn co cr cu cv cy cz de dj dk dm do dz ec ee eg er es et fi fj fm fr ga gb gd ge gh gm gn gq gr gt gw gy hn hr ht hu id ie il in iq ir is it jm jo jp ke kg kh ki km kn kp kr kw kz la lb lc li lk lr ls lt lu lv ly ma mc md me mg mh mk ml mm mn mr mt mu mv mw mx my mz na ne ng ni nl no np nr nu nz om pa pe pg ph pk pl ps pt pw py qa ro rs ru rw sa sb sc sd se sg si sk sl sm sn so sr ss st sv sy sz td tg th tj tl tm tn to tr tt tv tw tz ua ug us uy uz va vc ve vn vu ws xk ye za zm zw".split(" ");
const easyFlags = new Set("ar at au be bg br by ca ch cn cz de dk eg es fi fr gb gr hr hu ie il in is it jp kr lt mx nl no nz pl pt ro ru se sk tr ua us".split(" "));
const hardFlags = new Set("ag ao bb bf bi bj bn bs bt bw bz cf cg ci ck cv dj dm er fj fm ga gd gm gn gq gw gy hn ki km kn la lc li lr ls mh ml mr mu mv mw mz ne nr nu om pg pw sb sc sd sl sm sr ss st sv sz td tg tj tl tm to tt tv vc vu ws xk zm zw".split(" "));
export const territoryFlagCodes = "ai as aw ax bm cw fk fo gg gi gl gu hk im je ky mo mp ms nf pf pn pr sx tc tk vg vi".split(" ");
const territoryFlags = new Set(territoryFlagCodes);
const flagLevel = code => easyFlags.has(code) ? "easy" : hardFlags.has(code) || territoryFlags.has(code) ? "hard" : "medium";
export const allowsTerritoryFlags = level => level==="all" || level==="hard";
export function countryFlagPool(level,includeTerritories=false) {
  const countries = level==="all" ? countryFlagCodes : countryFlagCodes.filter(code=>flagLevel(code)===level);
  return includeTerritories===true && allowsTerritoryFlags(level) ? [...countries,...territoryFlagCodes] : countries;
}
const polishNames = new Intl.DisplayNames(["pl"],{type:"region"});
const englishNames = new Intl.DisplayNames(["en"],{type:"region"});
const aliases = {
  ae:["ZEA","Emiraty Arabskie","UAE"],
  ax:["Alandy","Wyspy Alandzkie","Aland Islands"],
  ba:["Bośnia","Bosnia","Bośnia i Hercegowina","Bosnia and Herzegovina"],
  bn:["Brunei Darussalam"],
  cd:["DR Konga","DR Kongo","DR Congo","DRK","DRC","Demokratyczna Republika Konga","Democratic Republic of the Congo","Kongo Kinszasa","Congo Kinshasa"],
  cf:["Republika Środkowoafrykańska","Central African Republic"],
  cg:["Republika Konga","Republic of the Congo","Kongo Brazzaville","Congo Brazzaville"],
  ci:["Wybrzeże Kości Słoniowej","Ivory Coast","Côte d’Ivoire"],
  cv:["Republika Zielonego Przylądka","Wyspy Zielonego Przylądka","Zielony Przylądek","Cape Verde","Cabo Verde"],
  cz:["Republika Czeska","Czech Republic"],
  gb:["Wielka Brytania","Brytania","Britain","United Kingdom","Great Britain","UK","GB","Zjednoczone Królestwo"],
  fk:["Malwiny","Islas Malvinas"],
  fo:["Owcze","Faeroe Islands"],
  gq:["Gwinea Równikowa","Equatorial Guinea"],
  hk:["Hong Kong","Hongkong"],
  kr:["Korea Południowa","Korea Płd","South Korea","Republika Korei","Republic of Korea"],
  kp:["Korea Północna","Korea Płn","North Korea","KRLD","DPRK"],
  lk:["Cejlon","Ceylon"],
  mk:["Macedonia","Macedonia Północna","North Macedonia"],
  mm:["Birma","Burma","Mjanma","Myanmar"],
  mo:["Macau","Macao","Makao"],
  nl:["Holandia","Niderlandy","Netherlands","Holland"],
  nz:["NZ"],
  ph:["the Philippines"],
  pr:["Porto Rico","Puerto Rico","Portoryko"],
  ru:["Federacja Rosyjska","Russian Federation"],
  sd:["Sudan Północny","North Sudan"],
  sa:["Kingdom of Saudi Arabia"],
  ps:["Palestyna","Państwo Palestyna","Palestine"],
  ss:["Sudan Płd","South Sudan"],
  st:["Wyspy Świętego Tomasza i Książęca","São Tomé and Príncipe"],
  sz:["Eswatini","Suazi","Swaziland"],
  tl:["Timor Wschodni","Timor Wsch","East Timor","Timor Leste"],
  tr:["Turkey","Türkiye"],
  tw:["Tajwan","Taiwan"],
  tz:["Tanzania","Zjednoczona Republika Tanzanii"],
  us:["USA","US","U.S.A.","Stany Zjednoczone Ameryki","United States of America","Ameryka"],
  vc:["Saint Vincent i Grenadyny","St Vincent and the Grenadines"],
  va:["Watykan","Vatican City","Holy See"],
  xk:["Kosowo","Kosovo"],
  za:["RPA","Republika Południowej Afryki","South Africa"],
};
const normalizeCountry = value => normalizeAnswer(String(value ?? "").replace(/[-–—]/g," ").replace(/&/g," and "));

const territoryNames = {hk:"Hongkong",mo:"Makau",pr:"Portoryko"};
const countries = new Map([...countryFlagCodes,...territoryFlagCodes].map(code=>{
  const localized = polishNames.of(code.toUpperCase());
  const name = territoryNames[code] || localized;
  const english = englishNames.of(code.toUpperCase());
  const answers = [name,localized,english,...(aliases[code] || [])].map(normalizeCountry);
  return [code,{code,name,answers:new Set(answers)}];
}));
const normalizeLogo = value => normalizeCountry(value).replace(/ /g,"");
const logos = new Map(logoGuessEntries.map(([code,name,level,aliases,source])=>[
  code,{code,name,level,source,answers:new Set([name,...aliases].map(normalizeLogo))},
]));
const animals = new Map(animalPhotos.map(([code,name,level,aliases,photoId,attribution,license])=>[
  code,{code,name,level,photoId,attribution,license,answers:new Set([name,...aliases].map(normalizeCountry))},
]));
// Familiar animals can add variety to medium without leaving the easy pool.
const mediumAnimalCodes = new Set([
  "a003","a005","a006","a007","a009","a010","a011","a012","a014","a015","a018",
  "a020","a022","a026","a027","a028","a029","a036","a037","a082","a083","a084",
  "a085","a094","a098","a103","a105","a113","a132","a154","a156","a157","a213",
  "a214","a217","a218","a226","a227","a231","a232","a238","a239","a244","a249",
  "a362","a503","a509","a608",
]);
export const animalPool = level => animalPhotos
  .filter(([code,,difficulty]) => level === "all" || difficulty === level ||
    (level === "medium" && mediumAnimalCodes.has(code)) || (level === "hard" && hardAnimalCodes.has(code)))
  .map(([code]) => code);
const animalFamilies = [
  [["słoń","elephant"],"a008 a180 a181"],
  [["lis","fox"],"a017 a186 a187"],
  [["wiewiórka","squirrel"],"a019 a188"],
  [["pingwin","penguin"],"a030 a182 a184 a185 a368"],
  [["żółw","żółw morski","turtle","sea turtle"],"a034 a197 a198"],
  [["krokodyl","crocodile"],"a035 a193 a194"],
  [["ryś","lynx"],"a041 a190 a191 a369"],
  [["tapir"],"a052 a206"],
  [["tukan","toucan"],"a062 a200 a201"],
  [["kazuar","cassowary"],"a064 a202"],
  [["kameleon","chameleon"],"a070 a210 a211"],
  [["zebra"],"a004 a208 a209"],
  [["niedźwiedź","bear"],"a152 a153 a204"],
  [["krab","crab"],"a118 a221 a222"],
  [["legwan","iguana"],"a071 a212"],
];
const familyByCode = new Map(animalFamilies.flatMap(([names,codes])=>{
  const options=codes.split(" ");
  return options.map(code=>[code,{names:names.map(normalizeCountry),options}]);
}));
const hardAnimalCodes = new Set(["a008"]);

export function animalHintOptions(game,uid) {
  const options=familyByCode.get(currentCountry(game)?.code)?.options || [];
  return options.map(code=>animals.get(code)).sort((a,b)=>roundRoll(game,uid,a.code)-roundRoll(game,uid,b.code));
}

export function rememberPhotoRounds(game,previous=[]) {
  const played=game.flagCodes.slice(0,game.phase==="country-guess"?game.round-1:game.round).reverse();
  return [...new Set([...played,...(Array.isArray(previous)?previous:[])])].filter(code=>game.mode===logoGuessMode ? logos.has(code) : animals.has(code));
}

function indexAnswers(entries) {
  const owners = new Map();
  for (const entry of entries.values()) {
    for (const answer of entry.answers) {
      if (!owners.has(answer)) owners.set(answer,new Set());
      owners.get(answer).add(entry.code);
    }
  }
  return owners;
}
const countryAnswerOwners = indexAnswers(countries);
const animalAnswerOwners = indexAnswers(animals);
const logoAnswerOwners = indexAnswers(logos);

function oneTypo(guess,answer,minLength=5) {
  if (Math.min(guess.length,answer.length)<minLength || Math.abs(guess.length-answer.length)>1) return false;
  const first = [...guess].findIndex((char,index)=>char!==answer[index]);
  const index = first===-1 ? guess.length : first;
  if (guess.length===answer.length) {
    return guess.slice(index+1)===answer.slice(index+1) ||
      (guess[index]===answer[index+1] && guess[index+1]===answer[index] &&
        guess.slice(index+2)===answer.slice(index+2));
  }
  const [shorter,longer] = guess.length<answer.length ? [guess,answer] : [answer,guess];
  return shorter.slice(index)===longer.slice(index+1);
}

function matchesCountry(country,raw,answerOwners) {
  const guess = normalizeCountry(raw);
  if (answerOwners.has(guess)) return answerOwners.get(guess).size===1 && country.answers.has(guess);
  if (!/^[a-z ]{5,80}$/.test(guess)) return false;
  const words = guess.split(" ");
  const near = answer=>{
    const parts = answer.split(" ");
    const changes = words.filter((word,index)=>word!==parts[index]);
    if (parts.length!==words.length || changes.length!==1) return false;
    const index = words.findIndex((word,i)=>word!==parts[i]);
    return oneTypo(words[index],parts[index],country.level ? 3 : 5);
  };
  if (![...country.answers].some(near)) return false;
  for (const [answer,owners] of answerOwners) {
    if ((owners.size!==1 || !owners.has(country.code)) && near(answer)) return false;
  }
  return true;
}

// Common names that are precise enough for the medium photo pool.
const mediumAnimalAliases = new Map(Object.entries({
  "Fenek":["lis pustynny"],
  "Paź królowej":["paź","motyl paź","swallowtail"],
  "Płaszczka niebieskoplama":["płaszczka","stingray"],
  "Bawół afrykański":["bawół"],
  "Kudu wielkie":["kudu"],
  "Manul":["kot Pallasa"],
  "Kuoka":["kuoka krótkoogonowa","kangur quokka"],
  "Foka szara":["foka","seal"],
  "Uchatka kalifornijska":["uchatka","sea lion"],
  "Rekin młot wielki":["rekin młot","młot","hammerhead shark","hammerhead"],
  "Panda mała":["panda","panda ruda","panda mniejsza"],
  "Ryś euroazjatycki":["ryś zwyczajny","ryś europejski"],
  "Lemur katta":["katta"],
  "Maskonur":["maskonur zwyczajny","atlantic puffin"],
  "Kakadu":["papuga kakadu"],
  "Kobra indyjska":["okularnik","indian cobra","spectacled cobra"],
  "Manta":["płaszczka manta","manta ray"],
  "Humbak":["wieloryb","długopłetwiec oceaniczny"],
  "Płomykówka":["sowa","sowa płomykówka","płomykówka zwyczajna","owl"],
  "Ararauna":["papuga ara","macaw"],
  "Muflon kanadyjski":["owca kanadyjska","muflon"],
  "Ropucha paskówka":["ropucha","toad"],
  "Żółw błotny":["żółw","turtle","pond turtle"],
  "Rozgwiazda słoneczna":["rozgwiazda","sunstar","starfish","sea star"],
  "Ustnik cesarski":["ustnik","emperor angel"],
  "Czapla siwa":["grey heron","gray heron"],
  "Pliszka siwa":["pliszka biała"],
  "Jelonek rogacz":["rogacz","chrząszcz jelonek"],
  "Skakun arlekinowy":["pająk skakun","jumping spider"],
  "Nimfa":["papuga","papuga nimfa","kakadu nimfa"],
  "Agama brodata":["smok brodaty"],
}).map(([name, aliases]) => [name, aliases.map(normalizeCountry)]));

function mediumAnimalForms(animal) {
  const aliases = [...animal.answers, ...(mediumAnimalAliases.get(animal.name) || [])];
  const forms = new Set(aliases);
  for (const alias of aliases) {
    const words = alias.split(" ");
    if (words.length === 2) forms.add(words.reverse().join(" "));
  }
  return forms;
}
const mediumForms = new Map([...animals.values()].filter(animal => animal.level === "medium" || mediumAnimalCodes.has(animal.code))
  .map(animal => [animal.code, mediumAnimalForms(animal)]));
const mediumOwners = indexAnswers(new Map([...mediumForms].map(([code, answers]) => [code,{code,answers}])));

function mediumTypoDistance(guess, answer) {
  if (guess === answer) return 0;
  if (oneTypo(guess,answer,3)) return 1;
  if (Math.min(guess.length,answer.length) < 7 || Math.abs(guess.length-answer.length) > 2) return Infinity;
  const rows = [Array.from({length:answer.length+1},(_,index) => index)];
  for (let i=1;i<=guess.length;i++) {
    rows[i] = [i];
    for (let j=1;j<=answer.length;j++) {
      const row = rows[i];
      row[j] = Math.min(row[j-1]+1,rows[i-1][j]+1,rows[i-1][j-1]+Number(guess[i-1]!==answer[j-1]));
      if (i>1 && j>1 && guess[i-1]===answer[j-2] && guess[i-2]===answer[j-1]) {
        row[j] = Math.min(row[j],rows[i-2][j-2]+1);
      }
    }
  }
  return rows[guess.length][answer.length] <= 2 ? 2 : Infinity;
}

function matchesMediumAnimal(animal,raw) {
  const guess = normalizeCountry(raw);
  if (!/^[a-z ]{3,80}$/.test(guess)) return false;
  const forms = mediumForms.get(animal.code);
  if (forms.has(guess)) return true;
  if (animalAnswerOwners.has(guess) || mediumOwners.has(guess)) return false;
  const words = guess.split(" ");
  const distance = answer => {
    const parts = answer.split(" ");
    if (parts.length !== words.length) return Infinity;
    return parts.reduce((total,part,index) => total + mediumTypoDistance(words[index],part),0);
  };
  const best = Math.min(...[...forms].map(distance));
  if (best > 2) return false;
  for (const [answer,owners] of mediumOwners) {
    if ((owners.size > 1 || !owners.has(animal.code)) && distance(answer) <= best) return false;
  }
  for (const [answer,owners] of animalAnswerOwners) {
    if (!owners.has(animal.code) && distance(answer) < best) return false;
  }
  return true;
}

function matchesLogo(entry,raw) {
  const guess = normalizeLogo(raw);
  if (!guess || guess.length > 80) return false;
  if (logoAnswerOwners.has(guess)) return entry.answers.has(guess);
  const close = answer => oneTypo(guess,answer,5);
  return [...entry.answers].some(close) && ![...logoAnswerOwners].some(([answer,owners]) => !owners.has(entry.code) && close(answer));
}

export function countryGuessSettings(raw = {}) {
  const rounds = Number(raw.rounds);
  const flagSeconds = Number(raw.flagSeconds);
  const flagLevel = countryFlagLevels.some(([id])=>id===raw.flagLevel) ? raw.flagLevel : countryGuessDefaults.flagLevel;
  return {
    rounds:countryGuessRounds.includes(rounds) ? rounds : countryGuessDefaults.rounds,
    flagSeconds:countryGuessTimes.includes(flagSeconds) ? flagSeconds : countryGuessDefaults.flagSeconds,
    flagLevel,
    includeTerritories:allowsTerritoryFlags(flagLevel) && (raw.includeTerritories===true || raw.includeTerritories==="on"),
  };
}

export function createCountryGuessGame(players,raw,now = Date.now(),mode=countryGuessMode) {
  const {rounds,flagSeconds,flagLevel,includeTerritories} = countryGuessSettings(raw);
  const pool = mode===logoGuessMode
    ? [...logos.values()].filter(entry=>flagLevel==="all" || entry.level===flagLevel).map(entry=>entry.code)
    : mode===animalGuessMode ? animalPool(flagLevel) : [...countryFlagPool(flagLevel,includeTerritories)];
  const history = mode===logoGuessMode ? raw?.logoRecent : mode===animalGuessMode ? raw?.animalRecent : null;
  const recent = new Set(Array.isArray(history) ? history : []);
  const unseen = pool.filter(code=>!recent.has(code));
  // When the pool runs out, resume with the oldest pictures first.
  const oldest = [...recent].reverse().filter(code=>pool.includes(code));
  const flagCodes = Array.from({length:Math.min(rounds,pool.length)},()=>{
    if (!unseen.length) return oldest.shift();
    const index = Math.floor(Math.random()*unseen.length);
    const code = unseen[index];
    unseen[index] = unseen[unseen.length-1];
    unseen.pop();
    return code;
  });
  return {
    mode,round:1,phase:"country-guess",phaseEndsAt:now+flagSeconds*1000,
    flagSeconds,flagLevel,flagCodes,scores:Object.fromEntries(players.map(uid=>[uid,0])),
  };
}

export const currentCountry = game => (game.mode===logoGuessMode ? logos : game.mode===animalGuessMode ? animals : countries).get(game.flagCodes?.[game.round-1]);
export const countryGuessRanking = (game,players) => players.map(uid=>({uid,score:game.scores?.[uid] || 0})).sort((a,b)=>b.score-a.score);

const botPaces = {
  easy:[.68,.92,.35],
  normal:[.52,.83,.57],
  hard:[.38,.69,.76],
  expert:[.27,.55,.92],
};

function roundRoll(game,uid,purpose) {
  const key = `${game.siteGameId || game.flagCodes.join("")}:${game.phaseEndsAt}:${game.round}:${uid}:${purpose}`;
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0),16777619);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

export function countryGuessBotPlan(game,uid,difficulty) {
  const country = currentCountry(game);
  if (game.phase!=="country-guess" || !country || game.botPasses?.[uid]) return null;
  const [min,max,accuracy] = botPaces[difficulty] || botPaces.normal;
  const duration = game.flagSeconds * 1000;
  const elapsed = duration * (min + (max-min)*roundRoll(game,uid,"time"));
  const flagFactor = {easy:1,medium:.8,hard:.6}[country.level || flagLevel(country.code)];
  return {uid,dueAt:game.phaseEndsAt-duration+Math.round(elapsed),correct:roundRoll(game,uid,"knowledge")<accuracy*flagFactor};
}

export function applyCountryGuessAction(game,uid,kind,raw,players,now = Date.now()) {
  if (!isPhotoGuessMode(game.mode) || !players.includes(uid)) return "Ta partia jest niedostępna.";
  if (kind==="tick" && game.phase==="country-reveal" && now>=game.phaseEndsAt) {
    if (game.round>=game.flagCodes.length) {
      const ranking = countryGuessRanking(game,players);
      game.winners = ranking.filter(row=>row.score>0 && row.score===ranking[0]?.score).map(row=>row.uid);
      game.phase = "result";
      game.phaseEndsAt = 0;
      game.finished = true;
      game.finishedAt = now;
    } else {
      game.round++;
      game.phase = "country-guess";
      game.phaseEndsAt = now+game.flagSeconds*1000;
      delete game.roundWinner;
      delete game.botPasses;
      delete game.animalHints;
    }
    return;
  }
  if (game.phase!=="country-guess") return "Ta runda już się skończyła.";
  const country = currentCountry(game);
  let points = 1;
  if (!country) return "Obraz tej rundy jest niedostępny.";
  if (kind==="skip") {
    if (players.length!==1 || now>=game.phaseEndsAt) return "Tej rundy nie można już pominąć.";
  } else if (kind==="tick") {
    if (now<game.phaseEndsAt) return "Runda jeszcze trwa.";
  } else {
    if ((kind!=="guess" && kind!=="hint-choice") || now>=game.phaseEndsAt) return "Czas na odpowiedź minął.";
    const animal = game.mode===animalGuessMode;
    const hint = game.animalHints?.[uid];
    const family = animal && (country.level==="hard" || game.flagLevel==="hard") ? familyByCode.get(country.code) : null;
    if (hint==="missed") return "Wykorzystano już wybór w tej rundzie.";
    if (kind==="hint-choice") {
      if (!family?.options.includes(raw) || hint!=="offered") return "Podpowiedź nie jest dostępna.";
      if (raw!==country.code) {
        game.animalHints[uid]="missed";
        return;
      }
    } else if (family?.options.length>1 && family.names.includes(normalizeCountry(raw))) {
      if (hint) return "Wybierz gatunek z podpowiedzi.";
      game.animalHints={...game.animalHints,[uid]:"offered"};
      return;
    } else if (game.mode===logoGuessMode) {
      if (!matchesLogo(country,raw)) return "To inna marka. Spróbuj jeszcze raz!";
    } else if (!(animal && mediumForms.has(country.code) && (country.level === "medium" || game.flagLevel === "medium")
      ? matchesMediumAnimal(country,raw)
      : matchesCountry(country,raw,animal ? animalAnswerOwners : countryAnswerOwners))) {
      return animal ? "To inne zwierzę. Spróbuj jeszcze raz!" : "To inny kraj. Spróbuj jeszcze raz!";
    }
    if (hint==="offered") points=.5;
    game.roundWinner = uid;
    game.scores[uid] = (game.scores[uid] || 0)+points;
  }
  const result={winnerUid:game.roundWinner || ""};
  if (points===.5) result.points=points;
  game.roundResults = {...game.roundResults,[game.round]:result};
  game.phase = "country-reveal";
  game.phaseEndsAt = now+revealMs;
}
