import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { missingDeskMode, renderMissingDesk } from "../js/missingDesk.js";

const players = ["ala","bartek"];
const settings = {deskSize:12,deskChanges:"mixed",rounds:3,turnTime:10};
const act = (game,uid,action,payload="") => BoardEngine.action(game,uid,action,payload,players,settings);
const expire = game => {
  game.phaseEndsAt = 1;
  assert.equal(act(game,"ala","timeout"),undefined);
};

test("both variations award points only at the reveal",()=>{
  const game=createBoardGame(missingDeskMode,players,settings);
  for (const [index, round] of game.rounds.entries()) {
    assert.equal(new Set(round.items).size,12);
    assert.equal(round.kind,index===1?"swap":"missing");
    assert.match(act(game,"ala","timeout"),/jeszcze trwa/);
    expire(game);
    assert.doesNotMatch(renderMissingDesk(game,{},"ala",""),/<small>/);
    expire(game);
    const correct=round.kind==="swap"?[...round.changed].reverse().join(","):String(round.items[round.changed[0]]);
    const wrong=round.kind==="swap"?[round.changed[0],round.items.findIndex((_,slot)=>!round.changed.includes(slot))].join(","):
      String(round.options.find(id=>String(id)!==correct));
    assert.equal(act(game,"ala","desk-answer",correct),undefined);
    assert.equal(game.scores.ala,index);
    assert.match(act(game,"ala","desk-answer",correct),/zamknięta/);
    assert.equal(act(game,"bartek","desk-answer",wrong),undefined);
    assert.equal(game.stage,"reveal");
    assert.equal(game.scores.ala,index+1);
    expire(game);
  }
  assert.deepEqual(game.winners,["ala"]);
  assert.deepEqual(game.scores,{ala:3,bartek:0});
  BoardEngine.restart(game,players,settings);
  assert.equal(game.stage,"look");
});

test("expiry completes a round without inventing an answer and lobby settings survive string values",()=>{
  const game=createBoardGame(missingDeskMode,players,settings);
  expire(game);
  expire(game);
  delete game.answers;
  expire(game);
  assert.equal(game.stage,"reveal");
  assert.deepEqual(game.scores,{ala:0,bartek:0});
  assert.deepEqual(sanitizeBoardSettings({deskSize:"6",rounds:"8",turnTime:"10",deskChanges:"swap"},missingDeskMode),
    {deskSize:6,rounds:8,turnTime:10,deskChanges:"swap"});
});
