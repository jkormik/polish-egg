"use strict";

const assert = require("node:assert/strict");
global.window = {};
require("./levels.js");

const levels = window.POLISH_EGG_LEVELS;
assert.equal(levels.length, 20, "The game must contain exactly 20 levels");
assert.equal(new Set(levels.map((level) => level.name)).size, 20, "Level names must be unique");

// The first level must keep its original geometry.
assert.deepEqual(levels[0].gaps, [[260, 310], [580, 630], [880, 935]]);
assert.deepEqual(levels[0].ledges, [[160, 194, 100], [310, 166, 100], [450, 194, 105], [605, 164, 105], [765, 194, 100], [915, 164, 95], [1040, 134, 175], [1250, 190, 75]]);
assert.equal(levels[0].lampOffset, 78);

function horizontalGap(a, b) {
  if (b[0] >= a[0] + a[2]) return b[0] - (a[0] + a[2]);
  if (a[0] >= b[0] + b[2]) return a[0] - (b[0] + b[2]);
  return 0;
}

function validateJump(level, fromIndex, toIndex, label) {
  const from = level.ledges[fromIndex];
  const to = level.ledges[toIndex];
  const gap = horizontalGap(from, to);
  const rise = from[1] - to[1];
  assert.ok(gap <= 55, `${label}: horizontal jump is too wide (${gap}px)`);
  assert.ok(rise <= 40, `${label}: upward jump is too high (${rise}px)`);
}

function isAboveGap(x, gaps) {
  return gaps.some(([left, right]) => x > left && x < right);
}

for (const [index, level] of levels.entries()) {
  const label = `Level ${index + 1}`;
  assert.ok(level.width >= 1200, `${label}: world is too short`);
  assert.ok(level.ledges.length >= 5, `${label}: not enough ledges`);
  assert.ok(level.ledges[level.lampPlatform], `${label}: lamp platform is missing`);

  let previousGapEnd = -40;
  for (const [left, right] of level.gaps) {
    assert.ok(left > previousGapEnd && right > left, `${label}: invalid gap order`);
    assert.ok(right - left <= 60, `${label}: ground gap is too wide`);
    previousGapEnd = right;
  }

  for (const [ledgeIndex, ledge] of level.ledges.entries()) {
    assert.ok(ledge[0] >= 0 && ledge[0] + ledge[2] <= level.width, `${label}: ledge ${ledgeIndex} is outside the world`);
    assert.ok(ledge[1] >= 80 && ledge[1] <= 198, `${label}: ledge ${ledgeIndex} is outside the playable height`);
  }

  const route = level.route ?? level.ledges.map((_, ledgeIndex) => ledgeIndex).slice(0, level.lampPlatform + 1);
  const exitRoute = level.exitRoute ?? [];
  assert.equal(route.at(-1), level.lampPlatform, `${label}: route must finish at the lamp`);
  assert.ok(route.every((ledgeIndex) => level.ledges[ledgeIndex]), `${label}: route has an invalid ledge`);
  assert.ok(exitRoute.every((ledgeIndex) => level.ledges[ledgeIndex]), `${label}: exit route has an invalid ledge`);

  let previousLedge = level.spawnPlatform;
  for (const ledgeIndex of route) {
    if (previousLedge !== undefined && previousLedge !== ledgeIndex) {
      validateJump(level, previousLedge, ledgeIndex, `${label}: lamp route`);
    }
    previousLedge = ledgeIndex;
  }

  if (level.spawnPlatform === undefined) {
    assert.ok(level.ledges[route[0]][1] >= 178, `${label}: first ledge is not reachable from the floor`);
  }

  previousLedge = level.lampPlatform;
  for (const ledgeIndex of exitRoute) {
    if (previousLedge !== ledgeIndex) validateJump(level, previousLedge, ledgeIndex, `${label}: exit route`);
    previousLedge = ledgeIndex;
  }

  const lampPlatform = level.ledges[level.lampPlatform];
  const lampOffset = level.lampOffset ?? lampPlatform[2] / 2 - 9;
  assert.ok(lampOffset >= 0 && lampOffset + 18 <= lampPlatform[2], `${label}: lamp is outside its platform`);

  if (level.doorPlatform !== undefined) {
    const exitPlatform = level.ledges[level.doorPlatform];
    assert.ok(exitPlatform, `${label}: door platform is missing`);
    assert.equal(exitRoute.at(-1), level.doorPlatform, `${label}: exit route must finish at the door`);
    const doorOffset = level.doorOffset ?? (exitPlatform[2] - 32) / 2;
    assert.ok(doorOffset >= 0 && doorOffset + 32 <= exitPlatform[2], `${label}: door is outside its platform`);
  } else {
    const doorX = level.doorX ?? level.width - 110;
    assert.ok(doorX >= 0 && doorX + 32 <= level.width, `${label}: door is outside the world`);
    assert.ok(!isAboveGap(doorX + 16, level.gaps), `${label}: floor door is above a pit`);
  }

  const spawn = level.spawn ?? 62;
  if (level.spawnPlatform === undefined) {
    assert.ok(!isAboveGap(spawn + 6, level.gaps), `${label}: player spawns above a pit`);
  } else {
    const platform = level.ledges[level.spawnPlatform];
    assert.ok(platform, `${label}: spawn platform is missing`);
    assert.ok(spawn >= platform[0] && spawn + 12 <= platform[0] + platform[2], `${label}: player spawn is outside its platform`);
  }

  const bossX = level.bossX ?? 20;
  if (level.bossPlatform === undefined) {
    assert.ok(!isAboveGap(bossX + 6, level.gaps), `${label}: boss spawns above a pit`);
  }
}

console.log("OK: 20 levels; original level, routes, return jumps, spawns, lamps and exits validated.");
