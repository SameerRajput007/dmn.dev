import * as THREE from "three";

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

function cameraAt(progress, pose) {
  let index = 0;
  while (index < cameraStops.length - 1 && progress > cameraStops[index + 1].p) index += 1;
  if (index === cameraStops.length - 1) {
    const last = cameraStops[index];
    pose.position.set(last.x, last.y, last.z);
    pose.target.set(last.tx, last.ty, last.tz);
    pose.roll = last.roll;
    pose.fov = last.fov;
    return;
  }
  const a = cameraStops[index];
  const b = cameraStops[index + 1];
  const linear = THREE.MathUtils.clamp((progress - a.p) / Math.max(b.p - a.p, 0.0001), 0, 1);
  const t = THREE.MathUtils.smoothstep(linear, 0, 1);
  const before = cameraStops[Math.max(0, index - 1)];
  const after = cameraStops[Math.min(cameraStops.length - 1, index + 2)];
  const mix = (key) => Math.abs(b[key] - a[key]) < 0.0001 ? a[key] : catmullRom(before[key], a[key], b[key], after[key], t);
  pose.position.set(mix("x"), mix("y"), mix("z"));
  pose.target.set(mix("tx"), mix("ty"), mix("tz"));
  pose.roll = THREE.MathUtils.clamp(mix("roll"), -0.035, 0.035);
  pose.fov = THREE.MathUtils.clamp(mix("fov"), 42, 52);
}


export function createJourneyOpening(canvas, mobile) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : window.innerWidth < 720 ? 1.25 : 1.6));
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

  // Camera-relative dotted depth gates: scroll moves the viewer through
  // concentric rings without changing the world camera or encounters.
  const loopGroup = new THREE.Group();
  const loopCount = 7;
  const loopSpacing = 5.5;
  const loopDots = 104;
  const loopPositions = new Float32Array(loopDots * 3);
  for (let i = 0; i < loopDots; i++) {
    const angle = i / loopDots * Math.PI * 2;
    loopPositions.set([Math.cos(angle) * 4.5, Math.sin(angle) * 4.5, 0], i * 3);
  }
  const loopGeometry = new THREE.BufferGeometry();
  loopGeometry.setAttribute("position", new THREE.BufferAttribute(loopPositions, 3));
  for (let i = 0; i < loopCount; i++) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        alpha: { value: 0 },
        pixelRatio: { value: renderer.getPixelRatio() },
        tint: { value: new THREE.Color(0xff5034) },
      },
      vertexShader: `
        uniform float pixelRatio;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(3.0 + 12.0 / max(1.0, -mv.z), 3.0, 5.5) * pixelRatio;
        }
      `,
      fragmentShader: `
        uniform float alpha;
        uniform vec3 tint;
        void main() {
          float dotMask = 1.0 - smoothstep(0.34, 0.5, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, alpha * dotMask);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    const ring = new THREE.Points(loopGeometry, material);
    ring.frustumCulled = false;
    loopGroup.add(ring);
  }
  camera.add(loopGroup);

  if (!camera.parent) scene.add(camera);

  const resizeCamera = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };

  const pose = { position: new THREE.Vector3(), target: new THREE.Vector3(), roll: 0, fov: 49 };
  const drawOpening = (p, pointer, reducedMotion, darkTheme = document.documentElement.dataset.theme === "dark") => {
    cameraAt(p, pose);
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * 0.18;
    camera.position.y += pointer.y * 0.12;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.material.opacity = 0.9 * THREE.MathUtils.smoothstep(p, 0.005, 0.065);
    starfield.points.rotation.z = -p * 0.28;
    // Opening arrival only: finish fading before the About beat (1/22).
    const openingEnd = 0.015;
    const openingAlpha = 1 - THREE.MathUtils.smoothstep(p, openingEnd * 0.65, openingEnd);
    loopGroup.visible = openingAlpha > 0;
    const loopTravel = reducedMotion ? 0 : Math.min(p / openingEnd, 1) * 16;
    const loopSpan = loopCount * loopSpacing;
    loopGroup.children.forEach((ring, i) => {
      const depth = 1 + ((i * loopSpacing + 9 - loopTravel) % loopSpan + loopSpan) % loopSpan;
      ring.position.z = -depth;
      const near = THREE.MathUtils.smoothstep(depth, 2.5, 6);
      const far = 1 - THREE.MathUtils.smoothstep(depth, 25, 36);
      ring.material.uniforms.tint.value.setHex(darkTheme ? 0xff795e : 0x9b382b);
      ring.material.uniforms.alpha.value = 0.92 * near * far * openingAlpha;
      ring.material.uniforms.pixelRatio.value = renderer.getPixelRatio();
    });
  };

  const disposeScene = () => {
    scene.traverse((item) => {
      item.geometry?.dispose();
      if (item.material) {
        const materials = Array.isArray(item.material) ? item.material : [item.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
  };

  return { renderer, scene, camera, resizeCamera, drawOpening, disposeScene };
}
