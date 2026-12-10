import assert from "node:assert/strict";
import { test } from "node:test";
import { gamesList } from "../js/games.js";
import { isModeLocked, modeUnlockInfo } from "../js/upcomingModes.js";
import { weeklyModeRelease, weeklyUnlockSnapshot } from "../js/weeklyUnlocks.js";

const firstUnlock = Date.parse("2026-11-21T19:00:00Z");
const hour = 3_600_000;

test("an unlock opens at 20:00 and celebrates only until 21:00 Warsaw time", () => {
  const before = weeklyUnlockSnapshot(firstUnlock - 1);
  assert.equal(before.latest, null);
  assert.equal(before.next.unlockAt, firstUnlock);
  const { modeId } = before.next;
  assert.ok(isModeLocked(modeId, firstUnlock - 1));
  assert.equal(isModeLocked(modeId, firstUnlock), false);
  assert.equal(weeklyUnlockSnapshot(firstUnlock).latest.modeId, modeId);
  assert.equal(weeklyUnlockSnapshot(firstUnlock).nextChangeAt, firstUnlock + hour);
  assert.ok(modeUnlockInfo(modeId, firstUnlock + hour - 1).celebrating);
  assert.equal(modeUnlockInfo(modeId, firstUnlock + hour).celebrating, false);
  assert.equal(weeklyUnlockSnapshot(firstUnlock + hour).celebrating, false);
});

test("queue contains each eligible game once, with a consistent local time across DST", () => {
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
  });
  const seen = new Set();
  let state = weeklyUnlockSnapshot(firstUnlock - 1);
  assert.equal(state.remaining, 34);
  while (state.next) {
    const { modeId, unlockAt } = state.next;
    assert.ok(!seen.has(modeId));
    assert.ok(gamesList.some(game => game.id === modeId && !game.hiddenFromLibrary));
    assert.equal(date.format(unlockAt), "Sat 20:00");
    assert.equal(weeklyModeRelease(modeId), state.next);
    seen.add(modeId);
    state = weeklyUnlockSnapshot(unlockAt + hour);
  }
  assert.equal(seen.size, 34);
  assert.equal(state.latest.modeId, "dokoncz-tekst");
  assert.equal(state.latest.unlockAt, Date.parse("2027-07-10T18:00:00Z"));
  assert.equal(state.remaining, 0);
  assert.equal(state.nextChangeAt, undefined);
  for (const id of ["pojedynek-hitow", "minecraft-mob", "minecraft-journey", "minecraft-backpack",
    "board-zgadnij-kto", "pokemon-auction", "songspot", "popularnosc-hitow", "popularnosc-solo", "playlista-cup"]) {
    assert.equal(weeklyModeRelease(id), undefined);
    assert.equal(isModeLocked(id, firstUnlock - 1), false);
  }
  assert.equal(isModeLocked("pokemon-dex", firstUnlock + 365 * 24 * hour), true);
});

test("the December solo premieres and the swaps for checkers and ships use the assigned Saturdays", () => {
  for (const [id, iso] of [
    ["board-memory", "2026-11-28T19:00:00Z"],
    ["zgadnij-cene", "2026-12-05T19:00:00Z"],
    ["guess-the-country", "2026-12-12T19:00:00Z"],
    ["idealne-kolo", "2026-12-19T19:00:00Z"],
    ["znajdz-roznice", "2026-12-26T19:00:00Z"],
    ["board-warcaby", "2027-01-30T19:00:00Z"],
    ["board-statki", "2027-02-20T19:00:00Z"],
  ]) {
    const timestamp = Date.parse(iso);
    assert.equal(weeklyModeRelease(id)?.unlockAt, timestamp);
    assert.equal(isModeLocked(id, timestamp - 1), true);
    assert.equal(isModeLocked(id, timestamp), false);
    assert.equal(weeklyUnlockSnapshot(timestamp).latest.modeId, id);
  }
});

test("the eleven new board modes are interspersed in the upcoming queue", () => {
  for (const [id, iso] of [
    ["board-kolko-krzyzyk", "2027-01-02T19:00:00Z"],
    ["board-kapsle", "2027-01-23T19:00:00Z"],
    ["board-kropki", "2027-02-13T19:00:00Z"],
    ["board-znikajace-biurko", "2027-03-06T19:00:00Z"],
    ["board-szkice-na-czas", "2027-03-20T19:00:00Z"],
    ["board-weze-drabiny", "2027-04-03T18:00:00Z"],
    ["board-bez-tak-nie", "2027-04-10T18:00:00Z"],
    ["board-pudelko-blefu", "2027-04-17T18:00:00Z"],
    ["board-kubki", "2027-04-24T18:00:00Z"],
    ["board-kwadraty", "2027-05-22T18:00:00Z"],
    ["board-skladana-historyjka", "2027-06-05T18:00:00Z"],
  ]) {
    const timestamp = Date.parse(iso);
    assert.equal(weeklyModeRelease(id)?.unlockAt, timestamp);
    assert.equal(isModeLocked(id, timestamp - 1), true);
    assert.equal(isModeLocked(id, timestamp), false);
    assert.equal(weeklyUnlockSnapshot(timestamp).latest.modeId, id);
  }
});
