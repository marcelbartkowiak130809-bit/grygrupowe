import test from "node:test";
import assert from "node:assert/strict";
import { advanceMix, createMixGame, filterMixBallot, mixBallot, mixCategoryOptions, mixMode, mixRoundRoom, mixWinner, settleMixRound, voteMix } from "../js/mixGames.js";
import { createMixMiniGame, mixMiniGames, submitMixMiniMove } from "../js/mixMiniGames.js";

const players = ["ala", "bartek"];
const sample = (id, audience, fields = {}) => ({id, audience, minPlayers:2, maxPlayers:4, supportsLobby:true, ...fields});
const modes = [
  sample("quiz", "knowledge"),
  sample("memory", "board"),
  sample("checks", "board", {maxPlayers:2}),
  sample("songs", "music", {collections:["tiktok"]}),
  sample("future", "board"),
  sample("solo", "pokemon", {supportsLobby:false}),
  sample("hidden", "board", {hiddenFromLibrary:true}),
  sample("unimplemented", "other"),
];
const supported = new Set(modes.slice(0, -1).map(mode => mode.id));
const ballot = mixBallot(modes, supported, players.length, id => id === "future");
const createRound = (_id, order) => ({settings:{turnTime:15}, state:{phase:"playing", order}});

test("the ballot lists only compatible unlocked games without duplicating multi-category titles", () => {
  assert.deepEqual(ballot, {
    random:["quiz","memory","checks","songs"], music:["songs"], tiktok:["songs"],
    board:["memory","checks"], knowledge:["quiz"],
  });
  assert.deepEqual(mixBallot(modes, supported, 4, id => id === "future").board, ["memory"]);
});

test("votes, timeouts, ties and played modes affect the draw", () => {
  const game = createMixGame(players, 0);
  assert.equal(typeof voteMix(game, players, "ala", "other", ballot, 1), "string");
  assert.equal(typeof voteMix(game, players, "outsider", "board", ballot, 1), "string");
  voteMix(game, players, "ala", "music", ballot, 1);
  voteMix(game, players, "ala", "board", ballot, 2);
  voteMix(game, players, "bartek", "knowledge", ballot, 3, () => 0);
  assert.equal(game.roundMode, "memory");
  advanceMix(game, players, ballot, createRound, game.phaseEndsAt);
  game.roundGame.finished = true;
  game.roundGame.winners = players;
  settleMixRound(game, players, 15000);
  assert.equal(game.roundResult.winner, "");
  advanceMix(game, players, ballot, createRound, game.phaseEndsAt);
  advanceMix(game, players, ballot, createRound, game.phaseEndsAt, () => 0.4);
  assert.equal(game.roundMode, "checks");
});

test("the child stays in the same room and each finish scores only once up to three", () => {
  const game = { ...createMixGame(players, 0), siteGameId:"published" };
  const room = {roomId:"ROOM", gameMode:mixMode, players, game};
  for (let round = 1; round <= 3; round++) {
    voteMix(game, players, "ala", "board", ballot, game.phaseEndsAt - 2);
    voteMix(game, players, "bartek", "board", ballot, game.phaseEndsAt - 1, () => 0);
    advanceMix(game, players, ballot, createRound, game.phaseEndsAt);
    const projected = mixRoundRoom(room);
    assert.equal(projected.roomId, room.roomId);
    assert.equal(projected.game.siteGameId, `published-${round}`);
    assert.equal(projected.players[0], players[(round - 1) % players.length]);
    projected.game.finished = true;
    projected.game.scores = {ala:50, bartek:10};
    settleMixRound(game, players, 100000);
    settleMixRound(game, players, 100001);
    assert.equal(game.scores.ala, round);
    assert.equal(game.history.length, round);
    assert.equal(mixRoundRoom(room), null);
    advanceMix(game, players, ballot, createRound, game.phaseEndsAt);
  }
  assert.equal(game.finished, true);
  assert.equal(game.winner, "ala");
});

test("unfinished rounds award no points when the roster changes or time runs out", () => {
  for (const reason of ["roster", "timeout"]) {
    const game = createMixGame(players, 0);
    advanceMix(game, players, ballot, createRound, game.phaseEndsAt, () => 0);
    advanceMix(game, players, ballot, createRound, game.phaseEndsAt);
    const roster = reason === "roster" ? ["ala", "celina"] : players;
    advanceMix(game, roster, ballot, createRound, reason === "timeout" ? game.phaseEndsAt : 0);
    assert.equal(game.phase, "mix-summary");
    assert.equal(game.roundResult.reason, reason);
    assert.deepEqual(game.scores, {ala:0, bartek:0});
  }
  assert.equal(mixWinner({winner:"bartek", scores:{ala:99}}, players), "bartek");
  assert.equal(mixWinner({result:{winners:["bartek"]}, scores:{ala:2, bartek:1}}, players), "ala");
  assert.equal(mixWinner({scores:{ala:0, bartek:0}}, players), "");
});

test("Mix-only games take part in both ballots without entering the library", () => {
  const ids = Object.keys(mixMiniGames);
  const expanded = mixBallot(modes, supported, players.length, () => false, ids);
  assert.deepEqual(expanded.mini, ids);
  assert.deepEqual(expanded.random.slice(-ids.length), ids);
  assert.ok(expanded.board.every(id => !ids.includes(id)));
});

test("disabled categories disappear from voting and Full Random uses the union of what remains", () => {
  const withMinis = { ...ballot, random:[...ballot.random, "mix-reflex"], mini:["mix-reflex"] };
  const filtered = filterMixBallot(withMinis, ["board", "music", "unknown"]);
  assert.equal(filtered.board, undefined);
  assert.equal(filtered.music, undefined);
  assert.deepEqual(filtered.random, ["quiz","songs","mix-reflex"]);
  const game = createMixGame(players, 0);
  assert.equal(typeof voteMix(game, players, "ala", "board", filtered, 1), "string");
  advanceMix(game, players, filtered, createRound, game.phaseEndsAt, () => 0.99);
  assert.equal(game.roundMode, "mix-reflex");
});

test("old settings default to all categories, with a three-category fallback after a roster change", () => {
  assert.equal(mixCategoryOptions(ballot).filter(category => category.enabled).length, 4);
  const reduced = mixCategoryOptions(ballot, ["music", "board", "tiktok"]);
  assert.deepEqual(reduced.filter(category => category.enabled).map(category => category.id), ["music","tiktok","knowledge"]);
  assert.equal(reduced.find(category => category.id === "board").enabled, false);
});

test("reflex counts a false start once, and faster reactions win", () => {
  const {state} = createMixMiniGame("mix-reflex", players, 100, () => 0);
  const first = state.cues[0];
  assert.equal(submitMixMiniMove(state, "ala", 0, 0, first.opens - 1), undefined);
  assert.equal(submitMixMiniMove(state, "ala", 0, 0, first.go - 1), true);
  assert.equal(submitMixMiniMove(state, "ala", 0, 0, first.go + 5), undefined);
  assert.equal(state.scores.ala, 0);
  assert.equal(submitMixMiniMove(state, "bartek", 0, 0, first.go + 250), true);
  const second = state.cues[1];
  submitMixMiniMove(state, "ala", 1, 0, second.go + 100);
  assert.equal(mixWinner(state, players), "ala");
});

test("falling tokens are shared, award positive and negative points, and expire", () => {
  const {state} = createMixMiniGame("mix-falling", players, 100, () => 0.5);
  const red = state.cues.findIndex(cue => cue.value < 0);
  const gold = state.cues.findIndex(cue => cue.value === 3);
  for (const uid of players) {
    assert.equal(submitMixMiniMove(state, uid, red, 0, state.cues[red].opens), true);
    assert.equal(submitMixMiniMove(state, uid, gold, 0, state.cues[gold].closes), undefined);
  }
  assert.equal(submitMixMiniMove(state, "ala", gold, 0, state.cues[gold].closes - 1), true);
  assert.deepEqual(state.scores, {ala:1, bartek:-2});
});

test("the target game scores only one move per wave and awards the Mix point automatically", () => {
  const game = createMixGame(players, 100);
  const ballot = {random:["mix-target"], mini:["mix-target"]};
  voteMix(game, players, "ala", "mini", ballot, 100);
  voteMix(game, players, "bartek", "mini", ballot, 100, () => 0);
  advanceMix(game, players, ballot, createMixMiniGame, game.phaseEndsAt);
  const child = game.roundGame;
  const first = child.cues[0];
  submitMixMiniMove(child, "ala", 0, first.slot, first.opens);
  submitMixMiniMove(child, "bartek", 0, (first.slot + 1) % 9, first.opens);
  assert.equal(submitMixMiniMove(child, "bartek", 0, first.slot, first.opens + 1), undefined);
  assert.deepEqual(child.scores, {ala:1, bartek:-1});
  assert.ok(game.phaseEndsAt > child.cues.at(-1).closes);
  advanceMix(game, players, ballot, createMixMiniGame, game.phaseEndsAt);
  assert.equal(game.roundResult.winner, "ala");
  assert.deepEqual(game.scores, {ala:1, bartek:0});
});
