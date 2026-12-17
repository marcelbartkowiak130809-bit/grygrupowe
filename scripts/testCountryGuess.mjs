import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { logoGuessEntries } from "../js/logoGuessData.js";
import { animalPhotos } from "../js/animalGuessData.js";
import { animalGuessMode, animalHintOptions, animalPool, applyCountryGuessAction, countryFlagCodes, countryFlagPool, countryGuessBotPlan, countryGuessSettings, createCountryGuessGame, currentCountry, logoGuessMode, rememberPhotoRounds, territoryFlagCodes } from "../js/countryGuess.js";

const players = ["a","b"];
const start = 10_000;

function gameWithFlags(flagCodes) {
  return {...createCountryGuessGame(players,{rounds:3,flagSeconds:10},start),flagCodes};
}

test("animal games draw available photos without repeats and score their names",()=>{
  assert.ok(animalPhotos.length>=70);
  assert.equal(new Set(animalPhotos.map(([code])=>code)).size,animalPhotos.length);
  for (const [code,name] of animalPhotos) {
    assert.ok(existsSync(new URL(`../assets/animal-guess/${code}.webp`,import.meta.url)),name);
    const game = {...gameWithFlags([code]),mode:animalGuessMode};
    assert.equal(currentCountry(game).name,name);
    assert.equal(applyCountryGuessAction(game,"a","guess",name,players,start),undefined,name);
  }
  for (const flagLevel of ["all","easy","medium","hard"]) {
    const game = createCountryGuessGame(players,{rounds:30,flagLevel},start,animalGuessMode);
    assert.equal(new Set(game.flagCodes).size,30);
    assert.ok(game.flagCodes.every(code => animalPool(flagLevel).includes(code)));
  }
});

test("medium animals accept common names, spelling slips and reversed names", () => {
  const cases = [
    ["Płomykówka", ["sowa", "plomykowak", "plomkowa"], ["sokoł"]],
    ["Humbak", ["wieloryb", "humbka"], ["orka"]],
    ["Czapla siwa", ["czapla", "czpala", "siwa czapla"], ["bocian"]],
    ["Ryś euroazjatycki", ["ryś", "rys europejski"], ["ryś kanadyjski"]],
    ["Kobra indyjska", ["kobra", "okularnik", "indyjska kobrra"], ["żmija"]],
  ];
  for (const [name, accepted, rejected] of cases) {
    const [code] = animalPhotos.find(([,label]) => label === name);
    const game = {...gameWithFlags([code]),mode:animalGuessMode,flagLevel:"medium"};
    for (const answer of accepted) {
      assert.equal(applyCountryGuessAction(structuredClone(game),"a","guess",answer,players,start),undefined,answer);
    }
    for (const answer of rejected) {
      assert.ok(applyCountryGuessAction(structuredClone(game),"a","guess",answer,players,start),answer);
    }
  }
});

test("familiar animals appear in medium and accept common names", () => {
  for (const [code, answer] of [["a012","kapibara wielka"], ["a500","platypus"], ["a213","foka"], ["a600","axolotl"], ["a601","alpaca"], ["a602","chinchilla"], ["a603","kawia domowa"]]) {
    assert.ok(animalPool("medium").includes(code), code);
    const game = {...gameWithFlags([code]),mode:animalGuessMode,flagLevel:"medium"};
    assert.equal(applyCountryGuessAction(game,"a","guess",answer,players,start),undefined,answer);
  }
  assert.ok(animalPool("easy").includes("a012"));
  assert.ok(animalPool("hard").includes("a213"));
});

test("a hard animal requires the specific kind and accepts small typos",()=>{
  const elephant = animalPhotos.find(([,name])=>name==="Słoń azjatycki");
  assert.ok(elephant, "the hard pool includes Asian elephant");
  assert.equal(elephant[2],"hard");
  const game = {...gameWithFlags([elephant[0]]),mode:animalGuessMode};
  for (const guess of ["słoń afrykański","słoń leśny"]) {
    assert.ok(applyCountryGuessAction(game,"a","guess",guess,players,start),guess);
  }
  for (const guess of ["słoń azjatycki","slon azjatcyki","słonń azjatycki","Asian elephant"]) {
    assert.equal(applyCountryGuessAction({...game},"a","guess",guess,players,start),undefined,guess);
  }
});

test("a generic elephant guess opens a single choice for half a point",()=>{
  const game={...gameWithFlags(["a008","a180"]),mode:animalGuessMode,flagLevel:"hard"};
  assert.ok(applyCountryGuessAction(game,"a","hint-choice","a008",players,start));
  assert.equal(applyCountryGuessAction(game,"a","guess","słoń",players,start),undefined);
  assert.equal(game.phase,"country-guess");
  assert.equal(game.scores.a,0);
  assert.deepEqual(animalHintOptions(game,"a").map(item=>item.code).sort(),["a008","a180","a181"]);
  assert.equal(applyCountryGuessAction(game,"a","hint-choice","a180",players,start),undefined);
  assert.ok(applyCountryGuessAction(game,"a","hint-choice","a008",players,start));
  assert.equal(applyCountryGuessAction(game,"b","guess","elephant",players,start),undefined);
  assert.equal(applyCountryGuessAction(game,"b","hint-choice","a008",players,start),undefined);
  assert.equal(game.scores.b,.5);
  assert.deepEqual(game.roundResults[1],{winnerUid:"b",points:.5});
  applyCountryGuessAction(game,"b","tick",null,players,game.phaseEndsAt);
  assert.equal(game.animalHints,undefined);
});

test("medium animal replays prioritize unseen pictures before the oldest ones",()=>{
  let history=[];
  const drawn=new Set();
  for(let i=0;i<2;i++) {
    const game=createCountryGuessGame(players,{rounds:30,flagLevel:"medium",animalRecent:history},start,animalGuessMode);
    for (const code of game.flagCodes) {
      assert.ok(!drawn.has(code));
      drawn.add(code);
    }
    history=rememberPhotoRounds({...game,round:30,phase:"result"},history);
  }
  assert.equal(history.length,60);
  const game=createCountryGuessGame(players,{rounds:30,flagLevel:"medium",animalRecent:history},start,animalGuessMode);
  assert.equal(new Set(game.flagCodes).size,30);
  const recycled = Math.max(0,90-animalPool("medium").length);
  assert.deepEqual(game.flagCodes.slice(30-recycled),history.slice(60-recycled).reverse());
});

test("round history keeps the scoring player and rounds without a point",()=>{
  const game = gameWithFlags(["pl","fr"]);
  assert.ok(applyCountryGuessAction(game,"a","guess","Niemcy",players,start));
  assert.equal(game.roundResults,undefined);
  applyCountryGuessAction(game,"b","guess","Polska",players,start);
  applyCountryGuessAction(game,"a","tick",null,players,game.phaseEndsAt);
  applyCountryGuessAction(game,"a","tick",null,players,game.phaseEndsAt);
  applyCountryGuessAction(game,"a","tick",null,players,game.phaseEndsAt);
  assert.equal(game.phase,"result");
  assert.deepEqual(game.roundResults,{1:{winnerUid:"b"},2:{winnerUid:""}});
});

test("draws distinct countries with real SVG flag assets",()=>{
  assert.equal(countryFlagCodes.length,199);
  assert.equal(new Set(countryFlagCodes).size,countryFlagCodes.length);
  for (const code of countryFlagCodes) {
    assert.match(code,/^[a-z]{2}$/);
    assert.ok(existsSync(new URL(`../assets/country-flags/${code}.svg`,import.meta.url)),code);
    assert.ok(currentCountry(gameWithFlags([code])).name);
  }
  for (let run=0;run<20;run++) {
    const {flagCodes} = createCountryGuessGame(players,{rounds:30},start);
    assert.equal(new Set(flagCodes).size,30);
  }
});

test("flag levels partition the full pool and saved settings default to all flags",()=>{
  assert.equal(countryGuessSettings({rounds:30}).flagLevel,"all");
  assert.equal(countryGuessSettings({flagLevel:"invalid"}).flagLevel,"all");
  const grouped=["easy","medium","hard"].flatMap(countryFlagPool);
  assert.deepEqual(grouped.sort(),[...countryFlagCodes].sort());
  for (const flagLevel of ["easy","medium","hard"]) {
    const game=createCountryGuessGame(players,{rounds:30,flagLevel},start);
    assert.equal(new Set(game.flagCodes).size,30);
    assert.ok(game.flagCodes.every(code=>countryFlagPool(flagLevel).includes(code)));
  }
});

test("territory flags are optional and only enter the all and hard pools",()=>{
  assert.equal(countryGuessSettings({}).includeTerritories,false);
  for (const level of ["easy","medium","hard","all"]) {
    const enabled = level==="hard" || level==="all";
    assert.equal(countryGuessSettings({flagLevel:level,includeTerritories:"on"}).includeTerritories,enabled);
    assert.deepEqual(countryFlagPool(level,true),[...countryFlagPool(level),...(enabled ? territoryFlagCodes : [])]);
  }
  for (const code of territoryFlagCodes) {
    assert.ok(!countryFlagCodes.includes(code));
    assert.ok(existsSync(new URL(`../assets/country-flags/${code}.svg`,import.meta.url)),code);
    const game = gameWithFlags([code]);
    assert.equal(applyCountryGuessAction(game,"a","guess",currentCountry(game).name,players,start),undefined,code);
  }
  assert.equal(new Set(territoryFlagCodes).size,territoryFlagCodes.length);
  for (const [code,answer] of [["gl","Greenland"],["hk","Hong Kong"],["pr","Puerto Rico"]]) {
    assert.equal(applyCountryGuessAction(gameWithFlags([code]),"a","guess",answer,players,start),undefined);
  }
});

test("easy bots wait longer and presence updates keep their plan stable",()=>{
  const game=gameWithFlags(["pl"]);
  const easy=countryGuessBotPlan(game,"bot:one","easy");
  const expert=countryGuessBotPlan(game,"bot:one","expert");
  assert.ok(easy.dueAt>=start+6800 && easy.dueAt<=start+9200);
  assert.ok(expert.dueAt>=start+2700 && expert.dueAt<=start+5500);
  assert.deepEqual(countryGuessBotPlan({...game,scores:{a:1}},"bot:one","easy"),easy);
  assert.equal(countryGuessBotPlan({...game,botPasses:{"bot:one":true}},"bot:one","easy"),null);
});

test("solo skips a flag without scoring and recognizes names from the expanded pool",()=>{
  const game=gameWithFlags(["ae","tw"]);
  assert.ok(applyCountryGuessAction(game,"a","skip",null,players,start));
  assert.equal(applyCountryGuessAction(game,"a","skip",null,["a"],start),undefined);
  assert.equal(game.scores.a,0);
  assert.equal(applyCountryGuessAction(game,"a","tick",null,["a"],game.phaseEndsAt),undefined);
  assert.equal(applyCountryGuessAction(game,"a","guess","Tajwan",["a"],game.phaseEndsAt-1),undefined);
  assert.equal(game.scores.a,1);
});

test("wrong answers leave the race open and a second correct answer earns nothing",()=>{
  const game = gameWithFlags(["gb"]);
  assert.ok(applyCountryGuessAction(game,"a","guess","Irlandia",players,start));
  assert.equal(game.phase,"country-guess");
  assert.equal(applyCountryGuessAction(game,"b","guess","UK",players,start+500),undefined);
  assert.ok(applyCountryGuessAction(game,"a","guess","Wielka Brytania",players,start+500));
  assert.deepEqual(game.scores,{a:0,b:1});
  assert.equal(game.roundWinner,"b");
});

test("accepted names and clear single typos score, while other or ambiguous countries do not",()=>{
  for (const [code,answer] of [
    ["nl","Holland"],["us","U.S.A."],["gb","Britain"],["cd","DRC"],["de","Germany"],
    ["pl","Poslka"],["br","Brazyliia"],["ro","Rumuna"],["kr","Korea Poludniwowa"],["nz","New Zealnad"],
  ]) {
    assert.equal(applyCountryGuessAction(gameWithFlags([code]),"a","guess",answer,players,start),undefined,answer);
  }
  for (const [code,answer] of [
    ["ir","Iraq"],["sd","South Sudan"],["kp","Korea"],["kr","Korea Północna"],["cd","Congo"],
    ["ne","Nigera"],["ng","Nigera"],["se","Szwajcaria"],["us","USX"],["pl","Psolak"],
  ]) {
    assert.ok(applyCountryGuessAction(gameWithFlags([code]),"a","guess",answer,players,start),answer);
  }
});

test("expiry reveals the answer, advances after the reveal and counts only winning guesses",()=>{
  const game = gameWithFlags(["np","kr"]);
  assert.ok(applyCountryGuessAction(game,"a","guess","Nepal",players,20_000));
  assert.equal(applyCountryGuessAction(game,"a","tick",null,players,20_000),undefined);
  assert.equal(game.phase,"country-reveal");
  assert.equal(game.roundWinner,undefined);
  assert.ok(applyCountryGuessAction(game,"b","tick",null,players,23_499));
  assert.equal(applyCountryGuessAction(game,"b","tick",null,players,23_500),undefined);
  assert.equal(game.round,2);
  assert.equal(applyCountryGuessAction(game,"a","guess","korea poludniowa",players,24_000),undefined);
  assert.equal(applyCountryGuessAction(game,"b","tick",null,players,27_500),undefined);
  assert.equal(game.finished,true);
  assert.deepEqual(game.winners,["a"]);
});


test("logo rounds have local artwork, difficulty pools and flexible brand answers", () => {
  assert.ok(logoGuessEntries.length >= 200);
  assert.equal(new Set(logoGuessEntries.map(([code]) => code)).size, logoGuessEntries.length);
  for (const [code,name] of logoGuessEntries) {
    assert.ok(existsSync(new URL(`../assets/logo-guess/${code}.webp`,import.meta.url)),name);
    const game = {...gameWithFlags([code]),mode:logoGuessMode};
    assert.equal(applyCountryGuessAction(game,"a","guess",name,players,start),undefined,name);
  }
  for (const level of ["easy","medium","hard"]) {
    const game = createCountryGuessGame(players,{rounds:30,flagLevel:level},start,logoGuessMode);
    assert.equal(new Set(game.flagCodes).size,30);
    assert.equal(currentCountry(game).level,level);
    const recent = rememberPhotoRounds({...game,round:30,phase:"result"});
    const replay = createCountryGuessGame(players,{rounds:3,flagLevel:level,logoRecent:recent},start,logoGuessMode);
    assert.ok(replay.flagCodes.every(code=>!recent.includes(code)));
  }
  const [code] = logoGuessEntries.find(([,name])=>name==="Google Chrome");
  const game = {...gameWithFlags([code]),mode:logoGuessMode};
  assert.match(applyCountryGuessAction(game,"a","guess","Google",players,start),/inna marka/);
  assert.equal(applyCountryGuessAction(game,"a","guess","Chorme",players,start),undefined);
});
