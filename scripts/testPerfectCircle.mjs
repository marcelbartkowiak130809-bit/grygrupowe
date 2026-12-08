import assert from "node:assert/strict";
import { test } from "node:test";
import { scoreCircle } from "../js/perfectCircle.js";

const ellipse = (rx, ry, laps = 1, cx = 160) => Array.from({ length:121 }, (_, i) => {
  const angle = i * Math.PI * 2 * laps / 120;
  return [cx + rx * Math.cos(angle), 160 + ry * Math.sin(angle)];
});

test("full circles score the same in both directions and at different sizes", () => {
  assert.equal(scoreCircle(ellipse(70, 70)).score, 100);
  assert.equal(scoreCircle(ellipse(125, 125, -1)).score, 100);
});

test("open arcs, uneven radii and extra laps reduce the score", () => {
  assert.ok(scoreCircle(ellipse(100, 100, .75)).score < 65);
  assert.ok(scoreCircle(ellipse(100, 55)).score < 85);
  assert.ok(scoreCircle(ellipse(90, 90, 1, 200)).score < 65);
  assert.equal(scoreCircle(ellipse(100, 100, 2)).score, 0);
});

test("short marks and tiny circles are not scored", () => {
  assert.equal(scoreCircle([]), null);
  assert.equal(scoreCircle([[140, 140], [176, 175]]), null);
  assert.equal(scoreCircle(ellipse(10, 10)), null);
});
