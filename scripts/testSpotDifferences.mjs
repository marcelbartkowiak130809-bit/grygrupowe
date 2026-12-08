import assert from "node:assert/strict";
import { test } from "node:test";
import { differenceLevels, makeDifferencePair, sceneHeight, sceneWidth } from "../js/differenceScenes.js";
import { differenceAt } from "../js/spotDifferences.js";

test("all 24 pairs have four to six distinct, reachable difference markers", () => {
  const illustrations = new Set();
  for (const level of differenceLevels) {
    const {images, spots} = makeDifferencePair(level);
    assert.notEqual(images[0], images[1]);
    illustrations.add(images[0]);
    assert.equal(spots.length, 4 + level.variant);
    for (const [index,{x,y,r}] of spots.entries()) {
      assert.ok(x-r >= 0 && x+r < sceneWidth && y-r >= 0 && y+r < sceneHeight);
      assert.equal(differenceAt(spots,x,y), index);
    }
    assert.equal(differenceAt(spots,0,0), -1);
  }
  assert.equal(illustrations.size, 24);
});
