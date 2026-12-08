import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { capsMode, capsTracks, simulateCapsShot } from "../js/caps.js";

const players = ["alice","bob"];
const settings = capsTrack => ({capsTrack,turnTime:30});
const act = (game,action,payload,uid=game.currentUid) => BoardEngine.action(game,uid,action,payload,players,settings(game.track));

test("flicks slow down, leave a deterministic trail and return to origin beyond the chalk line",()=>{
  const origin={x:82,y:259};
  const right=simulateCapsShot(capsTracks.courtyard,origin,{x:40,y:0});
  assert.equal(right.outcome,"rest");
  assert.ok(right.landing.x>origin.x);
  assert.equal(right.landing.y,origin.y);
  const steps=right.path.slice(1).map(([x],i)=>x-right.path[i][0]);
  assert.ok(steps.at(-1)<steps[0]/10);
  assert.deepEqual(simulateCapsShot(capsTracks.courtyard,origin,{x:40,y:0}),right);
  const out=simulateCapsShot(capsTracks.courtyard,origin,{x:0,y:-100});
  assert.equal(out.outcome,"out");
  assert.deepEqual(out.landing,origin);
  assert.notDeepEqual(out.path.at(-1),[origin.x,origin.y]);
});

test("illegal inputs and shots before the previous animation ends do not consume a turn",()=>{
  const game=createBoardGame(capsMode,players,settings("courtyard"));
  assert.match(act(game,"caps-flick","40,0","bob"),/niedostępny/);
  assert.match(act(game,"caps-flick","0,0"),/siłę/);
  assert.match(act(game,"caps-flick","999,0"),/siłę/);
  assert.equal(game.moveCount,0);
  assert.equal(act(game,"caps-flick","40,0"),undefined);
  assert.equal(game.currentUid,"bob");
  assert.match(act(game,"caps-flick","40,0"),/niedostępny/);
  assert.match(act(game,"timeout",""),/jeszcze trwa/);
  game.phaseEndsAt=1;
  assert.equal(act(game,"timeout",""),undefined);
  assert.equal(game.currentUid,"alice");
  assert.equal(game.shot,null);
});

test("all three courses can be finished from the start using legal flicks, followed by rematch",()=>{
  const routes = {
    courtyard:["95,-30","95,25","85,50","75,-65"],
    park:["90,25","35,40","65,-75","30,-55","85,50","65,55"],
    beach:["85,35","30,50","85,-50","85,50","80,-60"],
  };
  for(const [track,route] of Object.entries(routes)){
    const game=createBoardGame(capsMode,players,settings(track));
    for (const [index,aim] of route.entries()) {
      if(index) {
        game.phaseEndsAt=1;
        assert.equal(act(game,"timeout",""),undefined);
      }
      assert.equal(act(game,"caps-flick",aim),undefined);
      assert.notEqual(game.shot.outcome,"out");
    }
    assert.deepEqual(game.winners,["alice"]);
    assert.equal(game.shot.outcome,"finish");
    BoardEngine.restart(game,players,settings(track));
    assert.equal(game.moveCount,0);
    assert.equal(game.caps.alice.x,82);
    assert.equal(game.track,track);
  }
  assert.equal(sanitizeBoardSettings(settings("constructor"),capsMode).capsTrack,"courtyard");
});
