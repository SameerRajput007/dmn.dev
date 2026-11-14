import * as THREE from "three";

const ease = (p, a, b) => THREE.MathUtils.smoothstep(p, a, b);

// Points are baked directly from the two approved GLB surfaces. The runtime
// never adds their solid meshes, textures or materials to the scene.
export const spacecraftModels = ["capital", "fighter"];
export function createSpacecraftData(surface, count = 60000) {
  if (!(surface instanceof Float32Array) || surface.length !== 60000 * 3 || !surface.every(Number.isFinite)) {
    throw new Error("Invalid spacecraft surface samples");
  }
  if (!Number.isInteger(count) || count < 1 || count > 60000) throw new Error("Invalid particle count");
  const position = surface.slice(0, count * 3);
  const scatter = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const detail = new Float32Array(count);
  let seed = 193;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const blue = new THREE.Color("#487cc1"), violet = new THREE.Color("#605a91");
  const red = new THREE.Color("#e15c50"), gold = new THREE.Color("#e6b432");
  const tint = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const y = position[i * 3 + 1], z = position[i * 3 + 2];
    scatter.set([(random() - 0.5) * 6, (random() - 0.5) * 4, (random() - 0.5) * 6], i * 3);
    const heat = ease(-z - y * 1.7, 0.65, 3.45);
    tint.copy(blue).lerp(violet, ease(-y, -0.12, 0.32) * 0.6);
    tint.lerp(red, ease(heat, 0.0, 0.75));
    tint.lerp(gold, ease(heat, 0.73, 1));
    tint.multiplyScalar(0.82 * (0.88 + random() * 0.30));
    color.set([tint.r, tint.g, tint.b], i * 3);
    detail[i] = random();
  }
  return { position, scatter, color, detail };
}

// Screen-space reconstruction of the supplied 7.117s recording. The active
// reveal/pass occupies approximately 0.7–5.4s. Its early upper-left drift gives
// way to a right/down approach; the viewing angle settles before the close pass.
// Keep the world camera independent so the original background is preserved.
export const flightWindows = [[0.015, 0.30], [0.335, 0.605], [0.64, 0.91]];
const flightModels = [0, 1, 0];
const flightKeys = [
  // t, screen x/y, distance, yaw, pitch, roll (radians)
  [0.00, -0.48, 0.48, 180, -0.12, 0.12, -0.30],
  [0.10, -0.57, 0.43, 110, -0.25, 0.18, -0.35],
  [0.22, -0.60, 0.40, 68, -0.52, 0.30, -0.43],
  [0.34, -0.48, 0.28, 39, -0.82, 0.42, -0.51],
  [0.46, -0.25, 0.08, 25, -1.05, 0.48, -0.55],
  [0.58, -0.06, -0.10, 18, -1.12, 0.50, -0.55],
  [0.68, 0.00, -0.16, 15.5, -1.13, 0.50, -0.55],
  [0.78, 0.10, -0.24, 10, -1.14, 0.50, -0.55],
  [0.86, 0.24, -0.34, 6.2, -1.15, 0.50, -0.55],
  [0.92, 0.44, -0.45, 4.0, -1.16, 0.50, -0.55],
  [0.97, 0.82, -0.56, 2.8, -1.16, 0.50, -0.55],
  [1.00, 1.30, -0.65, 2.2, -1.16, 0.50, -0.55],
];

export function spacecraftPose(progress, compact = false, reduced = false) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (reduced) return { model: 0, x: compact ? 0.1 : 0.57, y: compact ? -0.52 : 0.16, distance: 18, yaw: -1.1, pitch: 0.42, roll: -0.32, formation: 1, breakup: 0, opacity: p < 0.66 ? 0.72 : 0 };
  const routeIndex = flightWindows.findIndex(([a, b]) => p >= a && p <= b);
  const window = flightWindows[routeIndex];

  const t = window ? (p - window[0]) / (window[1] - window[0]) : 0;
  let key = 0;
  while (key < flightKeys.length - 2 && t > flightKeys[key + 1][0]) key++;
  const a = flightKeys[key], b = flightKeys[key + 1];
  const duration = b[0] - a[0];
  const f = THREE.MathUtils.clamp((t - a[0]) / duration, 0, 1);
  // Monotone Hermite interpolation maintains momentum through keyframes,
  // without overshooting the camera distance or stopping at every pose.
  const tangent = (i, axis) => {
    const before = flightKeys[Math.max(0, i - 1)], at = flightKeys[i];
    const after = flightKeys[Math.min(flightKeys.length - 1, i + 1)];
    const left = i === 0 ? (after[axis] - at[axis]) / (after[0] - at[0]) : (at[axis] - before[axis]) / (at[0] - before[0]);
    const right = i === flightKeys.length - 1 ? left : (after[axis] - at[axis]) / (after[0] - at[0]);
    return left * right <= 0 ? 0 : 2 * left * right / (left + right);
  };
  const value = axis => (2 * f ** 3 - 3 * f ** 2 + 1) * a[axis]
    + (f ** 3 - 2 * f ** 2 + f) * duration * tangent(key, axis)
    + (-2 * f ** 3 + 3 * f ** 2) * b[axis]
    + (f ** 3 - f ** 2) * duration * tangent(key + 1, axis);
  return {
    model: flightModels[Math.max(0, routeIndex)],
    x: compact ? value(1) * 0.55 : value(1),
    y: compact ? -0.38 + value(2) * 0.3 : value(2),
    // Mobile keeps the approach but reduces the closest pass for readability.
    distance: value(3) * (compact ? 1.3 : 1),
    yaw: value(4), pitch: value(5), roll: value(6),
    formation: ease(t, 0.015, 0.34),
    breakup: ease(t, 0.88, 0.995),
    opacity: window ? ease(t, 0, 0.055) * (1 - ease(t, 0.95, 1)) : 0,
  };
}

export function createParticleSpacecraft(compact) {
  const group = new THREE.Group();
  const controller = new AbortController();
  let disposed = false;
  let selectedModel = 0;
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexColors: true,
    uniforms: { formation: { value: 0 }, breakup: { value: 0 }, opacity: { value: 1 }, pixelRatio: { value: 1 } },
    vertexShader: `
      attribute vec3 aScatter;
      attribute float aDetail;
      uniform float formation;
      uniform float breakup;
      uniform float pixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = color;
        float bowToTail = (position.z + 3.6) / 6.95;
        float release = smoothstep(bowToTail * 0.60, bowToTail * 0.60 + 0.40, breakup);
        vec3 p = position + aScatter * (1.0 - formation) * 0.85;
        // Break the hull apart progressively, then sweep the released grains
        // across the camera instead of fading an intact model out of view.
        p += aScatter * release * 0.7;
        p.x += sin(position.z * 1.7 + aDetail * 6.28) * release * 0.65;
        p.y += cos(position.x * 2.4 + aDetail * 6.28) * release * 0.45;
        p.z += release * release * 1.2;
        vAlpha = (0.44 + aDetail * 0.56) * (1.0 - release * 0.62);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(15.0 / max(1.0, -mv.z), 0.85, 2.8) * pixelRatio;
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float alpha = (1.0 - smoothstep(0.16, 0.5, r)) * opacity * vAlpha;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(vColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const clouds = spacecraftModels.map(name => {
    const points = new THREE.Points(new THREE.BufferGeometry(), material);
    points.name = `particle-${name}`;
    points.visible = false;
    points.frustumCulled = false;
    group.add(points);
    return points;
  });
  const select = model => {
    selectedModel = model;
    clouds.forEach((cloud, index) => { cloud.visible = index === model && !!cloud.geometry.attributes.position; });
  };
  const ready = Promise.allSettled(spacecraftModels.map(async (name, index) => {
    const response = await fetch(`/models/spacecraft/${name}.bin`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Spacecraft surface unavailable: ${name}`);
    const bytes = await response.arrayBuffer();
    if (disposed) return;
    const data = createSpacecraftData(new Float32Array(bytes), compact ? 24000 : 60000);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
    geometry.setAttribute("aScatter", new THREE.BufferAttribute(data.scatter, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(data.color, 3));
    geometry.setAttribute("aDetail", new THREE.BufferAttribute(data.detail, 1));
    clouds[index].geometry.dispose();
    clouds[index].geometry = geometry;
    select(selectedModel);
  }));
  // Failed model loads leave only that ship hidden; the surrounding site stays usable.
  return { group, material, ready, select, cancelLoading() { disposed = true; controller.abort(); } };
}
