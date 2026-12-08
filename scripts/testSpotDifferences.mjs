import assert from "node:assert/strict";
import { test } from "node:test";
import { differenceLevels, makeDifferencePair, sceneHeight, sceneWidth } from "../js/differenceScenes.js";
import { differenceAt, restoreDifferenceOrder } from "../js/spotDifferences.js";

test("all 60 pairs have four to six distinct, reachable difference markers", () => {
  const illustrations = new Set();
  for (const level of differenceLevels) {
    const {images, spots} = makeDifferencePair(level);
    assert.notEqual(images[0], images[1]);
    illustrations.add(images[0]);
    assert.ok(level.details.length >= 18);
    assert.ok((images[0].match(/<g transform=/g) || []).length >= 28);
    assert.equal(spots.length, 4 + level.variant);
    for (const [index,{x,y,r}] of spots.entries()) {
      assert.ok(x-r >= 0 && x+r < sceneWidth && y-r >= 0 && y+r < sceneHeight);
      assert.equal(differenceAt(spots,x,y), index);
      assert.ok(r < 16);
      for (const other of spots.slice(0,index)) assert.ok(Math.hypot(x-other.x,y-other.y)>r+other.r);
    }
    assert.equal(differenceAt(spots,0,0), -1);
  }
  assert.equal(illustrations.size, 60);
  assert.equal(new Set(differenceLevels.map(level=>level.location.name)).size, 20);
});

test("an existing run retains its order and gains all the new pairs", () => {
  const order = Array.from({length:24}, (_, index)=>23-index);
  const restored = restoreDifferenceOrder({order,round:23}, differenceLevels);
  assert.deepEqual(restored.slice(0,24).map(level=>level.id), order);
  assert.equal(restored[23].id, 0);
  assert.equal(new Set(restored.map(level=>level.id)).size, 60);
  assert.equal(restoreDifferenceOrder({order:[0,0],round:1}, differenceLevels), null);
});
