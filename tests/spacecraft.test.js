import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpacecraftData, spacecraftPose, flightWindows, createParticleSpacecraft, spacecraftModels, spacecraftFocus } from '../src/scene/particleSpacecraft.js';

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

test('reference pass reveals through depth, retains focus, then crosses behind the camera', () => {
  for (const [start, end] of flightWindows) {
    const at = t => spacecraftPose(start + t * (end - start));
    const depth = pose => pose.cameraZ - pose.shipZ;
    const arrival = at(0.1), reveal = at(0.4), body = at(0.7), exit = at(0.99);
    assert.ok(depth(arrival) > 100);
    assert.ok(spacecraftFocus(depth(arrival), arrival) < spacecraftFocus(depth(reveal), reveal));
    assert.equal(spacecraftFocus(depth(body), body), 1);
    assert.ok(depth(body) > 8);
    assert.ok(depth(exit) < -4, 'entire hull passes beyond near plane before window ends');
    assert.equal(spacecraftFocus(depth(exit), exit), 0);
    assert.ok(at(0.48).fov > arrival.fov + 10, 'projection changes independently of world camera');
    assert.ok(at(0.86).fov < at(0.48).fov - 10);
    assert.ok(Math.abs(body.yaw - arrival.yaw) > 0.6);
  }
});

test('reverse scroll and direct jumps recover continuous transforms and focus', () => {
  for (const compact of [false, true]) {
    const forward = Array.from({ length: 5001 }, (_, i) => spacecraftPose(i / 5000, compact));
    for (let i = 5000; i >= 0; i--) {
      assert.deepEqual(spacecraftPose(i / 5000, compact), forward[i]);
      for (const value of Object.values(forward[i])) assert.ok(Number.isFinite(value));
      if (i && forward[i].opacity > 0 && forward[i - 1].opacity > 0) {
        for (const key of ['yaw', 'pitch', 'roll', 'wrapperYaw', 'wrapperRoll', 'cameraZ', 'focusNear']) {
          assert.ok(Math.abs(forward[i][key] - forward[i - 1][key]) < 0.04, key);
        }
      }
    }
  }
});

test('reduced motion holds a static focused hull; both models remain in the chapter sequence', () => {
  assert.deepEqual(spacecraftPose(0.1, false, true), spacecraftPose(0.6, false, true));
  const fixed = spacecraftPose(0.5, true, true);
  assert.equal(spacecraftFocus(fixed.cameraZ - fixed.shipZ, fixed), 1);
  assert.deepEqual(flightWindows.map(([a,b]) => spacecraftPose((a+b)/2).model), [0,1,0]);
});

test('focus fades near and far hull regions separately without changing geometry', () => {
  const pose = spacecraftPose(0.015 + 0.285 * 0.9);
  assert.equal(spacecraftFocus(0, pose), 0);
  assert.equal(spacecraftFocus(15, pose), 1);
  assert.equal(spacecraftFocus(300, pose), 0);
  assert.ok(spacecraftFocus(4, pose) < spacecraftFocus(8, pose));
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
  const vertices = ship.group.children[1].geometry.attributes.position.array.slice();
  for (const progress of [0.4, 0.5, 0.58, 0.6, 0.4]) {
    ship.update(spacecraftPose(progress), 1.44, 1);
  }
  assert.deepEqual(ship.group.children[1].geometry.attributes.position.array, vertices);
  assert.equal(ship.group.children[1].geometry.attributes.aScatter, undefined);
  assert.ok(!ship.material.vertexShader.includes('aScatter'));
  assert.ok(ship.material.vertexShader.includes('modelViewMatrix * vec4(position, 1.0)'));
  const wide = ship.material.uniforms.shipProjection.value.clone();
  ship.update(spacecraftPose(0.4), 0.46, 2);
  assert.notDeepEqual(ship.material.uniforms.shipProjection.value, wide);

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

 test('nose faces the viewer throughout the close approach and depth fade', () => {
  for (const [a, b] of flightWindows) for (const t of [0.64, 0.75, 0.86, 0.92, 0.98]) {
    const pose = spacecraftPose(a + (b-a)*t);
    const inner = new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.pitch, pose.yaw, pose.roll, 'ZXY'));
    const outer = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, pose.wrapperYaw, pose.wrapperRoll, 'ZXY'));
    const nose = new THREE.Vector3(0,0,-1).applyQuaternion(inner).applyQuaternion(outer);
    assert.ok(nose.dot(new THREE.Vector3(0,0,1)) > 0.999, 'nose must point toward camera, not sideways or away');
    assert.ok(Math.abs(pose.x) < 0.001 && Math.abs(pose.y) < 0.001);
  }
});
