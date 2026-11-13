import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D sidePhoto;
  uniform sampler2D threeQuarterPhoto;
  uniform sampler2D frontPhoto;
  uniform float progress;
  uniform float aspect;
  uniform float time;
  uniform vec2 pointer;
  uniform vec3 imageAspects;

  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec2 imageUv(vec2 uv, float imageAspect, float center, float width) {
    float frameHeight = 1.0;
    float frameAspect = aspect * width / frameHeight;
    vec2 mapped = vec2((uv.x - center) / width, uv.y - 0.38);
    if (frameAspect > imageAspect) mapped.x *= frameAspect / imageAspect;
    else mapped.y *= imageAspect / frameAspect;
    return mapped + 0.5;
  }

  vec4 samplePortrait(sampler2D photo, vec2 uv, vec2 shift) {
    uv += shift;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float edge = smoothstep(0.0, 0.12, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
    return vec4(texture2D(photo, uv).rgb, inside * edge);
  }

  void main() {
    float p = progress;
    vec2 uv = vUv;
    float width = aspect < 0.85 ? 1.0 : 0.70;
    float center = aspect < 0.85 ? 0.5 : mix(0.52, 0.34, smoothstep(0.91, 0.985, p));
    vec2 sideUv = imageUv(uv, imageAspects.x, center, width);
    vec2 angleUv = imageUv(uv, imageAspects.y, center, width);
    vec2 frontUv = imageUv(uv, imageAspects.z, center, width);

    float grain = hash(floor(uv * vec2(330.0, 270.0)));
    float assemble = smoothstep(0.91, 0.985, p);
    float fragments = 1.0 - assemble;
    vec2 drift = pointer * 0.006 + vec2(
      sin(uv.y * 80.0 + grain * 6.28 + time * 0.05),
      cos(uv.x * 60.0 + grain * 6.28 - time * 0.04)
    ) * fragments * 0.12;

    vec4 portrait = samplePortrait(sidePhoto, sideUv, drift);
    portrait = mix(portrait, samplePortrait(threeQuarterPhoto, angleUv, drift), smoothstep(0.62, 0.70, p));
    portrait = mix(portrait, samplePortrait(frontPhoto, frontUv, drift), smoothstep(0.73, 0.81, p));

    float reveal = smoothstep(grain - 0.11, grain + 0.11, assemble);
    float leftFade = aspect < 0.85 ? 1.0 : smoothstep(0.04, 0.18, uv.x) * (1.0 - smoothstep(0.52, 0.74, uv.x));
    float vertical = smoothstep(0.04, 0.15, uv.y) * (1.0 - smoothstep(0.94, 1.0, uv.y));
    vec2 stippleUv = floor(uv * vec2(360.0, 360.0));
    float stipple = step(hash(stippleUv), mix(0.58, 0.94, 1.0 - dot(portrait.rgb, vec3(0.299, 0.587, 0.114))));
    float tone = dot(portrait.rgb, vec3(0.299, 0.587, 0.114));
    float ember = clamp(smoothstep(0.67, 0.97, uv.y) * 0.76 + smoothstep(0.63, 0.93, tone) * 0.24, 0.0, 1.0);
    vec3 ink = mix(vec3(0.15, 0.42, 0.78), vec3(1.0, 0.28, 0.11), ember);
    float alpha = portrait.a * reveal * stipple * leftFade * vertical * smoothstep(0.02, 0.3, tone);
    gl_FragColor = vec4(ink, alpha);
  }
`;

function createStars(count) {
  let seed = 71;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 3.0 + random() * 14;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = 2 - random() * 74;
    const ember = random() > 0.77;
    colors.set(ember ? [1, 0.18, 0.09] : [0.42, 0.58, 0.72], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return { points: new THREE.Points(geometry, material), geometry, material };
}

function makePointCloud(positions, colors, size = 0.035) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

function createParticlePlanet(count = 4200, blueColor = 0x78bfff, emberColor = 0xff6347) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(blueColor);
  const ember = new THREE.Color(emberColor);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    const wave = Math.sin(angle * 3.2 + y * 19) * Math.cos(angle * 1.8 - y * 8);
    const roughness = 2.35 + wave * 0.045;
    positions.set([Math.cos(angle) * radius * roughness, y * roughness, Math.sin(angle) * radius * roughness], i * 3);
    const color = (wave > 0.68 || (y > 0.42 && Math.sin(angle * 5) > 0.15) ? ember : blue).clone();
    color.multiplyScalar(0.55 + (i % 97) / 194);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.038);
}

function createTravelPlanet(scale, blueColor, emberColor, ringColor) {
  const group = new THREE.Group();
  const particleSurface = createParticlePlanet(3200, blueColor, emberColor);
  particleSurface.scale.setScalar(scale);
  group.add(particleSurface);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.34, 3),
    new THREE.MeshBasicMaterial({ color: blueColor, wireframe: true, transparent: true, opacity: 0.24 }),
  );
  core.scale.setScalar(scale);
  group.add(core);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.30, 40, 40),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.12, side: THREE.BackSide }),
  );
  atmosphere.scale.setScalar(scale);
  group.add(atmosphere);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.18 * scale, 0.018, 5, 160),
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.68 }),
  );
  ring.rotation.set(0.68, 0.18, -0.16);
  group.add(ring);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.48 * scale, 0.008, 4, 160),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.25 }),
  );
  outerRing.rotation.set(0.68, 0.18, -0.16);
  group.add(outerRing);
  return group;
}

function createParticleShip(count = 7600) {
  const homes = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const streak = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const ice = new THREE.Color(0x9bdfff);
  const steel = new THREE.Color(0x477fb5);
  const ember = new THREE.Color(0xff6748);
  let seed = 193;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // The ship faces -Z: a long cockpit nose, broad swept shoulders, and twin rear nacelles.
  const wingPanels = [
    [[-0.28, 0.02, -0.78], [-2.25, 0.04, 0.02], [-1.92, 0.02, 0.88], [-0.48, 0.03, 0.54]],
    [[0.28, 0.02, -0.78], [2.25, 0.04, 0.02], [1.92, 0.02, 0.88], [0.48, 0.03, 0.54]],
    [[-0.46, 0.03, 0.44], [-1.92, 0.02, 0.88], [-1.35, 0.03, 1.22], [-0.38, 0.04, 0.88]],
    [[0.46, 0.03, 0.44], [1.92, 0.02, 0.88], [1.35, 0.03, 1.22], [0.38, 0.04, 0.88]],
  ];
  const sampleTriangle = (a, b, c) => {
    const root = Math.sqrt(random());
    const across = random();
    return a.map((_, axis) => (
      (1 - root) * a[axis] + root * (1 - across) * b[axis] + root * across * c[axis]
    ));
  };
  const samplePanel = (panel) => random() < 0.5
    ? sampleTriangle(panel[0], panel[1], panel[2])
    : sampleTriangle(panel[0], panel[2], panel[3]);

  for (let i = 0; i < count; i += 1) {
    const section = random();
    let x; let y; let z;
    if (section < 0.42) {
      // Tapered central fuselage with a pointed nose and a heavy rear engine deck.
      const along = random();
      const radius = 0.08 + Math.sin(along * Math.PI) * 0.31 + along * 0.08;
      const angle = random() * Math.PI * 2;
      x = Math.cos(angle) * radius;
      y = Math.sin(angle) * radius * 0.56;
      z = -1.92 + along * 3.18;
    } else if (section < 0.73) {
      [x, y, z] = samplePanel(wingPanels[Math.floor(random() * wingPanels.length)]);
      y += (random() - 0.5) * 0.1;
    } else if (section < 0.87) {
      // Distinct twin engine pods and their armored housings.
      const side = random() < 0.5 ? -1 : 1;
      const along = random();
      const angle = random() * Math.PI * 2;
      const radius = 0.20 + (random() - 0.5) * 0.05;
      x = side * (0.68 + Math.cos(angle) * radius);
      y = Math.sin(angle) * radius;
      z = 0.16 + along * 1.3;
    } else if (section < 0.94) {
      // Raised canopy and forward cockpit frame.
      const along = random();
      const angle = random() * Math.PI * 2;
      x = Math.cos(angle) * (0.17 + along * 0.04);
      y = 0.16 + Math.sin(angle) * 0.12;
      z = -1.12 + along * 0.78;
    } else {
      // Vertical stabilizers and small outer armor fins.
      const side = random() < 0.5 ? -1 : 1;
      const along = Math.sqrt(random());
      x = side * (0.43 + along * 0.56);
      y = 0.06 + along * 0.42;
      z = 0.48 + along * 0.42;
    }

    const offset = i * 3;
    homes.set([x, y, z], offset);
    const curl = Math.sin(i * 0.19 + z * 2.2) * 0.2;
    scatter.set([
      (x * 0.7 + curl + (random() - 0.5) * 0.68) * 1.85,
      (y * 0.8 + (random() - 0.5) * 0.78) * 1.85,
      random() * 1.45 + (z > 0.55 ? 0.7 : -0.18),
    ], offset);
    // During breakup, particles stream behind the ship with a narrow cross-section.
    streak.set([(random() - 0.5) * 1.35, (random() - 0.5) * 0.58, 3.2 + random() * 5.2], offset);
    positions.set([x + scatter[offset], y + scatter[offset + 1], z + scatter[offset + 2]], offset);
    const engineGlow = z > 0.9 && Math.abs(x) > 0.4;
    const color = (engineGlow && random() > 0.26 ? ember : (random() > 0.48 ? ice : steel)).clone();
    color.multiplyScalar(0.78 + random() * 0.48);
    colors.set([color.r, color.g, color.b], offset);
  }

  const group = new THREE.Group();
  const frame = new THREE.Group();
  const hullMaterial = new THREE.MeshBasicMaterial({ color: 0x376f9d, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
  const hullOutlineMaterial = new THREE.LineBasicMaterial({ color: 0x9bdfff, transparent: true, opacity: 0.78 });
  const hull = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 3.75, 9, 1, true),
    hullMaterial,
  );
  hull.rotation.x = -Math.PI / 2;
  frame.add(hull);
  const hullOutline = new THREE.LineSegments(new THREE.EdgesGeometry(hull.geometry, 14), hullOutlineMaterial);
  hullOutline.rotation.copy(hull.rotation);
  frame.add(hullOutline);

  const wingGeometry = new THREE.BufferGeometry();
  wingGeometry.setAttribute("position", new THREE.Float32BufferAttribute(wingPanels.flat(2), 3));
  wingGeometry.setIndex([
    0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7,
    8, 9, 10, 8, 10, 11, 12, 13, 14, 12, 14, 15,
  ]);
  wingGeometry.computeVertexNormals();
  frame.add(new THREE.Mesh(wingGeometry, new THREE.MeshBasicMaterial({
    color: 0x28577d, side: THREE.DoubleSide, transparent: true, opacity: 0.88,
  })));

  const wingEdgePositions = [];
  wingPanels.forEach((panel) => {
    for (let edge = 0; edge < panel.length; edge += 1) {
      wingEdgePositions.push(...panel[edge], ...panel[(edge + 1) % panel.length]);
    }
  });
  const wingEdges = new THREE.BufferGeometry();
  wingEdges.setAttribute("position", new THREE.Float32BufferAttribute(wingEdgePositions, 3));
  frame.add(new THREE.LineSegments(wingEdges, new THREE.LineBasicMaterial({
    color: 0xff795c, transparent: true, opacity: 0.9,
  })));

  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0x9be5ff, transparent: true, opacity: 0.98 }),
  );
  canopy.scale.set(0.76, 0.5, 1.7);
  canopy.position.set(0, 0.19, -0.76);
  frame.add(canopy);
  const canopyRim = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0xff795c, wireframe: true, transparent: true, opacity: 0.9 }),
  );
  canopyRim.scale.copy(canopy.scale);
  canopyRim.position.copy(canopy.position);
  frame.add(canopyRim);

  [-1, 1].forEach((side) => {
    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 1.3, 9, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x24445f, transparent: true, opacity: 0.98, side: THREE.DoubleSide }),
    );
    nacelle.rotation.x = -Math.PI / 2;
    nacelle.position.set(side * 0.68, 0, 0.78);
    frame.add(nacelle);

    const intake = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.045, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0x9bdfff, transparent: true, opacity: 0.95 }),
    );
    intake.position.set(side * 0.68, 0, 0.12);
    frame.add(intake);

    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.2, 0.18, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff6748, transparent: true, opacity: 0.98, side: THREE.DoubleSide }),
    );
    exhaust.rotation.x = -Math.PI / 2;
    exhaust.position.set(side * 0.68, 0, 1.5);
    frame.add(exhaust);
  });

  const dorsalSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, 1.6),
    new THREE.MeshBasicMaterial({ color: 0xff795c, transparent: true, opacity: 0.86 }),
  );
  dorsalSpine.position.set(0, 0.14, 0.02);
  frame.add(dorsalSpine);
  group.add(frame);
  group.scale.setScalar(0.64);

  const shipPoints = makePointCloud(positions, colors, 0.033);
  shipPoints.material.opacity = 0;
  shipPoints.material.blending = THREE.AdditiveBlending;
  shipPoints.material.depthWrite = false;
  shipPoints.frustumCulled = false;
  group.add(shipPoints);

  const wakeCount = 1200;
  const wakePositions = new Float32Array(wakeCount * 3);
  const wakeColors = new Float32Array(wakeCount * 3);
  for (let i = 0; i < wakeCount; i += 1) {
    const engineSide = i % 2 === 0 ? -1 : 1;
    const t = Math.floor(i / 2) / (wakeCount / 2 - 1);
    const angle = t * Math.PI * 22;
    const radius = 0.025 + t * 0.16;
    wakePositions.set([
      engineSide * 0.68 + Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.62,
      1.52 + t * 4.55,
    ], i * 3);
    const color = ice.clone().lerp(ember, Math.pow(t, 1.5) * 0.84);
    color.multiplyScalar(1 - t * 0.52);
    wakeColors.set([color.r, color.g, color.b], i * 3);
  }
  const wakePoints = makePointCloud(wakePositions, wakeColors, 0.026);
  wakePoints.material.opacity = 0;
  wakePoints.material.blending = THREE.AdditiveBlending;
  wakePoints.frustumCulled = false;
  wakePoints.renderOrder = 2;
  group.add(wakePoints);

  return { group, frame, shipPoints, wakePoints, homes, scatter, streak, positions };
}
function setSceneOpacity(root, amount) {
  root.traverse((item) => {
    if (!item.material) return;
    const materials = Array.isArray(item.material) ? item.material : [item.material];
    materials.forEach((material) => {
      if (material.userData.baseOpacity === undefined) material.userData.baseOpacity = material.opacity;
      material.opacity = material.userData.baseOpacity * amount;
    });
  });
}

function smoothWindow(progress, start, end, fade = 0.05) {
  const entering = THREE.MathUtils.smoothstep(progress, start, start + fade);
  const leaving = 1 - THREE.MathUtils.smoothstep(progress, end - fade, end);
  return entering * leaving;
}

const cameraStops = [
  { p: 0.00, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.09, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.17, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.25, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.34, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.43, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.52, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.61, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.70, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.78, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.88, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
  { p: 1.00, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
];

function catmullRom(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

function cameraAt(progress) {
  let index = 0;
  while (index < cameraStops.length - 1 && progress > cameraStops[index + 1].p) index += 1;
  if (index === cameraStops.length - 1) {
    const last = cameraStops[index];
    return { position: new THREE.Vector3(last.x, last.y, last.z), target: new THREE.Vector3(last.tx, last.ty, last.tz), roll: last.roll, fov: last.fov };
  }
  const a = cameraStops[index];
  const b = cameraStops[index + 1];
  const linear = THREE.MathUtils.clamp((progress - a.p) / Math.max(b.p - a.p, 0.0001), 0, 1);
  const t = THREE.MathUtils.smoothstep(linear, 0, 1);
  const before = cameraStops[Math.max(0, index - 1)];
  const after = cameraStops[Math.min(cameraStops.length - 1, index + 2)];
  const mix = (key) => Math.abs(b[key] - a[key]) < 0.0001 ? a[key] : catmullRom(before[key], a[key], b[key], after[key], t);
  return {
    position: new THREE.Vector3(mix("x"), mix("y"), mix("z")),
    target: new THREE.Vector3(mix("tx"), mix("ty"), mix("tz")),
    roll: THREE.MathUtils.clamp(mix("roll"), -0.035, 0.035),
    fov: THREE.MathUtils.clamp(mix("fov"), 42, 52),
  };
}

export function createJourneyScene(canvas, onAssetError = () => {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.6));
  renderer.setClearColor(0x030406, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090e, 0.012);
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 140);
  camera.position.set(0, 0, 10);



  scene.add(new THREE.HemisphereLight(0xbddcff, 0x15151c, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffe7d4, 2.1);
  keyLight.position.set(-3, 5, 6);
  scene.add(keyLight);

  const starfield = createStars(window.innerWidth < 720 ? 1500 : 3000);
  scene.add(starfield.points);

  const loopGroup = new THREE.Group();
  const loopGeometry = new THREE.TorusGeometry(4.5, 0.012, 4, 120);
  const loopMaterial = new THREE.MeshBasicMaterial({ color: 0xff5034, transparent: true, opacity: 0.38 });
  for (let i = 0; i < 12; i += 1) {
    const ring = new THREE.Mesh(loopGeometry, loopMaterial);
    const angle = i * 0.72;
    ring.position.set(Math.sin(angle) * 1.2, Math.cos(angle * 0.7) * 0.7, -i * 5.5);
    ring.rotation.set(angle * 0.18, angle * 0.12, angle);
    ring.scale.setScalar(0.8 + (i % 3) * 0.16);
    loopGroup.add(ring);
  }
  scene.add(loopGroup);

  const worldSpecs = [
    { x: 2.7, y: 0.15, z: -12.5, size: 1.0, blue: 0x78bfff, ember: 0xff6347, ring: 0xff6748, start: 0.06, end: 0.34 },
    { x: -2.65, y: 0.35, z: -25.5, size: 0.82, blue: 0x8ad8ff, ember: 0xff8b53, ring: 0x88d7ff, start: 0.27, end: 0.52 },
    { x: 1.9, y: -0.25, z: -36.7, size: 1.1, blue: 0x728fff, ember: 0xff6848, ring: 0xff7152, start: 0.45, end: 0.70 },
    { x: -1.95, y: 0.45, z: -47.8, size: 0.76, blue: 0x75d4cc, ember: 0xffb35e, ring: 0x83d7cf, start: 0.62, end: 0.89 },
    { x: 2.35, y: 0.1, z: -57.8, size: 1.04, blue: 0x9ab7ff, ember: 0xff6848, ring: 0xff7352, start: 0.78, end: 1.04 },
  ];
  const worlds = worldSpecs.map((spec, index) => {
    const group = createTravelPlanet(spec.size, spec.blue, spec.ember, spec.ring);
    group.position.set(spec.x, spec.y, spec.z);
    group.rotation.set(0.12 * (index % 2), 0, 0.1 * index);
    scene.add(group);
    return { group, spec };
  });

  // Four short, scroll-scrubbed appearances keep the ship in the active camera view.
  const travelWindows = [
    { start: 0.25, end: 0.34 },
    { start: 0.43, end: 0.52 },
    { start: 0.61, end: 0.70 },
    { start: 0.78, end: 0.88 },
  ];

  const ship = createParticleShip();
  scene.add(ship.group);

  const avatarStage = new THREE.Group();
  avatarStage.position.set(0, -1.8, -55.4);
  avatarStage.visible = true;
  scene.add(avatarStage);

  const gltfLoader = new GLTFLoader();
  let mixer = null;
  let avatarAction = null;
  let previousAnimationTime = 0;
  gltfLoader.load(
    "/models/avatar_walking_final.glb",
    (gltf) => {
      const avatar = gltf.scene;
      avatar.traverse((item) => {
        if (item.isMesh) {
          item.castShadow = true;
          item.receiveShadow = true;
          if (item.material) {
            item.material.transparent = true;
            item.material.depthWrite = false;
          }
        }
      });
      const bounds = new THREE.Box3().setFromObject(avatar);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      avatar.scale.setScalar(3.8 / height);
      bounds.setFromObject(avatar);
      avatar.position.y -= bounds.min.y;
      avatarStage.add(avatar);
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(avatar);
        avatarAction = mixer.clipAction(gltf.animations[0]);
        avatarAction.play();
      }
    },
    undefined,
    () => {},
  );

  const uniforms = {
    sidePhoto: { value: null },
    threeQuarterPhoto: { value: null },
    frontPhoto: { value: null },
    progress: { value: 0 },
    aspect: { value: 1 },
    time: { value: 0 },
    pointer: { value: new THREE.Vector2() },
    imageAspects: { value: new THREE.Vector3(1, 1, 1) },
  };
  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), portraitMaterial);
  portraitPlane.frustumCulled = false;
  portraitPlane.renderOrder = 10;
  scene.add(portraitPlane);

  let disposed = false;
  const textureLoader = new THREE.TextureLoader();
  Promise.all([
    textureLoader.loadAsync("/images/portrait-side.png"),
    textureLoader.loadAsync("/images/portrait-three-quarter.png"),
    textureLoader.loadAsync("/images/portrait-front.png"),
  ]).then((loaded) => {
    if (disposed) {
      loaded.forEach((texture) => texture.dispose());
      return;
    }
    loaded.forEach((texture) => { texture.colorSpace = THREE.SRGBColorSpace; });
    uniforms.imageAspects.value.set(...loaded.map((texture) => texture.image.width / texture.image.height));
    uniforms.sidePhoto.value = loaded[0];
    uniforms.threeQuarterPhoto.value = loaded[1];
    uniforms.frontPhoto.value = loaded[2];
  }).catch(onAssetError);

  const resize = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    uniforms.aspect.value = width / Math.max(height, 1);
  };

  const draw = (progress, pointer = { x: 0, y: 0 }, time = 0) => {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    uniforms.progress.value = p;
    uniforms.pointer.value.set(pointer.x, pointer.y);
    uniforms.time.value = time;

    const pose = cameraAt(p);
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * 0.18;
    camera.position.y += pointer.y * 0.12;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.rotation.z = -p * 0.28;
    loopGroup.rotation.z = p * 0.8;
    worlds.forEach(({ group, spec }, index) => {
      group.rotation.y = p * (index % 2 === 0 ? 0.34 : -0.3) + time * 0.012;
      group.rotation.x = 0.08 * Math.sin(time * 0.12 + index);
      group.position.y = spec.y + Math.sin(p * Math.PI * 4 + index * 1.3) * 0.12;
      setSceneOpacity(group, smoothWindow(p, spec.start, spec.end, 0.06));
    });

    const activeLeg = travelWindows.find(({ start, end }) => p >= start && p <= end);
    if (activeLeg) {
      const local = THREE.MathUtils.clamp((p - activeLeg.start) / (activeLeg.end - activeLeg.start), 0, 1);
      const formed = THREE.MathUtils.smoothstep(local, 0.04, 0.30);
      const turn = THREE.MathUtils.smoothstep(local, 0.30, 0.58);
      const pass = THREE.MathUtils.smoothstep(local, 0.52, 0.78);
      const dissolved = THREE.MathUtils.smoothstep(local, 0.70, 0.96);
      const fadeIn = THREE.MathUtils.smoothstep(local, 0.0, 0.07);
      const visibility = fadeIn * (1 - THREE.MathUtils.smoothstep(local, 0.94, 1.0));
      const scatterAmount = (1 - formed) * 0.52 + dissolved * 0.76;

      const pointCount = ship.homes.length / 3;
      for (let point = 0; point < pointCount; point += 1) {
        const offset = point * 3;
        const flutter = Math.sin(time * 2.4 + point * 0.11) * 0.012 * formed * (1 - dissolved);
        const trail = Math.pow(dissolved, 1.25);
        ship.positions[offset] = ship.homes[offset] + ship.scatter[offset] * scatterAmount + ship.streak[offset] * trail + flutter;
        ship.positions[offset + 1] = ship.homes[offset + 1] + ship.scatter[offset + 1] * scatterAmount + ship.streak[offset + 1] * trail + flutter;
        ship.positions[offset + 2] = ship.homes[offset + 2] + ship.scatter[offset + 2] * scatterAmount + ship.streak[offset + 2] * trail;
      }
      ship.shipPoints.geometry.attributes.position.needsUpdate = true;
      ship.shipPoints.material.opacity = visibility * (1 - dissolved) * 0.96;
      ship.wakePoints.material.opacity = visibility * formed * (1 - dissolved) * 0.72;
      setSceneOpacity(ship.frame, visibility * (0.22 + formed * 0.78) * (1 - dissolved));

      // Keep the ship in front of the camera: it assembles at distance, approaches,
      // turns toward a diagonal fly-by, then recedes as the particle trail disperses.
      camera.updateMatrixWorld(true);
      const forward = camera.getWorldDirection(new THREE.Vector3()).normalize();
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
      const approach = THREE.MathUtils.smoothstep(local, 0.02, 0.58);
      const recede = THREE.MathUtils.smoothstep(local, 0.58, 0.92);
      // A small camera dolly makes the approach read as a push-in, then eases back.
      camera.position.addScaledVector(forward, approach * (1 - recede * 0.45) * 0.72);
      camera.updateMatrixWorld(true);
      const distance = THREE.MathUtils.lerp(18, 3.6, approach) + recede * 7.5;
      const lateral = THREE.MathUtils.lerp(-1.35, 2.35, THREE.MathUtils.smoothstep(local, 0.12, 0.88));
      const vertical = THREE.MathUtils.lerp(-0.85, 1.4, THREE.MathUtils.smoothstep(local, 0.14, 0.86));
      ship.group.position.copy(camera.position)
        .addScaledVector(forward, distance)
        .addScaledVector(right, lateral)
        .addScaledVector(up, vertical);

      const passHeading = new THREE.Vector3()
        .addScaledVector(right, 0.40)
        .addScaledVector(up, 0.25)
        .addScaledVector(forward, -0.88)
        .normalize();
      const heading = forward.clone().negate().lerp(passHeading, turn).normalize();
      ship.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), heading);
      ship.group.rotateZ(-0.28 * Math.sin(pass * Math.PI));
      const size = THREE.MathUtils.lerp(0.62, 1.2, approach) * (1 - recede * 0.28);
      ship.group.scale.setScalar(0.64 * size);
    } else {
      ship.shipPoints.material.opacity = 0;
      ship.wakePoints.material.opacity = 0;
      setSceneOpacity(ship.frame, 0);
    }

    avatarStage.rotation.y = -0.12 + Math.sin(p * 4) * 0.1;
    setSceneOpacity(avatarStage, smoothWindow(p, 0.90, 1.04, 0.05));
    const delta = previousAnimationTime ? Math.min(0.05, Math.max(0, time - previousAnimationTime)) : 0;
    previousAnimationTime = time;
    if (mixer && avatarAction) mixer.update(delta);
    renderer.render(scene, camera);
  };

  return {
    resize,
    draw,
    dispose() {
      disposed = true;
      scene.traverse((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) {
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
