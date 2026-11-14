import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpacecraftData, spacecraftPose, flightWindows, createParticleSpacecraft, spacecraftModels } from '../src/scene/particleSpacecraft.js';

const surfaces = Object.fromEntries(spacecraftModels.map(name => {
  const bytes = readFileSync(`public/models/spacecraft/${name}.bin`);
  return [name, new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))];
}));

test('both approved model surfaces are finite, intact and preserve their different silhouettes', () => {
  const manifest = JSON.parse(readFileSync('public/models/spacecraft/manifest.json', 'utf8'));
  for (const model of manifest.models) {
    const bytes = readFileSync(`public/models/spacecraft/${model.file}`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), model.sha256);
    const a = createSpacecraftData(surfaces[model.id]);
    assert.deepEqual(a, createSpacecraftData(surfaces[model.id]));
    for (const values of Object.values(a)) assert.ok(values.every(Number.isFinite));
    assert.equal(a.position.length, 180000);
    assert.deepEqual(createSpacecraftData(surfaces[model.id], 24000).position, a.position.slice(0, 72000));
  }
  const noseCenter = data => {
    let n = 0;
    for (let i = 0; i < data.length; i += 3) if (data[i + 2] < -1.8 && Math.abs(data[i]) < 0.4) n++;
    return n;
  };
  assert.equal(noseCenter(surfaces.capital), 0, 'capital ship must retain its open front channel');
  assert.ok(noseCenter(surfaces.fighter) > 500, 'fighter has a central nose');
  assert.throws(() => createSpacecraftData(new Float32Array(3)));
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
    assert.ok(Math.abs(at(0.68).yaw - at(0.15).yaw) > 0.6);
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

test('each section has a different trajectory and both spacecraft are used', () => {
  const middle = flightWindows.map(([a, b]) => spacecraftPose(a + (b - a) * 0.52));
  assert.deepEqual(middle.map(p => p.model), [0, 1, 0]);
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
    const difference = ['x', 'y', 'yaw', 'roll'].reduce((sum, key) => sum + Math.abs(middle[a][key] - middle[b][key]), 0);
    assert.ok(difference > 0.8, 'routes must differ visibly, not just restart the same path');
  }
});

test('runtime renders only particles and selects the requested loaded model', async t => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => {
    const name = url.includes('capital') ? 'capital' : 'fighter';
    return new Response(surfaces[name].buffer.slice(0));
  };
  t.after(() => { globalThis.fetch = original; });
  const ship = createParticleSpacecraft(false);
  ship.select(1); // Direct navigation before assets finish loading.
  assert.ok((await ship.ready).every(result => result.status === 'fulfilled'));
  assert.ok(ship.group.children.every(child => child instanceof THREE.Points && !child.isMesh));
  assert.equal(ship.group.children[0].visible, false);
  assert.equal(ship.group.children[1].visible, true);
  ship.select(0);
  assert.equal(ship.group.children[0].visible, true);
  assert.equal(ship.group.children[1].visible, false);
  ship.group.children.forEach(child => child.geometry.dispose());
  ship.material.dispose();
});

test('missing surface hides that model without rejecting scene initialization', async t => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('', { status: 404 });
  t.after(() => { globalThis.fetch = original; });
  const ship = createParticleSpacecraft(true);
  assert.ok((await ship.ready).every(result => result.status === 'rejected'));
  assert.ok(ship.group.children.every(child => !child.visible));
  ship.group.children.forEach(child => child.geometry.dispose());
  ship.material.dispose();
});

test('late downloads cannot attach geometry after disposal', async t => {
  const original = globalThis.fetch;
  const resolve = [];
  globalThis.fetch = () => new Promise(done => resolve.push(done));
  t.after(() => { globalThis.fetch = original; });
  const ship = createParticleSpacecraft(true);
  ship.cancelLoading();
  resolve.forEach(done => done(new Response(surfaces.capital.buffer.slice(0))));
  await ship.ready;
  assert.ok(ship.group.children.every(child => !child.geometry.attributes.position));
  ship.group.children.forEach(child => child.geometry.dispose());
  ship.material.dispose();
});
