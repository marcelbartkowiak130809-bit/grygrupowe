import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { applyArena, arenaPackSizes, arenaPicture, createArena, rememberArenaPictures } from "../js/arena.js";
import { arenaPhotos } from "../js/arenaPhotos.js";

const start=123000;
const tick=(game,players)=>applyArena(game,players[0],"tick",null,players,game.phaseEndsAt);

test("all enabled packs have local photos and solo uses celebrity photos",()=>{
  const sizes=arenaPackSizes();
  assert.ok(sizes.celebrities>=40);
  assert.ok(sizes.landmarks>=25);
  assert.ok(sizes.animals>=180 && sizes.flags>=190);
  for(const [,id,,,source,author,license] of arenaPhotos) {
    assert.ok(existsSync(new URL(`../assets/arena/${id}.webp`,import.meta.url)),id);
    assert.ok(source.startsWith("https://commons.wikimedia.org/") && author && license.startsWith("https://creativecommons.org/"));
  }
  const game=createArena(["solo"],{arenaDuels:2},start);
  assert.equal(game.category,"celebrities");
  tick(game,["solo"]);
  const first=arenaPicture(game);
  assert.equal(applyArena(game,"solo","guess",first.name,["solo"],game.phaseEndsAt-2000),undefined);
  tick(game,["solo"]);
  assert.notEqual(arenaPicture(game).id,first.id);
  tick(game,["solo"]);
  assert.equal(game.phase,"arena-duel-result");
  tick(game,["solo"]);
  tick(game,["solo"]);
  tick(game,["solo"]);
  assert.ok(game.finished);
  assert.equal(game.scores.solo,1);
});

test("players alternate after a hit, skip spends time and winner claims all the fields",()=>{
  const players=["a","b","c"];
  const game=createArena(players,{arenaSeconds:25},start,()=>.9999);
  assert.match(applyArena(game,"a","tick",null,players,start),/trwa/);
  tick(game,players);
  const first=arenaPicture(game);
  assert.match(applyArena(game,"b","guess",first.name,players,game.phaseEndsAt-25000),/odpowiada/);
  const before=game.phaseEndsAt;
  applyArena(game,"a","skip",null,players,before-20000);
  assert.equal(game.active,"a");
  assert.equal(game.clocks.a,17800);
  tick(game,players);
  applyArena(game,"a","guess",arenaPicture(game).name,players,game.phaseEndsAt-15000);
  assert.equal(game.active,"b");
  assert.equal(game.clocks.a,15000);
  tick(game,players);
  tick(game,players);
  assert.equal(game.owners.b,"a");
  assert.equal(game.phase,"arena-duel-result");
  tick(game,players);
  assert.deepEqual(game.duelists,["a","c"]);
  tick(game,players);
  tick(game,players);
  assert.ok(game.finished);
  assert.equal(game.winner,"c");
  assert.deepEqual(Object.values(game.owners),["c","c","c"]);
});

test("a departing duelist cannot leave the remaining players stuck",()=>{
  const game=createArena(["a","b"],{},start);
  applyArena(game,"b","tick",null,["b"],start+20);
  assert.ok(game.finished);
  assert.equal(game.winner,"b");
});

test("selected categories work solo and in rooms and keep recently seen pictures out of the opening",()=>{
  assert.equal(arenaPackSizes().logos,257);
  assert.ok(arenaPackSizes().space>=20);
  const solo=["solo"];
  const settings={arenaCategories:["space","space","invalid"],arenaDuels:8};
  const game=createArena(solo,settings,start,()=>.9999);
  assert.deepEqual(game.schedule,["space"]);
  assert.equal(game.settings.arenaDuels,8);
  tick(game,solo);
  const image=arenaPicture(game);
  tick(game,solo);
  assert.equal(game.duelHistory[0].category,"space");
  assert.equal(Object.values(game.history)[0].expired,true);
  const recent=rememberArenaPictures(game);
  assert.deepEqual(recent,[`space|${image.id}`]);
  const replay=createArena(solo,{...settings,arenaRecent:recent},start,()=>.9999);
  assert.notEqual(arenaPicture(replay).id,image.id);
  const room=createArena(["a","b"],{arenaCategories:["logos"]},start);
  assert.deepEqual(room.schedule,["logos"]);
  tick(room,["a","b"]);
  assert.equal(applyArena(room,room.active,"guess",arenaPicture(room).name,["a","b"],room.phaseEndsAt-1000),undefined);
});
