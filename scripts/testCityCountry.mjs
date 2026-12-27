import test from "node:test";
import assert from "node:assert/strict";
import { activeCityCategories, applyCityCountryAction, cityAnswerMatches, cityCategories, cityClock, cityCountrySettings, cityLetters, citySubmitGraceMs, createCityCountryGame } from "../js/cityCountry.js";
import { cityBotMove, cityBotWriting } from "../js/cityCountryBot.js";
import { cityBotWords } from "../content/cityCountryBotWords.js";
import { cityCountryExplanations } from "../content/cityCountryExplanations.js";
import { cityAnswerHint } from "../js/cityCountryHints.js";

const players = ["ala","bartek","celina"];
const config = {cityRounds:3,citySeconds:30,cityLetterPool:["A","B","C"],cityCategoryIds:["country","city","animal"]};
const run = (game, uid, action, value, at) => applyCityCountryAction(game,players,uid,action,value,at);

test("higher difficulties recall more valid answers and type faster across a fixed sample", () => {
  const levels=["easy","normal","hard","expert"];
  const totals=levels.map(level=>{
    let valid=0, wrong=0, typing=0, count=0;
    for (let index=0;index<440;index++) {
      const letter=cityLetters[index%cityLetters.length];
      const game={...createCityCountryGame(players,config,100),letters:[letter],siteGameId:`test-${index}`};
      for (const step of cityBotWriting(game,"bot:1",level).steps) {
        if (step.doneAt>game.phaseStartedAt+30000) continue;
        if (cityAnswerMatches(step.answer,letter)) valid++;
        else wrong++;
        typing+=(step.doneAt-step.startTyping)/step.answer.length;
        count++;
      }
    }
    return {valid,wrongRate:wrong/count,typing:typing/count};
  });
  for (let i=1;i<totals.length;i++) {
    assert.ok(totals[i].valid>totals[i-1].valid);
    assert.ok(totals[i].wrongRate<totals[i-1].wrongRate);
    assert.ok(totals[i].typing<totals[i-1].typing);
  }
  assert.ok(totals.at(-1).wrongRate>0);
  assert.deepEqual(Object.keys(cityBotWords).sort(),cityCategories.map(([id])=>id).filter(id=>!["exactWord","budget"].includes(id)).sort());
});

test("a STOP submits only work completed before the shortened deadline", () => {
  const uid="bot:1", roster=["ala",uid];
  const game={...createCityCountryGame(roster,config,100,()=>0.999),siteGameId:"STOP"};
  applyCityCountryAction(game,roster,"ala","advance",null,game.phaseEndsAt);
  const room={game,players:roster,playerProfiles:{[uid]:{botDifficulty:"hard"}}};
  const original=cityBotWriting(game,uid,"hard");
  assert.ok(original.steps.length>0);
  game.phaseEndsAt=original.steps[0].doneAt-1;
  assert.deepEqual(cityBotWriting(game,uid,"hard"),original);
  const move=cityBotMove(room,uid,game.phaseEndsAt+500);
  assert.equal(move.dueAt,game.phaseEndsAt);
  assert.deepEqual(move.payload,{});
});

test("bots can acknowledge review but cannot outvote the only human",()=>{
  const actors=["ala","bot:1","bot:2"];
  const game=createCityCountryGame(actors,config,100,()=>0.999);
  const writeAt=game.phaseEndsAt;
  applyCityCountryAction(game,actors,"ala","advance",null,writeAt);
  for (const uid of actors) applyCityCountryAction(game,actors,uid,"submit",{city:"Ananas"},writeAt);
  const reviewAt=game.phaseStartedAt;
  applyCityCountryAction(game,actors,"ala","review",{"bot:1":{city:true},"bot:2":{city:true}},reviewAt);
  for (const uid of actors.slice(1)) applyCityCountryAction(game,actors,uid,"review",{ala:{city:true}},reviewAt);
  assert.deepEqual(game.scores,{ala:10,"bot:1":0,"bot:2":0});
});

test("new optional categories work without changing existing room choices", () => {
  const categories = ["sport","profession","game","movie","song","instrument"];
  assert.deepEqual(cityCountrySettings(config).cityCategoryIds,config.cityCategoryIds);
  const game = createCityCountryGame(players,{...config,cityCategoryIds:categories},100,()=>0.999);
  run(game,"ala","advance",null,game.phaseEndsAt);
  run(game,"ala","submit",{sport:"Akrobatyka",game:"Among Us",city:"Amsterdam"},game.phaseStartedAt);
  assert.equal(game.answers.ala.city,undefined);
  assert.equal(game.answers.ala.game,"Among Us");
  run(game,"celina","advance",null,game.phaseEndsAt+citySubmitGraceMs);
  run(game,"celina","advance",null,game.phaseEndsAt);
  assert.equal(game.scores.ala,20);
});

test("host settings produce a shared draw without repeating letters", () => {
  const game = createCityCountryGame(players,config,100,()=>0.999);
  assert.deepEqual(game.letters,["A","B","C"]);
  assert.deepEqual(game.cityCategoryIds,config.cityCategoryIds);
  assert.equal(cityCountrySettings({cityRounds:10,cityLetterPool:["A"]}).cityLetterPool.length>10,true);
  assert.ok(run(game,"ala","advance",null,100));
  run(game,"ala","advance",null,game.phaseEndsAt);
  assert.equal(game.phase,"city-write");
});

test("STOP shortens time, late writes close, and verification resolves duplicates", () => {
  const game = createCityCountryGame(players,{...config,citySeconds:90},100,()=>0.999);
  delete game.cityStopMode;
  game.cityStop = true;
  const start = game.phaseEndsAt;
  run(game,"ala","advance",null,start);
  const stopAt = start+52000;
  assert.equal(cityClock(game,stopAt).shown,38000);
  run(game,"ala","stop",{country:"Austria",city:"Aix-les-Bains",animal:"Alpaka"},stopAt);
  assert.equal(game.phaseEndsAt,stopAt+19000);
  assert.deepEqual(cityClock(game,stopAt),{remaining:19000,shown:38000,accelerated:true,pressure:0});
  assert.equal(cityClock(game,stopAt+1000).shown,36000);
  assert.equal(cityClock(game,game.phaseEndsAt).pressure,1);
  assert.equal(cityClock({...game,cityStopStartedAt:undefined},stopAt).shown,19000);
  assert.ok(run(game,"ala","submit",{},stopAt+100));
  run(game,"bartek","submit",{country:" Australia ",city:"Aix les Bains",animal:"Lis"},game.phaseEndsAt);
  assert.ok(run(game,"celina","submit",{},game.phaseEndsAt+citySubmitGraceMs));
  run(game,"celina","advance",null,game.phaseEndsAt+citySubmitGraceMs);
  const reviewAt = game.phaseStartedAt;
  assert.equal(game.phase,"city-review");
  run(game,"ala","review",{bartek:{country:true}},reviewAt);
  run(game,"bartek","review",{},reviewAt);
  run(game,"celina","review",{bartek:{country:true}},reviewAt);
  assert.deepEqual(game.points.ala,{country:10,city:5,animal:10});
  assert.deepEqual(game.points.bartek,{country:0,city:5,animal:0});
  assert.deepEqual(game.scores,{ala:25,bartek:5,celina:0});
  assert.ok(run(game,"celina","review",{},reviewAt));
});

test("STOP settings apply once, preserve drafts at the deadline, and migrate old settings", () => {
  const answers={country:"Austria",city:"Ateny",animal:"Alpaka"};
  assert.equal(cityCountrySettings().cityStopMode,0);
  assert.equal(cityCountrySettings({cityStop:false}).cityStopMode,0);
  assert.equal(cityCountrySettings({cityStop:true}).cityStopMode,1);
  assert.equal(cityCountrySettings({cityStop:true,cityStopMode:0}).cityStopMode,0);
  for (const [mode,expected] of [[0,14000],[1,7000],[2,10000],[3,0]]) {
    const game=createCityCountryGame(players,{...config,citySeconds:45,cityStopMode:mode},100,()=>0.999);
    run(game,"ala","advance",null,game.phaseEndsAt);
    const stopAt=game.phaseEndsAt-14000;
    assert.ok(run(game,"bartek","stop",{city:"Ateny"},game.phaseStartedAt+29999));
    assert.equal(game.answers.bartek,undefined);
    assert.equal(run(game,"ala","stop",answers,stopAt)===undefined,mode!==0);
    assert.equal(game.phaseEndsAt,stopAt+expected);
    assert.equal(Boolean(game.stoppedBy),mode!==0);
    if (mode===0) run(game,"ala","submit",answers,stopAt);
    run(game,"bartek","advance",null,game.phaseEndsAt+100);
    assert.equal(game.phase,"city-write");
    run(game,"bartek","submit",{city:"Ateny"},game.phaseEndsAt+100);
    assert.equal(game.answers.bartek.city,"Ateny");
    run(game,"celina","submit",{},game.phaseEndsAt+101);
    assert.equal(game.phase,"city-review");
  }
  const game=createCityCountryGame(players,{...config,citySeconds:45,cityStopMode:2},100,()=>0.999);
  run(game,"ala","advance",null,game.phaseEndsAt);
  const deadline=game.phaseEndsAt;
  run(game,"bartek","submit",answers,deadline-1800);
  assert.equal(game.stoppedBy,"");
  run(game,"ala","stop",answers,deadline-1000);
  assert.equal(game.phaseEndsAt,deadline);
});

test("the clock-only variant runs until submitted or expired and ends after the last round", () => {
  const game = createCityCountryGame(players,{...config,cityStop:false},100,()=>0.999);
  for(let round=1;round<=3;round++) {
    assert.equal(game.round,round);
    run(game,"ala","advance",null,game.phaseEndsAt);
    const deadline=game.phaseEndsAt;
    const letter=game.letters[round-1];
    run(game,"ala","submit",{country:letter+"x",city:letter+"y",animal:letter+"z"},deadline-20000);
    assert.equal(game.phaseEndsAt,deadline);
    run(game,"ala","advance",null,deadline+citySubmitGraceMs);
    run(game,"ala","advance",null,game.phaseEndsAt);
    assert.equal(game.phase,"city-summary");
    run(game,"ala","advance",null,game.phaseEndsAt);
  }
  assert.equal(game.phase,"result");
  assert.deepEqual(game.winners,["ala"]);
  assert.equal(game.scores.ala,90);
});

test("large rounds leave more time to review and read category results", () => {
  const roster = Array.from({length:8},(_,index)=>`player${index}`);
  const ids = cityCategories.map(([id])=>id);
  const game = createCityCountryGame(roster,{...config,cityStop:false,cityCategoryIds:ids},100,()=>0.999);
  const start=game.phaseEndsAt;
  const answers=Object.fromEntries(ids.map(id=>[id,id==="longWord"?"Architektura":id==="exactWord"?"Anioł":"A"+id]));
  applyCityCountryAction(game,roster,roster[0],"advance",null,start);
  for (const uid of roster) applyCityCountryAction(game,roster,uid,"submit",answers,start+100);
  assert.equal(game.phase,"city-review");
  assert.equal(game.phaseEndsAt-game.phaseStartedAt,20000+(roster.length*ids.length-12)*550);
  for (const uid of roster) applyCityCountryAction(game,roster,uid,"review",{},start+200);
  assert.equal(game.phase,"city-summary");
  assert.equal(game.phaseEndsAt-game.phaseStartedAt,ids.length*1200);
  assert.equal(game.scores[roster[0]],ids.length*5);
});

test("the optional categories have bot answers for every letter and long words must have ten letters", () => {
  for (const id of ["body","landmark","character","artist","drink","transport","longWord"]) {
    assert.ok(cityCategories.some(([category])=>category===id));
    for (const letter of cityLetters) {
      assert.ok(cityBotWords[id].split("|").some(word=>cityAnswerMatches(word,letter,id)), `${id} ${letter}`);
    }
  }
  assert.equal(cityAnswerMatches("  Błyskawica ", "B", "longWord"),true);
  assert.equal(cityAnswerMatches("Kolano", "K", "longWord"),false);
  assert.equal(cityAnswerMatches("Kawa z mlekiem", "K", "longWord"),false);
  assert.equal(cityAnswerMatches("Kolano", "K", "body"),true);
});
test("answer hints cover the catalog categories and do not reject unknown words", () => {
  for (const [id] of cityCategories) {
    if (["budget","exactWord"].includes(id)) continue;
    const records=cityCountryExplanations[id].trim().split("\n");
    assert.ok(records.length>=18,id);
    for (const row of records) {
      const [description,...answers]=row.split("|");
      assert.ok(description.endsWith(".") && description.length<=145 && answers.length>0, row);
      for (const answer of answers) assert.ok(answer.trim(),row);
    }
  }
  assert.deepEqual(cityAnswerHint("  FENEK ", "F", "animal"), {status:"known",description:"Mały lis pustynny o dużych uszach."});
  assert.equal(cityAnswerHint("Iga Swiatek", "I", "person").status,"known");
  assert.equal(cityAnswerHint("Iga", "I", "name").status,"known");
  assert.equal(cityAnswerHint("Granat", "G", "thing").status,"unknown");
  assert.equal(cityAnswerHint("Fenek", "Z", "animal").status,"invalid");
  assert.equal(cityAnswerHint("Kawa z mlekiem", "K", "longWord").status,"invalid");
  assert.equal(cityAnswerHint("Wół", "W", "animal").status,"known");
  assert.equal(cityAnswerHint("Waleń", "W", "animal").status,"known");
  assert.equal(cityAnswerHint("Ogórek", "O", "food").status,"known");
  assert.match(cityAnswerHint("Europa", "E", "country").description,/kontynent/);
  assert.equal(cityAnswerHint("Europa", "E", "country").status,"unknown");
  assert.equal(cityAnswerHint("", "K", "animal"),null);
  assert.equal(cityCountrySettings({}).cityHints,true);
  assert.equal(createCityCountryGame(["a","b"],{cityHints:false},100).cityHints,false);
});

test("custom categories and parameters survive a game round and can be scored", () => {
  const settings = {cityRounds:3,cityCategoryIds:["country","exactWord","budget","custom-abcdef"],
    cityBudget:75,cityWordLength:3,cityCustomCategories:[
      {id:"custom-abcdef",name:"   Na   biwak  "},{id:"custom-ghijkl",name:"na biwak"},{id:"__proto__",name:"Różne"},
    ]};
  const game=createCityCountryGame(players,settings,100,()=>0.999);
  assert.deepEqual(game.cityCustomCategories,[{id:"custom-abcdef",name:"Na biwak"}]);
  assert.deepEqual(activeCityCategories(game).map(([,name])=>name),["Państwo","Co kupisz za 75 zł?","Słowo na 3 litery","Na biwak"]);
  const start=game.phaseEndsAt;
  run(game,"ala","advance",null,start);
  run(game,"ala","submit",{exactWord:"Ara",budget:"Album","custom-abcdef":"Apteczka"},start+1);
  run(game,"bartek","submit",{exactWord:"Album"},start+2);
  run(game,"celina","submit",{},start+2);
  assert.doesNotThrow(()=>cityBotWriting(game,"bot", "expert"));
  run(game,"ala","review",{},start+3);
  run(game,"bartek","review",{},start+4);
  run(game,"celina","review",{},start+5);
  assert.equal(game.points.ala["custom-abcdef"],10);
  assert.equal(game.points.ala.exactWord,10);
  assert.equal(game.points.bartek.exactWord,0);
});

test("STOP accepts partial answers after the wait, while one letter still gives no points", () => {
  const game=createCityCountryGame(players,{...config,citySeconds:45,cityStopMode:3,cityHints:false},100,()=>0.999);
  const start=game.phaseEndsAt;
  run(game,"ala","advance",null,start);
  const answers={country:" A! ",city:"A",animal:"Ara"};
  assert.ok(run(game,"ala","stop",answers,start+1));
  assert.equal(game.stoppedBy,"");
  assert.equal(game.answers.ala,undefined);
  run(game,"ala","stop",answers,start+30000);
  assert.equal(game.stoppedBy,"ala");
  run(game,"bartek","submit",{},start+30001);
  run(game,"celina","submit",{},start+30002);
  for (const uid of players) run(game,uid,"review",{},start+30003);
  assert.deepEqual(game.points.ala,{country:0,city:0,animal:10});
  assert.deepEqual(game.rejected.ala,{country:true,city:true});
  assert.equal(cityAnswerHint("O", "O", "food").status,"invalid");
  assert.equal(cityAnswerMatches("o\u0301", "Ó", "food"),false);
  assert.equal(cityAnswerMatches("As", "A", "thing"),true);
  assert.equal(cityAnswerMatches("A4", "A", "car"),true);
});

test("ten categories unlock STOP at 100 seconds and preserve already submitted answers", () => {
  const ids=cityCategories.slice(0,10).map(([id])=>id);
  const game=createCityCountryGame(players,{...config,cityCategoryIds:ids,citySeconds:120,cityStopMode:1},100,()=>0.999);
  const start=game.phaseEndsAt;
  run(game,"ala","advance",null,start);
  run(game,"ala","submit",{country:"Austria"},start+1000);
  assert.ok(run(game,"ala","stop",{},start+99999));
  assert.equal(game.phaseEndsAt,start+120000);
  assert.equal(run(game,"ala","stop",{},start+100000),undefined);
  assert.equal(game.phaseEndsAt,start+110000);
  assert.equal(game.answers.ala.country,"Austria");
  assert.ok(run(game,"bartek","stop",{},start+100001));
  assert.equal(game.answers.bartek,undefined);
});
