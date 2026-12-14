import test from "node:test";
import assert from "node:assert/strict";
import { ClosestTruthEngine, closestTruthBotGuess, closestTruthCategories, createClosestTruthGame } from "../js/closestTruth.js";

const players = ["alice", "bot:1"];
for (const [label,settings,round,scores] of [
  ["round limit",{rounds:3,targetScore:80},3,{}],
  ["score limit",{rounds:20,targetScore:10},1,{alice:8}],
]) test(`final round is revealed before the summary at the ${label}`,()=>{
  const game={...createClosestTruthGame(players,settings),round,scores,question:{answer:1939,unit:"rok"}};
  assert.equal(ClosestTruthEngine.answer(game,"alice","1939",players,settings),null);
  assert.equal(ClosestTruthEngine.answer(game,"bot:1","1920",players,settings),null);
  assert.equal(game.phase,"roundResult");
  assert.equal(game.result.gameOver,true);
  assert.deepEqual(game.ranking.map(({value,distance,points})=>[value,distance,points]),[[1939,0,2],[1920,19,1]]);
  const snapshot=JSON.parse(JSON.stringify(game));
  assert.equal(ClosestTruthEngine.nextRound(snapshot,players,settings),null);
  assert.equal(snapshot.phase,"gameSummary");
  assert.deepEqual(snapshot.ranking,game.ranking);
  assert.deepEqual(snapshot.scores,game.scores);
  assert.equal(snapshot.round,round);
  assert.ok(ClosestTruthEngine.nextRound(snapshot,players,settings));
});

test("in-progress rooms with an older reveal state still advance",()=>{
  const settings={rounds:5,targetScore:20};
  const game=createClosestTruthGame(players,settings);
  const oldQuestion=game.question.id;
  game.phase="roundResult";
  game.scores={alice:2,"bot:1":1};
  assert.equal(ClosestTruthEngine.nextRound(game,players,settings),null);
  assert.equal(game.phase,"answering");
  assert.equal(game.round,2);
  assert.notEqual(game.question.id,oldQuestion);
  assert.deepEqual(game.scores,{alice:2,"bot:1":1});
});

test("bot guesses follow scale, units and difficulty",()=>{
  for (const [question,min,max] of [
    [{answer:1939,unit:"rok"},1850,2030],
    [{answer:753,unit:"p.n.e."},570,940],
    [{answer:1047,unit:"km"},200,1900],
    [{answer:3.14,unit:""},0,6],
    [{answer:-273.15,unit:"°C"},-493,-50],
    [{answer:99,unit:"%"},19,100],
  ]) {
    const easy=closestTruthBotGuess(question,"easy",()=>.9);
    const expert=closestTruthBotGuess(question,"expert",()=>.9);
    assert.ok(easy>=min&&easy<=max);
    assert.ok(Math.abs(expert-question.answer)<=Math.abs(easy-question.answer));
    assert.notEqual(easy,50);
    assert.notEqual(easy,67);
  }
  assert.equal(closestTruthBotGuess({}, "normal"),null);
});

test("question bank contains finite answers and names the game in the Minecraft health question",()=>{
  const questions=closestTruthCategories.flatMap(category=>category.questions);
  assert.ok(questions.length>=480);
  assert.ok(questions.every(({text,answer,unit})=>text.includes("?")&&Number.isFinite(answer)&&typeof unit==="string"));
  assert.match(questions.find(question=>question.text.includes("pełnych serc")).text,/Minecrafcie/);
});
