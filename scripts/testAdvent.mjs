import assert from "node:assert/strict";
import { test } from "node:test";
import { adventDay, adventDoors, adventStatus, adventStart, adventEnd, adventDecorations, grantAdventDoor } from "../js/advent.js";
import { cosmetics, getShopRotation } from "../js/cosmetics.js";
import { grantProgression } from "../js/progression.js";
import { equipmentById } from "../js/equipment.js";

test("the 24 doors follow Warsaw dates and stay available through December 30", () => {
  assert.equal(adventDay(adventStart - 1), 0);
  assert.equal(adventDay(Date.parse("2026-11-30T23:00:00Z")), 1);
  assert.equal(adventDay(adventEnd - 1), 30);
  assert.equal(adventDay(adventEnd), 0);
  assert.equal(adventStatus(adventDoors[0], {}, adventEnd - 1).ready, false);
  assert.equal(adventStatus(adventDoors[1], {}, adventStart).locked, true);
  assert.equal(adventStatus(adventDoors[0], {}, adventEnd).ready, false);
  assert.deepEqual(adventDoors.map(door => door.day), Array.from({ length:24 }, (_, i) => i + 1));
});

test("today's gift is free and the same gift requires its quest after midnight", () => {
  const door = adventDoors[5];
  const december6 = Date.parse("2026-12-06T00:00:00+01:00");
  const december7 = Date.parse("2026-12-07T00:00:00+01:00");
  assert.equal(adventStatus(door, {}, december6 - 1).locked, true);
  assert.equal(adventStatus(door, {}, december6).requiresQuest, false);
  const reward = grantAdventDoor(door, {}, december7 - 1, grantProgression);
  assert.equal(reward.ownedCosmetics.xmasPeppermint, true);
  assert.equal(adventStatus(door, {}, december7).requiresQuest, true);
  assert.equal(grantAdventDoor(door, {}, december7, grantProgression), null);
  assert.equal(grantAdventDoor(door, reward, december7, grantProgression), null);
  const history = { gameHistory:[
    { id:"one", mode:"quiz", playedAt:adventStart },
    { id:"two", mode:"memory", playedAt:december6 },
  ] };
  assert.equal(grantAdventDoor(door, history, december7, grantProgression).ownedCosmetics.xmasPeppermint, true);
  assert.equal(grantAdventDoor(adventDoors[6], {}, december7, grantProgression).potionInventory["xp-i"], 2);
});

test("prizes are distinct and calendar cosmetics cover every wardrobe category", () => {
  assert.equal(new Set(adventDoors.map(door => JSON.stringify(door.prize))).size, 24);
  assert.equal(adventDoors[0].prize.cosmetic, "xmasSantaHat");
  assert.equal(adventDoors[19].prize.cosmetic, "xmasGrinchMask");
  assert.deepEqual(new Set(adventDecorations.map(item => item.type)), new Set(cosmetics.map(item => item.type)));
  for (const item of adventDecorations) {
    assert.ok(cosmetics.some(entry => entry.id === item.id && entry.exclusive && entry.price === 0));
    assert.ok(adventDoors.some(door => door.prize.cosmetic === item.id));
    assert.ok(!getShopRotation(adventStart).items.some(entry => entry.id === item.id));
  }
  for (const door of adventDoors) for (const id of Object.keys(door.prize.potions || {})) assert.ok(equipmentById[id]);
});

test("a completed room game only counts once and November or future games are ignored", () => {
  const now = adventEnd - 1;
  const history = { gameHistory:[
    { id:"nov", mode:"quiz", playedAt:adventStart - 1 },
    { id:"first", mode:"memory", playedAt:adventStart },
    { id:"first", mode:"memory", playedAt:adventStart },
    { id:"future", mode:"bomb", playedAt:now + 1 },
  ] };
  assert.equal(adventStatus(adventDoors[1], history, now).ready, true);
  assert.equal(adventStatus(adventDoors[4], history, now).progress, 1);
  assert.equal(adventStatus(adventDoors[5], history, now).progress, 1);
});

test("the day-one cosmetic and final bundle can only be credited once", () => {
  const hat = grantAdventDoor(adventDoors[0], { nickOnly:true }, adventStart, grantProgression);
  assert.equal(hat.ownedCosmetics.xmasSantaHat, true);
  assert.equal(grantAdventDoor(adventDoors[0], hat, adventStart + 10, grantProgression), null);
  const profile = { money:50, xp:25, potionInventory:{ "coins-iii":2 },
    gameHistory:Array.from({ length:8 }, (_, id) => ({ id:`game-${id}`, mode:"quiz", playedAt:adventStart })) };
  assert.equal(grantAdventDoor(adventDoors[23], profile, Date.parse("2026-12-23T23:59:59+01:00"), grantProgression), null);
  const reward = grantAdventDoor(adventDoors[23], profile, adventEnd - 1, grantProgression);
  assert.equal(reward.xp, 1525);
  assert.ok(reward.money >= 5050);
  assert.equal(reward.potionInventory["coins-iii"], 5);
  assert.equal(reward.potionInventory["xp-iii"], 3);
  assert.equal(reward.ownedCosmetics.xmasStarAura, true);
  assert.equal(grantAdventDoor(adventDoors[23], reward, adventEnd - 1, grantProgression), null);
});

test("December 25–30 requires quests even for the final gift and credits late games", () => {
  const cutoff = Date.parse("2026-12-31T00:00:00+01:00");
  assert.equal(adventEnd, cutoff);
  const last = adventDoors.at(-1);
  const christmas = Date.parse("2026-12-25T00:00:00+01:00");
  assert.equal(adventStatus(last, {}, christmas - 1).ready, true);
  for (let day = 25; day <= 30; day++) {
    const time = Date.parse(`2026-12-${day}T00:00:00+01:00`);
    assert.equal(adventDay(time), day);
    for (const door of adventDoors) {
      const status = adventStatus(door, {}, time);
      assert.equal(status.locked, false);
      assert.equal(status.requiresQuest, true);
      assert.equal(status.ready, false);
    }
  }
  const profile = {gameHistory:Array.from({length:8},(_,id)=>({id:String(id),mode:"quiz",playedAt:cutoff-1000}))};
  const reward = grantAdventDoor(last, profile, cutoff-1, grantProgression);
  assert.ok(reward.ownedCosmetics.xmasStarAura);
  assert.equal(grantAdventDoor(last, reward, cutoff-1, grantProgression), null);
  assert.equal(grantAdventDoor(last, profile, cutoff, grantProgression), null);
});
