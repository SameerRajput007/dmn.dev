import * as THREE from "three";

const ease = (p, a, b) => THREE.MathUtils.smoothstep(p, a, b);
const mix = THREE.MathUtils.lerp;

// Original jet silhouette: sectioned fuselage, swept wings, raised cockpit,
// twin recessed engine nozzles, canted tail fins and separated forward spars.
// Every sample belongs to a surface. There is no opaque backing geometry.
export function createSpacecraftData(count) {
  const position = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const detail = new Float32Array(count);
  let seed = 193;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const blue = new THREE.Color("#487cc1");
  const violet = new THREE.Color("#605a91");
  const red = new THREE.Color("#e15c50");
  const gold = new THREE.Color("#e6b432");
  const tint = new THREE.Color();
  const sections = [
    [-3.6, 0.025, 0.025], [-2.8, 0.28, 0.16], [-1.8, 0.55, 0.29],
    [-0.65, 0.77, 0.40], [0.5, 0.88, 0.42], [1.65, 0.75, 0.33],
    [2.75, 0.55, 0.24], [3.15, 0.43, 0.20],
  ];
  const wing = [[0.52, -1.25], [1.25, -0.72], [2.18, 1.48], [1.92, 1.84], [0.70, 0.92]];
  const triangles = THREE.ShapeUtils.triangulateShape(wing.map(([x, z]) => new THREE.Vector2(x, z)), []);
  const areas = triangles.map(([a, b, c]) => Math.abs((wing[b][0] - wing[a][0]) * (wing[c][1] - wing[a][1]) - (wing[b][1] - wing[a][1]) * (wing[c][0] - wing[a][0])));
  const wingArea = areas.reduce((a, b) => a + b, 0);
  const sampleWing = () => {
    // Area-weighted triangles keep the swept wing surface density uniform.
    let pick = random() * wingArea;
    let index = 0;
    while (index < areas.length - 1 && pick > areas[index]) pick -= areas[index++];
    const [a, b, c] = triangles[index].map(i => wing[i]);
    const r = Math.sqrt(random()), v = random();
    return [0, 1].map(k => (1 - r) * a[k] + r * (1 - v) * b[k] + r * v * c[k]);
  };
  for (let i = 0; i < count; i++) {
    const part = random(), t = random(), angle = random() * Math.PI * 2;
    const side = random() < 0.5 ? -1 : 1;
    let x, y, z, shade;
    if (part < 0.36) {
      z = mix(-3.6, 3.15, t);
      let station = 0;
      while (station < sections.length - 2 && z > sections[station + 1][0]) station++;
      const a = sections[station], b = sections[station + 1];
      const f = ease(z, a[0], b[0]);
      const width = mix(a[1], b[1], f), height = mix(a[2], b[2], f);
      const panel = 1 - 0.055 * Math.pow(Math.cos(angle * 5), 16);
      x = Math.sign(Math.cos(angle)) * Math.pow(Math.abs(Math.cos(angle)), 0.72) * width * panel;
      y = Math.sin(angle) * height * panel;
      // Dorsal panel channels and cross-body seams are visible at close range.
      const seam = Math.pow(Math.cos(z * 8.5), 40);
      y *= 1 - seam * 0.04;
      shade = 0.7 + Math.sin(angle) * 0.15 - seam * 0.2;
    } else if (part < 0.63) {
      [x, z] = sampleWing();
      x *= side;
      const top = random() > 0.25;
      y = (top ? 0.055 : -0.055) - Math.abs(x) * 0.035;
      const rib = Math.pow(Math.cos((z - Math.abs(x) * 0.82) * 17), 28);
      y += top ? rib * 0.018 : 0;
      shade = (top ? 0.96 : 0.65) - rib * 0.22;
    } else if (part < 0.76) {
      z = mix(0.15, 3.35, t);
      const radius = 0.22 + Math.sin(t * Math.PI) * 0.12;
      x = side * 0.68 + Math.cos(angle) * radius;
      y = -0.04 + Math.sin(angle) * radius;
      // Rings at the rear read as engine nozzles rather than floating cylinders.
      if (t > 0.86) { x += Math.cos(angle) * 0.035; y += Math.sin(angle) * 0.035; }
      shade = t > 0.88 ? 0.52 : 0.83;
    } else if (part < 0.86) {
      z = mix(-1.95, 0.35, t);
      const canopy = Math.pow(Math.sin(t * Math.PI), 0.65);
      x = Math.cos(angle) * 0.34 * canopy;
      y = 0.28 + Math.abs(Math.sin(angle)) * 0.49 * canopy;
      shade = Math.abs(Math.cos(angle * 4)) > 0.97 ? 0.48 : 0.84;
    } else if (part < 0.94) {
      const height = Math.sqrt(t);
      x = side * (0.68 + height * 0.32);
      y = 0.18 + height * 1.0;
      z = 1.1 + height * 0.85 + random() * (1 - height) * 1.65;
      shade = 0.72;
    } else {
      // Two narrow forward spars flank the pointed nose, plus small canards.
      z = mix(-3.35, -0.9, t);
      x = side * (0.18 + t * 0.75) + Math.cos(angle) * 0.065;
      y = -0.10 + Math.sin(angle) * 0.065;
      shade = 0.82;
    }
    position.set([x, y, z], i * 3);
    scatter.set([(random() - 0.5) * 6, (random() - 0.5) * 4, (random() - 0.5) * 6], i * 3);
    const heat = ease(-z - y * 1.7, 0.65, 3.45);
    tint.copy(blue).lerp(violet, ease(-y, -0.12, 0.32) * 0.6);
    tint.lerp(red, ease(heat, 0.0, 0.75));
    tint.lerp(gold, ease(heat, 0.73, 1));
    tint.multiplyScalar(shade * (0.88 + random() * 0.30));
    color.set([tint.r, tint.g, tint.b], i * 3);
    detail[i] = random();
  }
  return { position, scatter, color, detail };
}

// Reference study (7.117s recording): tiny upper-left arrival, a shallow arc,
// bank to a top/side three-quarter view, rapidly expanding fly-by, then breakup.
// Repeat the complete flight through three portfolio transitions; no time state.
export const flightWindows = [[0.015, 0.30], [0.335, 0.605], [0.64, 0.91]];
const flightKeys = [
  // t, screen x/y, distance, yaw, pitch, roll (radians)
  [0.00, -0.38, 0.20, 130, -0.10, 0.12, -0.30],
  [0.15, -0.54, 0.45, 58, -0.28, 0.20, -0.40],
  [0.32, -0.57, 0.25, 28, -0.60, 0.32, -0.38],
  [0.52, -0.19, -0.02, 20, -1.03, 0.42, -0.58],
  [0.68, 0.00, -0.10, 13.5, -1.12, 0.45, -0.62],
  [0.81, 0.06, -0.19, 7.5, -1.16, 0.46, -0.59],
  [0.90, 0.18, -0.28, 4.6, -1.22, 0.48, -0.55],
  [1.00, 0.55, -0.35, 2.8, -1.26, 0.50, -0.52],
];

export function spacecraftPose(progress, compact = false, reduced = false) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (reduced) return { x: compact ? 0.1 : 0.57, y: compact ? -0.52 : 0.16, distance: 18, yaw: -1.1, pitch: 0.42, roll: -0.32, formation: 1, breakup: 0, opacity: p < 0.66 ? 0.72 : 0 };
  const window = flightWindows.find(([a, b]) => p >= a && p <= b);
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
    x: compact ? value(1) * 0.55 : value(1),
    y: compact ? -0.38 + value(2) * 0.3 : value(2),
    // Mobile keeps the approach but reduces the closest pass for readability.
    distance: value(3) * (compact ? 1.3 : 1),
    yaw: value(4), pitch: value(5), roll: value(6),
    formation: ease(t, 0.015, 0.23),
    breakup: ease(t, 0.86, 1),
    opacity: window ? ease(t, 0, 0.055) * (1 - ease(t, 0.92, 1)) : 0,
  };
}

export function createParticleSpacecraft(compact) {
  const data = createSpacecraftData(compact ? 24000 : 60000);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(data.scatter, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(data.color, 3));
  geometry.setAttribute("aDetail", new THREE.BufferAttribute(data.detail, 1));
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
        p += aScatter * release * 1.4;
        p.x += sin(position.z * 1.7 + aDetail * 6.28) * release * 1.6;
        p.y += cos(position.x * 2.4 + aDetail * 6.28) * release;
        p.z += release * release * 3.5;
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
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, material };
}
