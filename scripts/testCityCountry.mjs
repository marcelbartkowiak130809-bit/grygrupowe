import test from "node:test";
import assert from "node:assert/strict";
import { applyCityCountryAction, cityCountrySettings, citySubmitGraceMs, createCityCountryGame } from "../js/cityCountry.js";

const players = ["ala","bartek","celina"];
const config = {cityRounds:3,citySeconds:30,cityLetterPool:["A","B","C"],cityCategoryIds:["country","city","animal"]};
const run = (game, uid, action, value, at) => applyCityCountryAction(game,players,uid,action,value,at);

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
  const game = createCityCountryGame(players,config,100,()=>0.999);
  const start = game.phaseEndsAt;
  run(game,"ala","advance",null,start);
  run(game,"ala","submit",{country:"Austria",city:"Aix-les-Bains",animal:"Alpaka"},start+100);
  assert.equal(game.phaseEndsAt,start+7100);
  assert.ok(run(game,"ala","submit",{},start+200));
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
