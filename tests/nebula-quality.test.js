import test from "node:test";
import assert from "node:assert/strict";
import { createNebulaQuality } from "../src/scene/nebula/nebulaQuality.js";

test("isolated stalls and suspended frames keep native quality", () => {
  const quality = createNebulaQuality(false);
  for (const sample of [16.7, 78, 250, 16.6]) assert.equal(quality.sample(sample), 1);
  assert.equal(quality.profile, "High");
});

test("sustained overload reduces resolution gradually and recovery requires headroom", () => {
  const quality = createNebulaQuality(false);
  let previous = 1;
  for (let i = 0; i < 75; i++) {
    const scale = quality.sample(25);
    assert.ok(Math.abs(previous - scale) < 0.0051);
    previous = scale;
  }
  assert.equal(quality.profile, "Low");
  for (let i = 0; i < 60; i++) quality.sample(14);
  assert.equal(quality.profile, "Low");
  for (let i = 0; i < 1040; i++) quality.sample(12);
  assert.equal(quality.profile, "Ultra");
});

test("mobile starts at its existing resolution and returns to it after a constrained period", () => {
  const quality = createNebulaQuality(true);
  assert.equal(quality.sample(33.3), 1);
  for (let i = 0; i < 72; i++) quality.sample(44);
  assert.equal(quality.profile, "Low");
  quality.reset();
  assert.ok(quality.sample(33.3) < 1);
  for (let i = 0; i < 205; i++) quality.sample(27);
  assert.equal(quality.profile, "Balanced");
});
