import test from "node:test";
import assert from "node:assert/strict";
import { createKitchenGame, kitchenAction, kitchenBotMove, kitchenDefaults, kitchenMode } from "../js/kitchenChase.js";
import { createBoardGame, BoardEngine } from "../js/boardGames.js";

const players = ["ala","bot:bartek"];
const finish = (game,winners) => Object.assign(game,{winningPlayers:winners,finished:true,phase:"result"});

test("scoring rotates the board after a reveal and credits the owner of the exit", () => {
  const game=createKitchenGame(players,kitchenDefaults,1000);
  assert.equal(game.grid.length,25);
  game.heading = 4;
  assert.equal(kitchenAction(game,players[0],"kitchen-rotate","12",players,kitchenDefaults,1200,finish),"Wybierz pole, na którym nie stoi karaluch.");
  assert.equal(kitchenAction(game,players[0],"kitchen-rotate","18",players,kitchenDefaults,1300,finish),undefined);
  assert.deepEqual(game.trail,[12,17,18,23,22]);
  assert.equal(game.scores[players[1]],1);
  assert.equal(game.phase,"intermission");
  const replica=structuredClone(game);
  assert.ok(kitchenAction(game,players[0],"timeout","",players,kitchenDefaults,2000,finish));
  for (const snapshot of [game,replica]) kitchenAction(snapshot,players[0],"timeout","",players,kitchenDefaults,4000,finish);
  assert.equal(game.round,2);
  assert.equal(game.roach,12);
  assert.deepEqual(replica,game);
});

test("a full part with bots terminates, with all moves accepted through the room engine", () => {
  for (let count=2;count<=4;count+=1) {
    const seats=Array.from({length:count},(_,i)=>"bot:"+i);
    for(let match=0;match<15;match+=1) {
      const game=createBoardGame(kitchenMode,seats,{targetScore:2});
      for(let step=0;step<100 && !game.finished;step+=1) {
        const uid=game.currentUid;
        if(game.phase==="intermission"){
          game.phaseEndsAt=1;
          assert.equal(BoardEngine.action(game,uid,"timeout","",seats),undefined);
        } else {
          const decision=kitchenBotMove(game,uid,"expert");
          assert.equal(BoardEngine.action(game,uid,decision.action,decision.payload,seats),undefined);
        }
      }
      assert.equal(game.finished,true);
      assert.ok(game.winners.length>0);
    }
  }
});

