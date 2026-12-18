import test from "node:test";
import assert from "node:assert/strict";
import { drawLocalLuckySpin, luckySpinStatus, luckyWheelTarget, REWARD_ORDER } from "../js/luckySpin.js";

test("the second spin uses the same reset time and the limit applies until that time", () => {
  const profile = {gamePasses:{"double-lucky-spin":{level:1}}};
  const now=Date.now();
  const first=drawLocalLuckySpin(profile,now);
  const second=drawLocalLuckySpin(first.profile,now+600000);
  assert.equal(first.spinsRemaining,1);
  assert.equal(second.spinsUsed,2);
  assert.equal(second.nextSpinAt,first.nextSpinAt);
  assert.equal(drawLocalLuckySpin(second.profile,now+600001).ok,false);
  assert.equal(luckySpinStatus(second.profile,second.nextSpinAt).spinsRemaining,2);
  const single=drawLocalLuckySpin({},now);
  assert.equal(drawLocalLuckySpin(single.profile,now+1).ok,false);
});

test("every pair of rewards turns the wheel forward by at least six revolutions", () => {
  const segment=360/REWARD_ORDER.length;
  for (const [firstIndex] of REWARD_ORDER.entries()) {
    const first=luckyWheelTarget(0,firstIndex);
    for(const [secondIndex] of REWARD_ORDER.entries()){
      const second=luckyWheelTarget(first,secondIndex);
      assert.ok(second-first>=2160 && second-first<2520);
      assert.equal(second%360,360-(secondIndex+.5)*segment);
    }
  }
});
