import test from "node:test";
import assert from "node:assert/strict";
import { cosmeticCatalog, cosmeticPreview, cosmeticSelection, equipCosmeticPatch, getShopRotation } from "../js/cosmetics.js";
import { resultPlayerMiniHtml } from "../js/utils.js";

test("every cosmetic can be equipped in its own slot and restored to the default", () => {
  const defaults = new Map(cosmeticCatalog.map(item => [item.type, cosmeticSelection({}, item.type)]));
  assert.equal(new Set(cosmeticCatalog.map(item => item.id)).size, cosmeticCatalog.length);

  for (const item of cosmeticCatalog) {
    const { id, type } = item;
    const profile = { ownedCosmetics:{ [id]:true } };
    const defaultId = defaults.get(type);
    const patch = equipCosmeticPatch(profile, id);
    assert.ok(patch, id);
    assert.equal(cosmeticSelection({ ...profile, ...patch }, type), id);
    assert.equal(cosmeticSelection(equipCosmeticPatch(profile, defaultId), type), defaultId, id);
    assert.match(cosmeticPreview(item), new RegExp(id));
    if (id !== defaultId) assert.equal(equipCosmeticPatch({}, id), null, id);
  }
  assert.equal(cosmeticSelection({ selectedBoardMemorySkin:"xmasLudo" }, "board-memory"), "defaultMemoryBoard");
  assert.deepEqual(equipCosmeticPatch({}, "defaultLose"), { selectedLoseAnimation:"" });
});

test("result effects use the correct outcome and preserve the player's portrait and nick", () => {
  const profile = { nick:"Łucja", avatarImage:"data:image/png;base64,AAAA", selectedWinAnimation:"winCrown", selectedLoseAnimation:"losePixelBreak" };
  const lost = resultPlayerMiniHtml(profile, "lose");
  assert.match(lost, /avatar-pixel-portrait/);
  assert.match(lost, /--portrait:url\(&quot;data:image\/png/);
  assert.doesNotMatch(lost, /winCrown/);
  assert.doesNotMatch(resultPlayerMiniHtml(profile, "win"), /losePixelBreak|avatar-pixel-portrait/);
  assert.doesNotMatch(resultPlayerMiniHtml(profile, "static"), /winCrown|losePixelBreak/);

  const letters = resultPlayerMiniHtml({ ...profile, selectedLoseAnimation:"loseLetters" }, "lose");
  assert.equal([...letters.matchAll(/class="fx-letter"[^>]+>(.*?)<\/span>/g)].map(match => match[1]).join(""), profile.nick);
});

test("the premium rotation advances independently across the regular rotation boundary", () => {
  const regularCount = cosmeticCatalog.filter(item => item.price > 0 && !item.exclusive && !item.premiumShop).length;
  const premiumCount = cosmeticCatalog.filter(item => item.premiumShop).length;
  const slot = 15 * 60 * 1000;
  const premium = n => getShopRotation(n * slot, { premium:true }).premiumItems.map(item => item.id);
  for (let i = regularCount - 1; i < regularCount + premiumCount; i += 1) {
    assert.equal(new Set(premium(i)).size, 3);
    assert.deepEqual(premium(i), premium(i + premiumCount));
  }
});
