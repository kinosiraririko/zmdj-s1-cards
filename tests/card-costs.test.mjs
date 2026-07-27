import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const cards = JSON.parse(
  await readFile(new URL("../app/data/cards.json", import.meta.url), "utf8"),
);

test("all regular cards have an audited cost", () => {
  for (const card of cards) {
    if (card.type === "统帅" || card.type === "兵法") {
      assert.equal(card.cost, null, `${card.name} should not have a cost`);
    } else {
      assert.ok(
        Number.isInteger(card.cost) && card.cost >= 1 && card.cost <= 8,
        `${card.name} has an invalid cost`,
      );
    }
  }
});

test("alternate art cards have consistent costs", () => {
  const costsByName = new Map();
  for (const card of cards.filter((item) => item.cost !== null)) {
    const knownCost = costsByName.get(card.name);
    if (knownCost === undefined) {
      costsByName.set(card.name, card.cost);
    } else {
      assert.equal(card.cost, knownCost, `${card.name} has inconsistent costs`);
    }
  }
});

test("reported cost regressions stay corrected", () => {
  for (const name of ["奔战万里·吴懿", "将门虎女·关银屏"]) {
    const matchingCards = cards.filter((card) => card.name === name);
    assert.ok(matchingCards.length > 0, `${name} is missing`);
    assert.ok(
      matchingCards.every((card) => card.cost === 2),
      `${name} should be 2 cost`,
    );
  }
});

test("all card images use the cleaned WebP library", async () => {
  assert.equal(cards.length, 300);
  for (const card of cards) {
    assert.match(card.image, /^\/cards\/.+\.webp$/);
    await access(new URL(`../public${card.image}`, import.meta.url));
  }
});
