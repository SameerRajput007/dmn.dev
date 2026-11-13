import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpacecraftData, spacecraftPose } from '../src/scene/particleSpacecraft.js';

test('surface samples are finite, reproducible and have a bounded hull silhouette', () => {
  const a = createSpacecraftData(42000);
  const b = createSpacecraftData(42000);
  assert.deepEqual(a, b);
  for (let i = 0; i < a.position.length; i += 3) {
    assert.ok(Math.abs(a.position[i]) <= 1.82);
    assert.ok(Math.abs(a.position[i + 1]) <= 0.80);
    assert.ok(Math.abs(a.position[i + 2]) <= 2.66);
  }
  for (const values of Object.values(a)) assert.ok(values.every(Number.isFinite));
});

test('forward, reverse and direct scroll give identical poses without discontinuities', () => {
  for (const compact of [false, true]) {
    const forward = Array.from({ length: 1001 }, (_, i) => spacecraftPose(i / 1000, compact));
    for (let i = 1000; i >= 0; i--) {
      assert.deepEqual(spacecraftPose(i / 1000, compact), forward[i]);
      for (const [key, value] of Object.entries(forward[i])) {
        assert.ok(Number.isFinite(value));
        if (i) assert.ok(Math.abs(value - forward[i - 1][key]) < 0.03, key);
      }
    }
  }
  assert.equal(spacecraftPose(0.4).scatter, 0);
  assert.equal(spacecraftPose(1).opacity, 0);
});

test('reduced motion holds a formed ship without scrolling translation or rotation', () => {
  assert.deepEqual(spacecraftPose(0.1, false, true), spacecraftPose(0.6, false, true));
  assert.equal(spacecraftPose(0.5, true, true).scatter, 0);
});
