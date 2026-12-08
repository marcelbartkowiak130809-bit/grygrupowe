import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { dotsMode, dotsSizes } from "../js/dots.js";

const players = ["alice", "bob"];
const settings = { boardSize:9, turnTime:30 };
const fresh = () => createBoardGame(dotsMode,players,settings);
const place = (game, position) => BoardEngine.action(game,game.currentUid,"dots-place",String(position),players,settings);
const pass = game => BoardEngine.action(game,game.currentUid,"dots-pass","",players,settings);

test("a diagonal loop captures exactly one enemy, keeps turns alternating and protects captured territory", () => {
  const game = fresh();
  delete game.stones;
  delete game.territory;
  for (const point of [31,40,39,1,41,3,49]) assert.equal(place(game,point),undefined);
  assert.deepEqual(game.territory,{40:"alice"});
  assert.deepEqual(game.scores,{alice:1,bob:0});
  assert.equal(game.currentUid,"bob");
  assert.match(place(game,40),/niedostępne/);
  assert.equal(game.moveCount,7);
  assert.equal(pass(game),undefined);
  assert.equal(pass(game),undefined);
  assert.deepEqual(game.winners,["alice"]);
  assert.equal(game.scores.alice,1);
  BoardEngine.restart(game,players,settings);
  assert.equal(game.moveCount,0);
  assert.deepEqual(game.territory,{});
});

test("a loop can capture multiple dots and freezes its empty interior", () => {
  const game = fresh();
  const border = [10,11,12,13,22,31,40,39,38,37,28,19];
  const defenders = [20,30,0,2,4,6,8,14,16,24,26];
  for (const [index,point] of border.entries()) {
    assert.equal(place(game,point),undefined);
    if(index < defenders.length) assert.equal(place(game,defenders[index]),undefined);
  }
  assert.deepEqual(game.territory,{20:"alice",21:"alice",29:"alice",30:"alice"});
  assert.equal(game.scores.alice,2);
  assert.match(place(game,21),/niedostępne/);
});

test("the paper edge and empty enclosures score nothing, while expiry counts as a pass", () => {
  const game = fresh();
  for (const point of [1,0,9,80,31,78,39,76,41,74,49]) assert.equal(place(game,point),undefined);
  assert.deepEqual(game.territory,{});
  assert.deepEqual(game.scores,{alice:0,bob:0});
  assert.equal(place(game,40),undefined);
  assert.equal(game.scores.alice,0);
  assert.match(BoardEngine.action(game,"bob","timeout","",players,settings),/niedostępny/);
  game.phaseEndsAt = 1;
  assert.equal(BoardEngine.action(game,"bob","timeout","",players,settings),undefined);
  assert.equal(game.passes,1);
  assert.equal(pass(game),undefined);
  assert.equal(game.finished,true);
  assert.deepEqual(game.winners,players);
  for (const size of dotsSizes) assert.equal(sanitizeBoardSettings({boardSize:String(size)},dotsMode).boardSize,size);
});
