import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { foldedPageFor, foldedStoryMode, renderFoldedStory } from "../js/foldedStory.js";
import { foldedStoryPrompts } from "../js/foldedStoryPrompts.js";

const players = ["ala","bartek","celina"];
const settings = {storyTheme:"blank",rounds:1,turnTime:45};
const fresh = () => createBoardGame(foldedStoryMode,players,settings);
const write = (game,uid,text) => BoardEngine.action(game,uid,"story-write",text,players,settings);
const view = (game,uid) => renderFoldedStory(game,{},uid,"");

test("parallel arrivals rotate each distinct paper once per step, keeping only the last line visible",()=>{
  const game = fresh();
  delete game.submitted; // Firebase omits empty maps.
  delete game.pages[0].parts;
  for (const [index,uid] of players.entries()) assert.equal(write(game,uid,`Tajny początek ${index}`),undefined);
  assert.equal(game.moveCount,1);
  assert.equal(foldedPageFor(game,"ala").uid,"celina");
  assert.match(view(game,"ala"),/Tajny początek 2/);
  assert.doesNotMatch(view(game,"ala"),/Tajny początek [01]/);
  assert.equal(write(game,"ala","Dalszy ciąg Celiny"),undefined);
  assert.equal(game.moveCount,1);
  assert.match(write(game,"ala","Druga próba"),/przekazana/);
  assert.doesNotMatch(view(game,"ala"),/Dalszy ciąg Celiny/);
  assert.equal(write(game,"bartek","Dalszy ciąg Ali"),undefined);
  assert.equal(write(game,"celina","Dalszy ciąg Bartka"),undefined);
  assert.match(view(game,"bartek"),/Dalszy ciąg Celiny/);
  assert.doesNotMatch(view(game,"bartek"),/Tajny początek/);
  for (const uid of players) assert.equal(write(game,uid,`Koniec ${uid}`),undefined);
  assert.equal(game.phase,"result");
  assert.deepEqual(game.winners,[]);
  assert.equal(Object.keys(game.pages[0].parts).length,3);
  assert.match(view(game,"bartek"),/Tajny początek 0.*Dalszy ciąg Ali.*Koniec celina/s);
  assert.equal((view(game,"bartek").match(/data-story-copy=/g)||[]).length,3);
});

test("timeout passes unfinished papers without inserting text or leaking HTML",()=>{
  const game=fresh();
  assert.match(write(game,"ala","!?"),/fragment/);
  assert.equal(write(game,"ala","<script>alert(1)</script>"),undefined);
  assert.match(BoardEngine.action(game,"bartek","timeout","",players,settings),/jeszcze trwa/);
  game.phaseEndsAt=1;
  assert.match(write(game,"bartek","Za późno"),/przekazana/);
  assert.equal(BoardEngine.action(game,"bartek","timeout","",players,settings),undefined);
  assert.deepEqual(Object.keys(game.pages[0].parts),["step-0"]);
  assert.match(view(game,"bartek"),/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(view(game,"bartek"),/<script>/);
  assert.match(view(game,"ala"),/Kartka jest pusta/);
});

test("all opener packs have enough unique cards and eight players can write two circuits",()=>{
  const roster=Array.from({length:8},(_,i)=>`gracz-${i}`);
  const options={storyTheme:"adventure",rounds:2,turnTime:45};
  assert.equal(new Set(Object.values(foldedStoryPrompts).flat()).size,90);
  const game=createBoardGame(foldedStoryMode,roster,options);
  assert.equal(new Set(game.pages.map(page=>page.opener)).size,8);
  assert.ok(game.pages.every(page=>foldedStoryPrompts.adventure.includes(page.opener)));
  for(let step=0;step<16;step++){
    for (const uid of roster) assert.equal(BoardEngine.action(game,uid,"story-write",`Fragment ${step}`,roster,options),undefined);
  }
  assert.equal(game.finished,true);
  assert.ok(game.pages.every(page=>Object.keys(page.parts).length===16));
  BoardEngine.restart(game,roster,options);
  assert.equal(game.moveCount,0);
  assert.equal(game.phase,"playing");
  assert.equal(sanitizeBoardSettings({storyTheme:"constructor"},foldedStoryMode).storyTheme,"mixed");
});
