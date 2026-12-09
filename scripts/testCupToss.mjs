import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { cupLayouts, cupTossBotAction, cupTossMode, renderCupToss, simulateCupToss } from "../js/cupToss.js";

const players = ["alice","bob"];
const settings = {cupLayout:"triangle",rounds:4,turnTime:30};
const aim = (direction,elevation,power) => ({direction,elevation,power});
const action = (game,type,payload,uid=game.currentUid) => BoardEngine.action(game,uid,type,payload,players,settings);

test("cups render from back to front without changing their scoring indices",()=>{
  const game=createBoardGame(cupTossMode,players,settings);
  const html=renderCupToss(game,{},"alice","");
  assert.deepEqual([...html.matchAll(/data-cup="(\d+)"/g)].map(match=>Number(match[1])),[3,4,5,1,2,0]);
});

test("bots aim at the remaining cups on each layout and can also miss",()=>{
  for (const [layout,{cups}] of Object.entries(cupLayouts)) {
    const game=createBoardGame(cupTossMode,players,{...settings,cupLayout:layout});
    const aimFor = move => aim(...move.payload.split(",").map(Number));
    const skilled=aimFor(cupTossBotAction(game,"alice","expert",()=>0));
    const first=simulateCupToss(cups,{},skilled);
    assert.ok(first.index>=0,layout);
    const cleared={[first.index]:true};
    game.cleared.alice=cleared;
    const next=simulateCupToss(cups,cleared,aimFor(cupTossBotAction(game,"alice","expert",()=>0)));
    assert.ok(next.index>=0 && next.index!==first.index,layout);
    const miss=simulateCupToss(cups,cleared,aimFor(cupTossBotAction(game,"alice","easy",()=>.99)));
    assert.equal(miss.index,-1);
  }
});

test("the three layouts have reachable scoring targets and support a table bounce",()=>{
  const shots = {
    triangle:[[0,12,70],[0,18,30]],
    slalom:[[-14,12,60],[-14,24,18]],
    long:[[0,14,100],[0,14,60]],
  };
  for (const [id,[direct,bounce]] of Object.entries(shots)) {
    const cups = cupLayouts[id].cups;
    const shot = simulateCupToss(cups,{},aim(...direct));
    assert.ok(shot.index >= 0);
    assert.equal(shot.bounces,0);
    assert.deepEqual(simulateCupToss(cups,{},aim(...direct)),shot);
    const bank = simulateCupToss(cups,{},aim(...bounce));
    assert.ok(bank.index >= 0 && bank.bounces > 0);
    assert.notEqual(simulateCupToss(cups,{[shot.index]:true},aim(...direct)).index,shot.index);
  }
  const rim = simulateCupToss(cupLayouts.triangle.cups,{},aim(-10,12,88));
  assert.equal(rim.rim,true);
});

test("only the current player can throw, cups are personal and both get the same number of attempts",()=>{
  const game = createBoardGame(cupTossMode,players,settings);
  delete game.cleared;
  assert.match(action(game,"cups-throw","0,12,70","bob"),/niedostępny/);
  assert.match(action(game,"cups-throw","29,12,70"),/siłę/);
  assert.equal(game.moveCount,0);
  for(let turn=0;turn<8;turn++) {
    game.turnOpensAt=0;
    assert.equal(action(game,"cups-throw",turn===0 || turn===1 ? "0,12,70" : turn===2 ? "0,12,88" : "28,55,1"),undefined);
    if(turn===0) assert.match(action(game,"cups-throw","0,12,70"),/niedostępny/);
  }
  assert.deepEqual(game.throws,{alice:4,bob:4});
  assert.deepEqual(game.scores,{alice:4,bob:1});
  assert.deepEqual(game.winners,["alice"]);
  BoardEngine.restart(game,players,settings);
  assert.deepEqual(game.cleared,{});
  assert.equal(game.moveCount,0);
});

test("timeout consumes one attempt when expired and room settings are validated",()=>{
  const game = createBoardGame(cupTossMode,players,settings);
  assert.match(action(game,"timeout",""),/jeszcze trwa/);
  game.phaseEndsAt=1;
  assert.equal(action(game,"timeout",""),undefined);
  assert.equal(game.throws.alice,1);
  assert.equal(game.currentUid,"bob");
  assert.deepEqual(sanitizeBoardSettings({cupLayout:"constructor",rounds:99},cupTossMode),{cupLayout:"triangle",rounds:6,turnTime:30});
});
