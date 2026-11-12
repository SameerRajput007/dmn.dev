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
    float center = aspect < 0.85 ? 0.5 : mix(0.52, 0.34, smoothstep(0.78, 0.94, p));
    vec2 sideUv = imageUv(uv, imageAspects.x, center, width);
    vec2 angleUv = imageUv(uv, imageAspects.y, center, width);
    vec2 frontUv = imageUv(uv, imageAspects.z, center, width);

    float grain = hash(floor(uv * vec2(330.0, 270.0)));
    float assemble = smoothstep(0.79, 0.93, p);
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

function makeShip() {
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 2.7, 5, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9bd7ff, wireframe: true, transparent: true, opacity: 0.9 }),
  );
  hull.rotation.x = -Math.PI / 2;
  ship.add(hull);

  const wings = new THREE.BufferGeometry();
  wings.setAttribute("position", new THREE.Float32BufferAttribute([
    0, 0, 0.2, -2.2, 0, 0.9, -0.25, 0, 1.15,
    0, 0, 0.2, 2.2, 0, 0.9, 0.25, 0, 1.15,
    -2.2, 0, 0.9, -0.8, 0, -0.1, -0.25, 0, 1.15,
    2.2, 0, 0.9, 0.8, 0, -0.1, 0.25, 0, 1.15,
  ], 3));
  ship.add(new THREE.LineSegments(wings, new THREE.LineBasicMaterial({ color: 0xff694c, transparent: true, opacity: 0.9 })));
  return ship;
}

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

function createParticlePlanet(count = 4200) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x78bfff);
  const ember = new THREE.Color(0xff6347);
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

function createParticleShip(count = 2600) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x82c9ff);
  const ember = new THREE.Color(0xff6848);
  let seed = 193;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i += 1) {
    const wing = random() > 0.52;
    const side = random() > 0.5 ? 1 : -1;
    const along = random();
    const spread = wing ? (0.12 + along * 2.05) : (0.08 + along * 0.36);
    const x = side * spread + (random() - 0.5) * 0.08;
    const z = wing ? 0.88 - along * 1.2 + (random() - 0.5) * 0.16 : 1.45 - along * 3.0;
    const y = (random() - 0.5) * (wing ? 0.1 : 0.28);
    positions.set([x, y, z], i * 3);
    const color = (random() > 0.82 || (z > 0.85 && random() > 0.28) ? ember : blue).clone();
    color.multiplyScalar(0.62 + random() * 0.52);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.032);
}

function createOrbitalMarket(count = 3800) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x78bfff);
  const ember = new THREE.Color(0xff704b);
  let seed = 521;
  const random = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i += 1) {
    const a = random() * Math.PI * 2;
    const band = random();
    let x; let y; let z;
    if (band < 0.34) {
      const r = 2.2 + random() * 1.2;
      x = Math.cos(a) * r; z = Math.sin(a) * r; y = -0.55 + (random() - 0.5) * 0.08;
    } else if (band < 0.7) {
      const tower = Math.floor(random() * 11);
      const theta = (tower / 11) * Math.PI * 2;
      const height = 0.35 + random() * (tower % 3 === 0 ? 2.2 : 1.35);
      x = Math.cos(theta) * (1.2 + random() * 1.2) + (random() - 0.5) * 0.16;
      z = Math.sin(theta) * (1.2 + random() * 1.2) + (random() - 0.5) * 0.16;
      y = random() * height - 0.25;
    } else {
      const r = 0.3 + random() * 1.8;
      x = Math.cos(a) * r; z = Math.sin(a) * r; y = 0.85 + (random() - 0.5) * 0.06;
    }
    positions.set([x, y, z], i * 3);
    const color = (random() > 0.88 || (y > 0.7 && random() > 0.4) ? ember : blue).clone();
    color.multiplyScalar(0.58 + random() * 0.5);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.033);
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
  { p: 0.00, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0 },
  { p: 0.09, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0 },
  { p: 0.17, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014 },
  { p: 0.25, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014 },
  { p: 0.34, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012 },
  { p: 0.43, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012 },
  { p: 0.52, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018 },
  { p: 0.61, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018 },
  { p: 0.70, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012 },
  { p: 0.78, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012 },
  { p: 0.88, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0 },
  { p: 1.00, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0 },
];

function cameraAt(progress) {
  let index = 0;
  while (index < cameraStops.length - 1 && progress > cameraStops[index + 1].p) index += 1;
  if (index === cameraStops.length - 1) {
    const last = cameraStops[index];
    return { position: new THREE.Vector3(last.x, last.y, last.z), target: new THREE.Vector3(last.tx, last.ty, last.tz), roll: last.roll };
  }
  const a = cameraStops[index];
  const b = cameraStops[index + 1];
  const t = THREE.MathUtils.smoothstep(progress, a.p, b.p);
  const mix = (key) => THREE.MathUtils.lerp(a[key], b[key], t);
  return { position: new THREE.Vector3(mix("x"), mix("y"), mix("z")), target: new THREE.Vector3(mix("tx"), mix("ty"), mix("tz")), roll: mix("roll") };
}

function makeProjectConstellation() {
  const group = new THREE.Group();
  const colors = [0xff6748, 0x8bcfff, 0xa291ff];
  colors.forEach((color, index) => {
    const node = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.9 }),
    );
    node.position.set((index - 1) * 2.35, index === 1 ? 0.9 : -0.48, 0);
    group.add(node);
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.009, 5, 56),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.46 }),
    );
    orbit.position.copy(node.position);
    orbit.rotation.x = Math.PI / 2.3;
    group.add(orbit);
  });
  return group;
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

  const planetGroup = new THREE.Group();
  planetGroup.add(createParticlePlanet());
  const planet = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.4, 3),
    new THREE.MeshBasicMaterial({ color: 0x54657c, wireframe: true, transparent: true, opacity: 0.42 }),
  );
  planetGroup.add(planet);
  planetGroup.add(new THREE.Mesh(
    new THREE.SphereGeometry(2.32, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0x18394e, transparent: true, opacity: 0.18, side: THREE.BackSide }),
  ));
  const planetRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.016, 5, 160),
    new THREE.MeshBasicMaterial({ color: 0xff6748, transparent: true, opacity: 0.72 }),
  );
  planetRing.rotation.set(0.7, 0.2, 0.15);
  planetGroup.add(planetRing);
  planetGroup.position.set(2.7, 0.15, -12.5);
  scene.add(planetGroup);

  const ship = makeShip();
  ship.add(createParticleShip());
  ship.position.set(-1, 0.1, -22);
  ship.rotation.y = Math.PI;
  scene.add(ship);

  const market = new THREE.Group();
  market.add(createOrbitalMarket());
  const marketRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.1, 0.012, 4, 160),
    new THREE.MeshBasicMaterial({ color: 0x80c7ff, transparent: true, opacity: 0.34 }),
  );
  marketRing.rotation.x = Math.PI / 2.4;
  market.add(marketRing);
  market.position.set(0, 0, -33);
  scene.add(market);

  const projects = makeProjectConstellation();
  projects.position.set(0, 0, -42);
  scene.add(projects);

  const avatarStage = new THREE.Group();
  avatarStage.position.set(0, -1.8, -49);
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
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.rotation.z = -p * 0.28;
    loopGroup.rotation.z = p * 0.8;
    planetGroup.rotation.y = p * 0.42 + time * 0.012;
    planetGroup.position.y = 0.15 + Math.sin(p * Math.PI * 3) * 0.16;
    ship.rotation.z = Math.sin(p * 6 + time * 0.08) * 0.035;
    ship.position.y = 0.1 + Math.sin(p * Math.PI * 5 + time * 0.06) * 0.14;
    market.rotation.y = -p * 0.24 + time * 0.01;
    projects.rotation.y = p * 0.3 + time * 0.012;
    avatarStage.rotation.y = -0.12 + Math.sin(p * 4) * 0.1;
    setSceneOpacity(planetGroup, smoothWindow(p, 0.12, 0.33, 0.065));
    setSceneOpacity(ship, smoothWindow(p, 0.29, 0.47, 0.065));
    setSceneOpacity(market, smoothWindow(p, 0.46, 0.66, 0.07));
    setSceneOpacity(projects, smoothWindow(p, 0.64, 0.83, 0.065));
    setSceneOpacity(avatarStage, smoothWindow(p, 0.76, 0.92, 0.07));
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
