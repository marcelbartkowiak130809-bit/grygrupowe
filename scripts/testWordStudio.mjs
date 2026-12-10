import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame } from "../js/boardGames.js";
import { studioPuzzles } from "../js/studioWords.js";
import { createStudio, planStudioBot, studioAction, studioDefaults, studioLettersIn, studioMode, studioPuzzle, studioWheel } from "../js/wordStudio.js";

const players=["aa","bb","cc"];
const create=(seed=1)=>createStudio(players,{...studioDefaults,studioRounds:3},1000,seed);
function action(game,command,payload,uid=game.currentUid,roster=players) {
  const now=game.phaseEndsAt-(command==="timeout"?0:1);
  assert.equal(studioAction(game,uid,command,payload,roster,now),undefined);
}

test("room initialization and rematch use independent rounds from the Polish puzzle bank",()=>{
  assert.equal(studioPuzzles.length,100);
  assert.equal(new Set(studioPuzzles.map(puzzle=>puzzle.answer)).size,100);
  const game=createBoardGame(studioMode,players,{studioRounds:"7",studioSeconds:"40"});
  assert.equal(game.totalRounds,7);
  assert.equal(game.seconds,40);
  assert.equal(new Set(game.order).size,7);
  BoardEngine.restart(game,players,{studioRounds:3,studioSeconds:15});
  assert.equal(game.totalRounds,3);
  assert.equal(game.moveCount,0);
});

test("wheel replay yields the same segment and its center matches the pointer",()=>{
  for(let seed=0;seed<64;seed++) {
    const game=create(seed), copy=structuredClone(game);
    action(game,"studio-spin");
    action(copy,"studio-spin");
    assert.deepEqual(copy.spin,game.spin);
    const width=360/studioWheel.length;
    assert.equal(Math.round((360-game.angle)/width)%studioWheel.length,game.spin.index);
    action(game,"timeout",null,"bb");
    assert.equal(game.stage,studioWheel[game.spin.index][2]?"consonant":"handoff");
  }
});

test("letters pay per appearance, vowels charge once, and solved phrases award the bank",()=>{
  const game=create();
  game.order[0]=studioPuzzles.findIndex(puzzle=>puzzle.answer==="Naleśniki z jagodami");
  game.spin={index:0};
  game.stage="consonant";
  assert.match(studioAction(game,"bb","studio-letter","N",players,1001),/kolej/);
  action(game,"studio-letter","N");
  assert.equal(game.bank.aa,320);
  action(game,"timeout");
  action(game,"studio-vowel","A");
  assert.equal(game.bank.aa,220);
  action(game,"timeout");
  assert.match(studioAction(game,"aa","studio-vowel","A",players,game.phaseEndsAt-1),/niewykorzystaną/);
  action(game,"studio-solve","nalesniki z jagodami!");
  assert.equal(game.roundWinner,"aa");
  assert.equal(game.scores.aa,520);
  action(game,"timeout");
  assert.equal(game.round,2);
  assert.equal(game.currentUid,"bb");
  assert.equal(game.bank.aa,0);
});

test("shield, departure and inactive rooms advance without waiting forever",()=>{
  const game=create();
  game.shield="aa";
  action(game,"studio-solve","błędne hasło");
  action(game,"timeout");
  assert.equal(game.currentUid,"aa");
  assert.equal(game.shield,undefined);
  action(game,"timeout",null,"bb",["bb","cc"]);
  assert.equal(game.currentUid,"bb");
  action(game,"timeout",null,"cc",["cc"]);
  assert.deepEqual(game.winners,["cc"]);
  assert.equal(game.phase,"result");
  const unattended=create();
  for(let step=0;step<40&&!unattended.finished;step++) action(unattended,"timeout");
  assert.equal(unattended.phase,"result");
});

test("100 bot tables finish including scarce-vowel rounds",()=>{
  for(let seed=0;seed<100;seed++) {
    const game=create(seed);
    for(let i=0;i<700&&!game.finished;i++) {
      assert.ok(studioLettersIn(game).length);
      assert.ok(studioPuzzle(game).category);
      const decision=["choose","consonant"].includes(game.stage)?planStudioBot(game,["easy","normal","expert"][game.turnIndex]):null;
      if(decision) action(game,decision.action,decision.payload);
      else action(game,"timeout");
    }
    assert.equal(game.phase,"result",`seed ${seed}`);
    assert.ok(game.winners.length>0);
  }
});
