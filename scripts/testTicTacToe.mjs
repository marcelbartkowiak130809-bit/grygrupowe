import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { ticTacToeMode } from "../js/ticTacToe.js";

const players = ["alice","bob"];
const settings = boardSize => ({boardSize,turnTime:30});
const fresh = size => createBoardGame(ticTacToeMode,players,settings(size));
const move = (game,point,uid=game.currentUid) => BoardEngine.action(game,uid,"tic-tac-toe-place",String(point),players,settings(game.size));
const play = (game,points) => points.forEach(point=>assert.equal(move(game,point),undefined));

test("classic variant rejects bad turns and occupied cells, and swaps marks on rematch",()=>{
  const game = fresh(3);
  delete game.marks;
  assert.match(move(game,0,"bob"),/niedostępny/);
  play(game,[0,3]);
  assert.match(move(game,0),/niedostępne/);
  assert.match(move(game,9),/niedostępne/);
  play(game,[1,4,2]);
  assert.deepEqual(game.winners,["alice"]);
  assert.deepEqual(game.winningLine,[0,1,2]);
  BoardEngine.restart(game,players,settings(3));
  assert.deepEqual(game.seats,["bob","alice"]);
  assert.equal(game.currentUid,"bob");
  assert.equal(game.moveCount,0);
});

test("a full classic board with no line is a draw",()=>{
  const game = fresh(3);
  play(game,[0,1,2,4,3,5,7,6,8]);
  assert.equal(game.finished,true);
  assert.deepEqual(game.winners,[]);
});

test("five-in-a-row requires five contiguous marks and works on both diagonals",()=>{
  for (const [size,points] of [[11,[0,12,24,36,48]],[15,[14,28,42,56,70]]]) {
    const game = fresh(size);
    for (const [index,point] of points.slice(0,4).entries()) play(game,[point,size*size-1-index]);
    assert.equal(game.finished,false);
    play(game,points.slice(4));
    assert.deepEqual(game.winningLine,points);
  }
  const game = fresh(11);
  play(game,[8,40,9,42,10,44,11,46,12]);
  assert.equal(game.finished,false);
});

test("only an expired deadline can end the match and size controls accept all variants",()=>{
  const game = fresh(11);
  const timeout = () => BoardEngine.action(game,"bob","timeout","",players,settings(11));
  assert.match(timeout(),/jeszcze trwa/);
  game.phaseEndsAt = 1;
  assert.equal(timeout(),undefined);
  assert.equal(game.timedOut,"alice");
  assert.deepEqual(game.winners,["bob"]);
  for(const size of [3,11,15]) assert.equal(sanitizeBoardSettings(settings(String(size)),ticTacToeMode).boardSize,size);
});
