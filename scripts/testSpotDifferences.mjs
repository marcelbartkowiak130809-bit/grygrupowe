import assert from "node:assert/strict";
import { test } from "node:test";
import { differenceLevels, makeDifferencePair, sceneHeight, sceneWidth } from "../js/differenceScenes.js";
import { differenceAt, restoreDifferenceOrder } from "../js/spotDifferences.js";

test("all 100 pairs have four to six distinct, reachable difference markers", () => {
  const illustrations = new Set();
  for (const level of differenceLevels) {
    const {images, spots} = makeDifferencePair(level);
    assert.notEqual(images[0], images[1]);
    illustrations.add(images[0]);
    assert.ok(level.details.length >= 18);
    assert.ok((images[0].match(/<g transform=/g) || []).length >= 28);
    assert.equal(spots.length, 4 + Math.min(level.variant, 2));
    for (const [index,{x,y,r}] of spots.entries()) {
      assert.ok(x-r >= 0 && x+r < sceneWidth && y-r >= 0 && y+r < sceneHeight);
      assert.equal(differenceAt(spots,x,y), index);
      assert.ok(r < 16);
      for (const other of spots.slice(0,index)) assert.ok(Math.hypot(x-other.x,y-other.y)>r+other.r);
    }
    assert.equal(differenceAt(spots,0,0), -1);
  }
  assert.equal(illustrations.size, 100);
  assert.equal(new Set(differenceLevels.map(level=>level.location.name)).size, 30);
});

test("an existing run retains its order and gains all the new pairs", () => {
  const order = Array.from({length:60}, (_, index)=>59-index);
  const restored = restoreDifferenceOrder({order,round:59}, differenceLevels);
  assert.deepEqual(restored.slice(0,60).map(level=>level.id), order);
  assert.equal(restored[59].id, 0);
  assert.equal(new Set(restored.map(level=>level.id)).size, 100);
  assert.equal(restoreDifferenceOrder({order:[0,0],round:1}, differenceLevels), null);
});
