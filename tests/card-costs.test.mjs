import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const cards = JSON.parse(
  await readFile(new URL("../app/data/cards.json", import.meta.url), "utf8"),
);

function readUint24LE(buffer, offset) {
  return buffer[offset] | (buffer[offset + 1] << 8) | (buffer[offset + 2] << 16);
}

function readWebpSize(buffer) {
  assert.equal(buffer.toString("ascii", 0, 4), "RIFF");
  assert.equal(buffer.toString("ascii", 8, 12), "WEBP");

  for (let offset = 12; offset + 8 <= buffer.length; ) {
    const type = buffer.toString("ascii", offset, offset + 4);
    const length = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === "VP8X") {
      return {
        width: readUint24LE(buffer, data + 4) + 1,
        height: readUint24LE(buffer, data + 7) + 1,
      };
    }
    offset = data + length + (length % 2);
  }
  throw new Error("WebP canvas size chunk is missing");
}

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

test("alternate art cards have consistent types", () => {
  const typesByName = new Map();
  for (const card of cards) {
    const knownType = typesByName.get(card.name);
    if (knownType === undefined) {
      typesByName.set(card.name, card.type);
    } else {
      assert.equal(card.type, knownType, `${card.name} has inconsistent types`);
    }
  }
});

test("card colors match their image library folders", () => {
  for (const card of cards) {
    const folder = card.image.match(/^\/cards\/([^/]+)\//)?.[1];
    assert.equal(folder, card.color, `${card.name} is filed under the wrong color`);
  }
});

test("card type totals match the audited image library", () => {
  const totals = Object.fromEntries(
    Object.entries(Object.groupBy(cards, (card) => card.type)).map(
      ([type, matchingCards]) => [type, matchingCards.length],
    ),
  );
  assert.deepEqual(totals, {
    角色: 179,
    装备: 21,
    阵略: 12,
    锦囊: 58,
    兵法: 6,
    统帅: 24,
  });
});

test("card type regressions stay corrected", () => {
  const expectedByImage = new Map([
    ["/cards/林/005_马失前蹄.webp", "锦囊"],
    ["/cards/山/004_回马枪.webp", "锦囊"],
    ["/cards/雷/004_雷轰电掣.webp", "锦囊"],
    ["/cards/雷/012_三足鼎立.webp", "锦囊"],
    ["/cards/雷/039_虎豹良驹.webp", "装备"],
    ["/cards/雷/047_骏马.webp", "装备"],
    ["/cards/阴/046_马跃檀溪的卢口.webp", "装备"],
    ["/cards/山/027_臂甲.webp", "装备"],
    ["/cards/山/037_汉官印.webp", "装备"],
    ["/cards/火/018_踏焰嘶风·赤兔.webp", "装备"],
    ["/cards/火/032_丹书铁券.webp", "装备"],
    ["/cards/林/013_讨董文.webp", "装备"],
    ["/cards/林/019_围剿.webp", "锦囊"],
    ["/cards/林/043_练兵.webp", "锦囊"],
    ["/cards/林/046_马失前蹄_2.webp", "锦囊"],
    ["/cards/风/024_战马.webp", "装备"],
  ]);

  for (const [image, expectedType] of expectedByImage) {
    const card = cards.find((item) => item.image === image);
    assert.ok(card, `${image} is missing`);
    assert.equal(card.type, expectedType, `${card.name} has the wrong type`);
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
    const imageUrl = new URL(`../public${card.image}`, import.meta.url);
    await access(imageUrl);
    assert.deepEqual(readWebpSize(await readFile(imageUrl)), {
      width: 516,
      height: 723,
    });
  }
});
