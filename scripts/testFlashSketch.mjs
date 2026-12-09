import assert from "node:assert/strict";
import test from "node:test";
import { createFlashSketch, flashSketchAction, flashSketchPrompts, openSketch, reviewDrawing } from "../js/flashSketch.js";

const ink = [[90,110,440,280],[123,125]];
const finish = (game,winners) => Object.assign(game,{finished:true,phase:"result",winners});
const act = (game,uid,action,payload,now = game.phaseEndsAt - 1) => flashSketchAction(game,uid,action,payload,now,finish,() => 0);

test("the two roles draw on a shared clock, recall a shuffled series and switch roles", () => {
  assert.equal(new Set(flashSketchPrompts).size,120);
  const game = createFlashSketch(["ala","bartek"],{sketchCount:4,sketchSeconds:3},1000,() => 0);
  const words = ["Czajnik","Łyżka","Kalosz","Stół"];
  for (const word of words) {
    assert.match(act(game,game.artist,"sketch-word",word),/druga osoba/);
    act(game,game.director,"sketch-word",word);
    assert.equal(openSketch(game)-game.inkStartsAt,3000);
    assert.match(act(game,game.artist,"sketch-save",ink,openSketch(game)-1),/po sygnale/);
    assert.match(act(game,game.artist,"sketch-save",[[10,-20]]),/szkicu/);
    act(game,game.artist,"sketch-save",ink);
  }
  assert.equal(game.phase,"sketch-guess");
  assert.notDeepEqual(game.order,[0,1,2,3]);
  for (let index = 0; index < 4; index++) {
    const drawing = reviewDrawing(game);
    assert.deepEqual(drawing.ink,ink);
    act(game,game.artist,"sketch-guess",index === 0 ? "odpowiednik" : drawing.word.toLocaleLowerCase("pl"));
    if (index === 0) act(game,game.director,"sketch-grade",true);
    assert.equal(drawing.verdict,"yes");
    act(game,game.artist,"timeout","",game.phaseEndsAt);
  }
  assert.equal(game.round,2);
  assert.equal(game.artist,"ala");
  assert.equal(game.scores.bartek,4);
  assert.equal(game.phase,"sketch-cue");
});

test("speech cues and timeouts preserve the round flow with a missing sketch", () => {
  const game = createFlashSketch(["ala","bartek"],{sketchCount:4,sketchStyle:"externalVoice"},1000,() => 0);
  act(game,"ala","sketch-word","Szalik");
  assert.equal(game.currentSpoken,true);
  act(game,"ala","timeout","",game.phaseEndsAt);
  assert.deepEqual(game.drawings[0].ink,[]);
  assert.equal(game.phase,"sketch-cue");
  act(game,"bartek","timeout","",game.phaseEndsAt);
  assert.equal(game.currentSpoken,false);
  assert.ok(game.currentWord);
});
