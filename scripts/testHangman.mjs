import assert from "node:assert/strict";
import test from "node:test";
import { hangmanCategories } from "../content/hangmanWords.js";
import { createHangmanGame, HangmanEngine, hangmanWordBank } from "../js/hangman.js";

test("a correct letter retains the turn and resets its clock", () => {
  const game = createHangmanGame(["ala", "ola"], { rounds:2, turnTime:20 });
  Object.assign(game, { word:"żaba", mask:["", "", "", ""], phaseEndsAt:Date.now()+1000 });
  const originalDeadline = game.phaseEndsAt;
  assert.equal(HangmanEngine.guess(game, "ala", "A"), undefined);
  assert.deepEqual(game.mask, ["", "a", "", "a"]);
  assert.equal(game.currentUid, "ala");
  assert.ok(game.phaseEndsAt >= originalDeadline + 18_000);
  assert.ok(HangmanEngine.guess(game, "ala", "a"));
  assert.equal(HangmanEngine.guess(game, "ala", "x"), undefined);
  assert.equal(game.currentUid, "ola");
  assert.equal(game.mistakes, 1);
  HangmanEngine.timeout(game);
  assert.equal(game.currentUid, "ala");
  HangmanEngine.guess(game, "ala", "ż");
  HangmanEngine.guess(game, "ala", "b");
  assert.equal(game.phase, "reveal");
  assert.equal(game.roundWinner, "ala");
  assert.equal(game.scores.ala, 4);
});

test("expanded banks draw playable, different words in every category", () => {
  assert.equal(hangmanCategories.length, 16);
  assert.ok(hangmanWordBank().length > 1900);
  for (const [category] of [...hangmanCategories, ["all"]]) {
    const game = createHangmanGame(["ala", "ola"], { category, rounds:12 });
    assert.equal(new Set(game.words).size, 12, category);
    for (const word of game.words) assert.match(word, /^[a-ząćęłńóśźż]{3,16}$/u);
  }
});
