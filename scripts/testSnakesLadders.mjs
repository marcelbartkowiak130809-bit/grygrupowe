import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { snakesAction, snakesBoards, snakesMode } from "../js/snakesLadders.js";

const players = ["ala","bartek"];
const settings = {snakesBoard:"garden",turnTime:30};
const finish = (game,winners) => { Object.assign(game,{finished:true,winners}); };
const roll = (game,amount,now=1000,uid=game.currentUid,action="snakes-roll") =>
  snakesAction(game,uid,action,settings,now,finish,()=>(amount-.5)/6);

test("the dice move through the landed tile, then follow ladders and snakes",()=>{
  const game=createBoardGame(snakesMode,players,settings);
  assert.match(roll(game,2,1000,"bartek"),/moment/);
  assert.equal(roll(game,2),undefined);
  assert.equal(game.positions.ala,11);
  assert.equal(game.lastMove.kind,"ladder");
  assert.equal(game.lastMove.stepped,3);
  assert.match(roll(game,4),/moment/);
  game.positions.bartek=9;
  assert.equal(roll(game,4,game.turnOpensAt),undefined);
  assert.equal(game.positions.bartek,5);
  assert.equal(game.lastMove.kind,"snake");
});

test("an exact finish is required and timeout rolls once for the current player",()=>{
  const game=createBoardGame(snakesMode,players,settings);
  game.positions.ala=35;
  assert.equal(roll(game,6),undefined);
  assert.equal(game.positions.ala,35);
  assert.equal(game.lastMove.kind,"overshoot");
  assert.match(roll(game,1,1000,"ala","timeout"),/moment/);
  assert.equal(roll(game,1,game.phaseEndsAt,"ala","timeout"),undefined);
  assert.equal(game.positions.bartek,2);
  assert.equal(roll(game,1,game.turnOpensAt),undefined);
  assert.deepEqual(game.winners,["ala"]);
  BoardEngine.restart(game,players,settings);
  assert.equal(game.positions.ala,1);
});

test("both boards have valid routes and start a four-player match",()=>{
  for (const [id,board] of Object.entries(snakesBoards)) {
    const roster=["a","b","c","d"];
    const game=createBoardGame(snakesMode,roster,{...settings,snakesBoard:id});
    assert.equal(game.board,id);
    assert.deepEqual(game.positions,{a:1,b:1,c:1,d:1});
    assert.ok(Object.entries(board.lifts).every(([from,to])=>Number(from)>1 && to>Number(from) && to<board.size**2));
    assert.ok(Object.entries(board.slides).every(([from,to])=>Number(from)>to && Number(from)<board.size**2 && to>=1));
  }
  assert.equal(sanitizeBoardSettings({snakesBoard:"constructor"},snakesMode).snakesBoard,"garden");
});
