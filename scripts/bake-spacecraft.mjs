import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

// Run with the approved model-deliverables directory from codex/spacecraft-models.
const source = process.argv[2];
if (!source) throw new Error('Usage: node scripts/bake-spacecraft.mjs <model-deliverables directory>');
const output = resolve('public/models/spacecraft');
await mkdir(output, { recursive: true });
const manifest = { format: 'little-endian float32 XYZ', count: 60000, sourceCommit: 'a462c22', models: [] };
for (const [id, name] of [['capital', '01-twin-hull-capital-ship'], ['fighter', '02-twin-engine-fighter']]) {
  const bytes = await readFile(resolve(source, name, `${name}.glb`));
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  gltf.scene.updateMatrixWorld(true);
  const triangles = [];
  gltf.scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrixWorld);
    for (const value of geometry.attributes.position.array) triangles.push(value);
    geometry.dispose();
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles, 3));
  geometry.computeBoundingBox();
  const center = geometry.boundingBox.getCenter(new THREE.Vector3());
  const length = geometry.boundingBox.max.z - geometry.boundingBox.min.z;
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.rotateY(Math.PI); // Approved GLBs point +Z; the particle shader expects -Z.
  geometry.scale(6.95 / length, 6.95 / length, 6.95 / length);
  geometry.translate(0, 0, -0.125); // Exact nose/tail bounds: -3.6 .. 3.35.
  let seed = 193;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).setRandomGenerator(random).build();
  const positions = new Float32Array(manifest.count * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i < manifest.count; i++) {
    sampler.sample(point);
    positions.set(point.toArray(), i * 3);
  }
  const buffer = Buffer.alloc(positions.byteLength);
  positions.forEach((value, i) => buffer.writeFloatLE(value, i * 4));
  await writeFile(`${output}/${id}.bin`, buffer);
  manifest.models.push({ id, file: `${id}.bin`, source: `${name}/${name}.glb`, sourceSha256: createHash('sha256').update(bytes).digest('hex'), bytes: buffer.length, triangles: triangles.length / 9, sha256: createHash('sha256').update(buffer).digest('hex') });
  geometry.dispose();
}
await writeFile(`${output}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
console.log(manifest);
