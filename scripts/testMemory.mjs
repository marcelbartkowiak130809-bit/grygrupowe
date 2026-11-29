import test from "node:test";
import assert from "node:assert/strict";
import { BoardEngine, createBoardGame } from "../js/boardGames.js";

const players = ["ala","bartek"];
const settings = {pairs:4,turnTime:15};
const move = (game, uid, action, payload = "") => BoardEngine.action(game,uid,action,payload,players,settings);

test("Memory resolves a pair once and credits its player even when a peer advances the timer", () => {
  const game = createBoardGame("board-memory",players,settings);
  const pair = game.cards.filter(card=>card.pair===0);
  for (const card of pair) move(game,"ala","memory-flip",card.id);
  game.flipLockUntil = Date.now() + 60000;
  move(game,"bartek","memory-resolve");
  assert.equal(game.flipped.length,2);

  game.flipLockUntil = Date.now() - 1;
  move(game,"bartek","memory-resolve");
  move(game,"ala","memory-resolve");
  assert.deepEqual(game.scores,{ala:1,bartek:0});
  assert.equal(game.currentUid,"ala");
  assert.equal(pair.every(card=>card.matched),true);
});

test("Memory closes a mismatch before handing over the turn and ignores early timeouts", () => {
  const game = createBoardGame("board-memory",players,settings);
  const cards = [game.cards.find(card=>card.pair===0),game.cards.find(card=>card.pair===1)];
  for (const card of cards) move(game,"ala","memory-flip",card.id);
  game.flipLockUntil = Date.now() - 1;
  move(game,"bartek","memory-resolve");
  assert.deepEqual(game.flipped,[]);
  assert.equal(game.currentUid,"bartek");
  move(game,"ala","timeout");
  assert.equal(game.currentUid,"bartek");
  game.phaseEndsAt = Date.now() - 1;
  move(game,"ala","timeout");
  assert.equal(game.currentUid,"ala");
});
