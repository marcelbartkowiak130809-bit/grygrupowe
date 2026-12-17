import assert from "node:assert/strict";
import { test } from "node:test";
import { decemberChartTracks } from "../js/decemberChartMusic.js";
import { musicCatalogForRegion } from "../js/music.js";
import { popularityTracks } from "../js/popularity.js";
import {
  applyMusicReflexAction, createMusicReflexGame, reflexRound, reflexTrack, rememberMusicReflexRounds,
} from "../js/musicReflex.js";

test("the December charts extend both audio catalogues and verified popularity comparisons",()=>{
  assert.equal(decemberChartTracks.length,86);
  for (const track of decemberChartTracks) {
    assert.ok(musicCatalogForRegion(track.region).some(item=>item.id===track.id));
    assert.equal(reflexTrack(track.id)?.previewUrl,track.previewUrl);
    if (track.decemberViews) {
      const compared=popularityTracks.find(item=>item.title===track.title && item.artist===track.artist);
      assert.equal(compared?.views,track.decemberViews.count);
      assert.equal(compared?.viewsVerified,true);
    }
  }
});

test("each room deck keeps the same four distinct choices after serialization",()=>{
  for (const region of ["global","polish","all"]) {
    const game=JSON.parse(JSON.stringify(createMusicReflexGame(["a","b"],{region,rounds:15},10000)));
    assert.equal(game.deck.length,15);
    assert.equal(new Set(game.deck.map(round=>round.trackId)).size,15);
    for (const {trackId,choices} of game.deck) {
      assert.equal(choices.length,4);
      assert.ok(choices.includes(trackId));
      const tracks=choices.map(reflexTrack);
      assert.equal(new Set(tracks.map(track=>track.title)).size,4);
      assert.equal(new Set(tracks.map(track=>track.artist)).size,4);
      assert.ok(tracks.every(track=>region==="all"||track.region===region));
    }
  }
});

test("new rounds draw fresh choices within a game and after a replay", () => {
  const players = ["a","b"];
  const settings = {region:"polish",rounds:30};
  const fixedRandom = () => .42;
  const first = createMusicReflexGame(players,settings,10000,fixedRandom);
  const firstIds = first.deck.flatMap(round => round.choices);
  assert.equal(firstIds.length,120);
  assert.equal(new Set(firstIds).size,120);

  const partiallyPlayed = {...first,history:[{trackId:first.deck[0].trackId}]};
  assert.deepEqual(new Set(rememberMusicReflexRounds(partiallyPlayed,["unknown"])),new Set(first.deck[0].choices));
  const recent = rememberMusicReflexRounds({...first,history:first.deck});
  const replay = createMusicReflexGame(players,{...settings,reflexRecent:recent},20000,fixedRandom);
  const replayIds = replay.deck.flatMap(round => round.choices);
  assert.equal(new Set(replayIds).size,120);
  assert.ok(replayIds.every(id=>!recent.includes(id)));
});

test("room scoring uses time of choice, rejects duplicates, and shows the last reveal before results",()=>{
  const players=["a","b","c"];
  const game=createMusicReflexGame(players,{rounds:5,choiceTime:10},10000);
  const action=(uid,type,choice,now,answerAt)=>applyMusicReflexAction(game,uid,type,choice,players,now,answerAt);
  for (let round=1;round<=game.totalRounds;round++) {
    const {trackId,choices}=reflexRound(game);
    const wrong=choices.find(choice=>choice!==trackId);
    const start=game.listenAt;
    assert.ok(action("a","answer",trackId,start-1));
    assert.ok(action("a","answer","invalid",start+1));
    assert.equal(action("a","answer",trackId,start+1000,start+100),undefined);
    assert.ok(action("a","answer",wrong,start+2000));
    assert.equal(action("b","answer",trackId,start+2100),undefined);
    assert.equal(action("c","answer",wrong,start+3100),undefined);
    assert.equal(game.phase,"reflex-reveal");
    const points=game.history.at(-1).results;
    assert.equal(points.a.points,991);
    assert.ok(points.a.points>points.b.points);
    assert.equal(points.c.points,0);
    assert.ok(action("a","advance",null,game.phaseEndsAt-1));
    assert.equal(action("a","advance",null,game.phaseEndsAt),undefined);
  }
  assert.equal(game.phase,"result");
  assert.deepEqual(game.winners,["a"]);
});

test("solo can skip an unavailable clip and timeout progresses after a player leaves",()=>{
  const solo=createMusicReflexGame(["a"],{},10000);
  assert.equal(applyMusicReflexAction(solo,"a","skip",null,["a"],solo.listenAt),undefined);
  assert.equal(solo.history[0].results.a.points,0);
  const room=createMusicReflexGame(["a","b"],{},10000);
  assert.equal(applyMusicReflexAction(room,"a","advance",null,["a"],room.phaseEndsAt),undefined);
  assert.equal(room.phase,"reflex-reveal");
  assert.deepEqual(Object.keys(room.history[0].results),["a"]);
});
