import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";

// Blender-authored Armada spacecraft. Axis convention (verified against the Blender glTF exporter):
// flagship ring end = +Z, engines = -Z; interceptor nose = -Z, engines = +Z. Matches armada.js.
const base = import.meta.env?.BASE_URL ?? "/";
const url = (name) => `${base}models/armada/${name}.glb`;

const MODELS = {
  flagship: { inspect: url("flagship_lod2"), medium: url("flagship_lod1"), fleet: url("flagship_lod0") },
  interceptor: { inspect: url("interceptor_lod2"), medium: url("interceptor_lod1"), fleet: url("interceptor_lod0") },
};

// Close-up navigation presets, authored in Blender coordinates (x, y, z) of the source model.
// `dir` points from the target toward the camera; `distance` is in source units.
export const focusAreas = {
  flagship: [
    { id: "ring", label: "Ring armor", target: [-30, -150, 35], dir: [-0.35, -0.85, 0.35], distance: 70 },
    { id: "hub", label: "Ring interior and hub", target: [0, -134, 0], dir: [0, -1, 0.15], distance: 55 },
    { id: "bridge", label: "Bridge tower", target: [0, -58, 29], dir: [-0.6, -0.5, 0.55], distance: 45 },
    { id: "armor", label: "Boom armor and blade", target: [0, -30, 70], dir: [-0.5, -0.3, 0.8], distance: 60 },
    { id: "hangar", label: "Hangar pod", target: [16, -48, 62], dir: [0.9, -0.2, 0.2], distance: 40 },
    { id: "truss", label: "Truss and pylons", target: [25, -20, 30], dir: [0.8, -0.4, 0.2], distance: 80 },
    { id: "engines", label: "Boom engines", target: [0, 160, 74], dir: [0.6, 0.9, 0.3], distance: 45 },
    { id: "main-engine", label: "Main engine", target: [0, 142, 0], dir: [0.4, 1, 0.25], distance: 70 },
  ],
  interceptor: [
    { id: "canopy", label: "Canopy", target: [0, 10.5, 4], dir: [0.6, 0.4, 0.7], distance: 22 },
    { id: "wing", label: "Wing panels", target: [9, -12, 12], dir: [1, -0.3, 0.4], distance: 40 },
    { id: "cannon", label: "Wingtip cannon", target: [13, -5, 28], dir: [0.7, 0.5, 0.4], distance: 22 },
    { id: "nacelle", label: "Engine nacelle", target: [9.6, -38, 0], dir: [0.5, -1, 0.3], distance: 22 },
    { id: "nose", label: "Nose", target: [0, 30, 0], dir: [0.4, 1, 0.3], distance: 25 },
  ],
};

let loader;
// path -> { promise, root, native, refs, timer }
const cache = new Map();
const GRACE_MS = { fleet: 0, medium: 12_000, inspect: 12_000 };

let ktx2;

// KTX2Loader only needs to know which compressed formats the GPU supports. A throwaway context answers
// that without needing the host renderer, and is released immediately.
function createKTX2Loader() {
  const gl = document.createElement("canvas").getContext("webgl2");
  const support = { extensions: { has: (name) => Boolean(gl?.getExtension(name)), get: (name) => gl?.getExtension(name) } };
  const instance = new KTX2Loader().setTranscoderPath(`${base}basis/`).detectSupport(support);
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return instance;
}

function getLoader() {
  if (!loader) {
    const draco = new DRACOLoader().setDecoderPath(`${base}draco/`);
    ktx2 = createKTX2Loader();
    loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2);
  }
  return loader;
}

export const hasModel = (kind) => kind in MODELS;
export const focusAreasFor = (kind) => focusAreas[kind] ?? [];

export function lowPowerDevice() {
  return globalThis.matchMedia?.("(pointer: coarse)").matches || (globalThis.navigator?.deviceMemory ?? 8) < 4;
}

const textureKeys = ["map", "metalnessMap", "roughnessMap", "aoMap", "emissiveMap", "normalMap"];

function freeEntry(path, entry) {
  if (cache.get(path) !== entry) return;
  cache.delete(path);
  entry.promise.then(({ root }) => root.traverse((node) => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    for (const key of textureKeys) {
      const texture = node.material[key];
      if (!texture) continue;
      texture.dispose();
      texture.source?.data?.close?.();
    }
    node.material.dispose();
  })).catch(() => {});
}

function entryFor(path) {
  let entry = cache.get(path);
  if (!entry) {
    entry = { refs: 0, timer: undefined };
    entry.promise = getLoader().loadAsync(path).then((gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      return { root, length: box.max.z - box.min.z };
    });
    cache.set(path, entry);
  }
  return entry;
}

// Returns an instance (shared geometry and textures) scaled so its Z extent equals `length`.
// Materials are cloned per instance so each ship can fade independently.
// Call `instance.userData.release()` exactly when the instance is no longer used; once nothing
// references a tier for a short grace period its GPU textures and geometry are freed.
export async function loadModel(kind, tier, length) {
  const modelPaths = MODELS[kind];
  if (!modelPaths) return undefined;
  const path = modelPaths[tier];
  const entry = entryFor(path);
  entry.refs++;
  clearTimeout(entry.timer);
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    entry.refs--;
    if (entry.refs > 0) return;
    const delay = GRACE_MS[tier] ?? 0;
    if (delay <= 0) freeEntry(path, entry);
    else entry.timer = setTimeout(() => { if (entry.refs <= 0) freeEntry(path, entry); }, delay);
  };
  try {
    const { root, length: native } = await entry.promise;
    const group = root.clone(true);
    group.scale.setScalar(length / native);
    const materials = [];
    group.traverse((node) => {
      if (!node.isMesh) return;
      node.material = node.material.clone();
      node.material.emissiveIntensity = Math.min(node.material.emissiveIntensity, 1.1);
      materials.push(node.material);
    });
    group.userData.materials = materials;
    group.userData.kind = kind;
    group.userData.release = () => { materials.forEach((material) => material.dispose()); release(); };
    return group;
  } catch (error) {
    release();
    throw error;
  }
}

// Converts a Blender-space preset into a camera framing for an instance scaled by `scale`.
export function focusFraming(preset, scale) {
  const toThree = ([x, y, z]) => new THREE.Vector3(x, z, -y);
  const target = toThree(preset.target).multiplyScalar(scale);
  const direction = toThree(preset.dir).normalize();
  return { target, position: target.clone().addScaledVector(direction, preset.distance * scale) };
}

export function cachedModelCount() {
  return cache.size;
}

export function disposeModels() {
  for (const [path, entry] of [...cache]) { clearTimeout(entry.timer); freeEntry(path, entry); }
  ktx2?.dispose();
  ktx2 = undefined;
  loader = undefined;
}
