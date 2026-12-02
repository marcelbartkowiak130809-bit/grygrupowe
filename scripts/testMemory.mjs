import test from "node:test";
import assert from "node:assert/strict";
import { BoardEngine, createBoardGame, memoryMomentKey } from "../js/boardGames.js";
import { botMutation } from "../js/botController.js";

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

test("the bot leaves the reveal and expiry to the board timer", () => {
  const bot="bot:test", roster=[bot,"bartek"];
  const game=createBoardGame("board-memory",roster,settings);
  const room={roomId:"memory", gameMode:"board-memory", players:roster, game, settings};
  const flip=card=>BoardEngine.action(game,bot,"memory-flip",card.id,roster,settings);
  assert.equal(typeof botMutation(room),"function");
  const moment=memoryMomentKey(game);
  assert.equal(flip(game.cards[0]),undefined);
  assert.notEqual(memoryMomentKey(game),moment);
  flip(game.cards[1]);
  assert.equal(botMutation(room),null);
  game.flipLockUntil=Date.now()-1;
  assert.equal(botMutation(room),null);
  BoardEngine.action(game,bot,"memory-resolve","",roster,settings);
  game.phaseEndsAt=Date.now()-1;
  assert.equal(botMutation(room),null);
  assert.match(BoardEngine.action(game,game.currentUid,"memory-flip",game.cards[2].id,roster,settings),/Czas/);
});
