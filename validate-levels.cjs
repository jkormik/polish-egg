"use strict";

const assert = require("node:assert/strict");
global.window = {};
require("./levels.js");

const levels = window.POLISH_EGG_LEVELS;
assert.equal(levels.length, 20, "The game must contain exactly 20 levels");
assert.equal(new Set(levels.map((level) => level.name)).size, 20, "Level names must be unique");

for (const [index, level] of levels.entries()) {
  const label = `Level ${index + 1}`;
  assert.ok(level.width >= 1400, `${label}: world is too short`);
  assert.ok(level.ledges.length >= 8, `${label}: not enough ledges`);
  assert.ok(level.ledges[level.lampPlatform], `${label}: lamp platform is missing`);

  let previousGapEnd = -40;
  for (const [left, right] of level.gaps) {
    assert.ok(left > previousGapEnd && right > left, `${label}: invalid gap order`);
    assert.ok(right - left <= 60, `${label}: ground gap is too wide`);
    previousGapEnd = right;
  }

  const [firstX, firstY] = level.ledges[0];
  assert.ok(firstX > 60, `${label}: first ledge must be ahead of the spawn`);
  assert.ok(firstY >= 178 && firstY <= 198, `${label}: first ledge is not reachable from the floor`);

  for (let i = 1; i < level.ledges.length; i += 1) {
    const [previousX, previousY, previousWidth] = level.ledges[i - 1];
    const [nextX, nextY] = level.ledges[i];
    const horizontalGap = nextX - (previousX + previousWidth);
    const upwardStep = previousY - nextY;
    assert.ok(horizontalGap <= 55, `${label}: ledge jump ${i} is too wide (${horizontalGap}px)`);
    assert.ok(upwardStep <= 40, `${label}: ledge jump ${i} is too high (${upwardStep}px)`);
    assert.ok(nextY >= 80 && nextY <= 198, `${label}: ledge ${i} is outside the playable height`);
  }

  const doorX = level.doorX ?? level.width - 110;
  assert.ok(doorX > level.ledges[level.lampPlatform][0], `${label}: exit must follow the lamp`);
  assert.ok(doorX + 32 <= level.width, `${label}: exit is outside the world`);
  assert.ok(!level.gaps.some(([left, right]) => doorX + 16 > left && doorX + 16 < right), `${label}: exit is above a pit`);
}

console.log("OK: 20 levels; names, gaps, jumps, lamps and exits validated.");
