import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { createArmada, createInspectionHull, fleet } from "../src/scene/hiddenJourney/armada.js";
import { createArmadaFlight } from "../src/scene/hiddenJourney/armadaFlight.js";

test("Armada has twenty batched hulls across six classes with a shared material", () => {
  const scene = new THREE.Scene();
  const armada = createArmada(scene, true);
  const camera = new THREE.PerspectiveCamera(55, 390 / 844, 0.1, 1750);
  armada.update(1, 0, camera);
  const counts = {};
  for (const [kind] of fleet) counts[kind] = (counts[kind] || 0) + 1;
  assert.deepEqual(counts, { flagship: 1, capital: 3, battleship: 4, interceptor: 6, fighter: 4, transport: 2 });
  assert.equal(scene.children.length, 20);
  assert.equal(new Set(scene.children.map((ship) => ship.position.z)).size > 8, true);
  assert.equal(new Set(scene.children.map((ship) => ship.material)).size, 1);
  for (const ship of scene.children) {
    assert.ok(ship.isMesh && ship.visible);
    assert.ok(ship.geometry.getAttribute("position").count > 1000);
    ship.geometry.dispose();
  }
  armada.update(0, 0, camera);
  assert.ok(scene.children.every((ship) => !ship.visible));
  scene.children[0].material.dispose();
});

test("reverse from the mobile fleet overview restores the earlier field of view", () => {
  const camera = new THREE.PerspectiveCamera(55, 390 / 844, 0.1, 1750);
  const fly = createArmadaFlight();
  fly(camera, 1);
  assert.ok(camera.fov > 55);
  camera.position.set(3, 5, -697);
  const before = camera.position.clone();
  fly(camera, 0);
  assert.equal(camera.fov, 55);
  assert.ok(camera.position.equals(before));
});

test("the twenty noses face the viewer and projected hulls fill six layouts without clipping", () => {
  const point = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const toward = new THREE.Vector3();

  for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844], [375, 812], [768, 1024], [2560, 1080]]) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1750);
    camera.position.z = -697;
    camera.lookAt(0, 0, -750);
    createArmadaFlight()(camera, 1);
    camera.updateMatrixWorld();
    createArmada(scene, width < 768).update(1, 0, camera);
    scene.updateMatrixWorld();
    const fleetBounds = new THREE.Box3();

    for (const hull of scene.children) {
      forward.set(0, 0, hull.name === "armada-flagship-1" ? 1 : -1).applyQuaternion(hull.quaternion);
      toward.subVectors(camera.position, hull.position).normalize();
      assert.ok(forward.dot(toward) > 0.98, hull.name);
      const bounds = new THREE.Box3();
      const positions = hull.geometry.getAttribute("position");
      for (let i = 0; i < positions.count; i++) {
        bounds.expandByPoint(point.fromBufferAttribute(positions, i).applyMatrix4(hull.matrixWorld).project(camera));
      }
      assert.ok(bounds.min.x > -1 && bounds.max.x < 1 && bounds.min.y > -1 && bounds.max.y < 1,
        `${hull.name} clips at ${width} × ${height}`);
      fleetBounds.union(bounds);
      hull.geometry.dispose();
    }
    scene.children[0].material.dispose();
    assert.ok(fleetBounds.max.x - fleetBounds.min.x > 1.75);
    assert.ok(fleetBounds.max.y - fleetBounds.min.y > 1.50);
  }
});


test("inspection detail is generated independently for each approved hull", () => {
  const scene = new THREE.Scene();
  const { hulls } = createArmada(scene, false);
  for (const [index, hull] of hulls.entries()) {
    const detail = createInspectionHull(index);
    assert.ok(detail.attributes.position.count > hull.geometry.attributes.position.count);
    assert.equal(detail.attributes.color.count, detail.attributes.position.count);
    assert.equal(detail.attributes.plating.count, detail.attributes.position.count);
    detail.dispose();
    hull.geometry.dispose();
  }
  hulls[0].material.dispose();
});
