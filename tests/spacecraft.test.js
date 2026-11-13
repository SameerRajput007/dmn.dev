import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpacecraftData, spacecraftPose, flightWindows } from '../src/scene/particleSpacecraft.js';

test('jet surface is reproducible, finite and has wings, cockpit and pointed nose', () => {
  const a = createSpacecraftData(60000);
  assert.deepEqual(a, createSpacecraftData(60000));
  let wings = 0, cockpit = 0, nose = 0;
  for (let i = 0; i < a.position.length; i += 3) {
    const [x, y, z] = a.position.subarray(i, i + 3);
    assert.ok(Math.abs(x) <= 2.96 && y >= -0.5 && y <= 1.19 && Math.abs(z) <= 3.61);
    if (Math.abs(x) > 1.3) wings++;
    if (y > 0.45 && z < 0.35) cockpit++;
    if (z < -3.3 && Math.abs(x) < 0.15) nose++;
  }
  assert.ok(wings > 5000 && cockpit > 1000 && nose > 100);
  for (const values of Object.values(a)) assert.ok(values.every(Number.isFinite));
});

test('each flight forms, approaches by more than 25x, then breaks up before disappearing', () => {
  for (const [start, end] of flightWindows) {
    const at = t => spacecraftPose(start + t * (end - start));
    assert.ok(at(0.08).formation < 0.3);
    assert.equal(at(0.4).formation, 1);
    assert.ok(at(0.02).distance / at(0.90).distance > 25);
    assert.equal(at(0.70).breakup, 0);
    assert.ok(at(0.90).breakup > 0.1 && at(0.90).opacity > 0.9);
    assert.ok(at(0.98).opacity < 0.25);
    assert.ok(at(1).opacity < 0.001);
    assert.ok(at(0.68).yaw < at(0.15).yaw - 0.6);
  }
});

test('reverse scroll and direct jumps recover the same flight with smooth visible movement', () => {
  for (const compact of [false, true]) {
    const forward = Array.from({ length: 5001 }, (_, i) => spacecraftPose(i / 5000, compact));
    for (let i = 5000; i >= 0; i--) {
      assert.deepEqual(spacecraftPose(i / 5000, compact), forward[i]);
      for (const value of Object.values(forward[i])) assert.ok(Number.isFinite(value));
      if (i && forward[i].opacity > 0.01 && forward[i - 1].opacity > 0.01) {
        for (const key of ['x', 'y', 'yaw', 'pitch', 'roll', 'breakup', 'formation', 'opacity']) {
          assert.ok(Math.abs(forward[i][key] - forward[i - 1][key]) < 0.04, key);
        }
      }
    }
  }
});

test('reduced motion holds the jet still and fully formed without fly-by or breakup', () => {
  assert.deepEqual(spacecraftPose(0.1, false, true), spacecraftPose(0.6, false, true));
  assert.equal(spacecraftPose(0.5, true, true).formation, 1);
  assert.equal(spacecraftPose(0.5, true, true).breakup, 0);
});
