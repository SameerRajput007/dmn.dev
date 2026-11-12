import * as THREE from "three";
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
    colors.set(ember ? [0.82, 0.26, 0.15] : [0.20, 0.34, 0.58], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size: 0.026,
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    blending: THREE.NormalBlending,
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
  const blue = new THREE.Color(0x345fae);
  const ember = new THREE.Color(0xe45d43);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    const wave = Math.sin(angle * 3.2 + y * 19) * Math.cos(angle * 1.8 - y * 8);
    const roughness = 3.55 + wave * 0.13;
    positions.set([Math.cos(angle) * radius * roughness, y * roughness, Math.sin(angle) * radius * roughness], i * 3);
    const color = (wave > 0.52 || (y > 0.42 && Math.sin(angle * 5) > 0.15) ? ember : blue).clone();
    color.multiplyScalar(0.52 + (i % 97) / 180);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.031);
}

function createParticleShip(count = 2600) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x3e69af);
  const ember = new THREE.Color(0xe25d42);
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
  const blue = new THREE.Color(0x4168aa);
  const ember = new THREE.Color(0xe25f45);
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

function createParticleCrew(count = 5400) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x426bb5);
  const ember = new THREE.Color(0xe35b40);
  let seed = 827;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i += 1) {
    const region = random();
    let x; let y; let z;
    if (region < 0.19) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random()) * 0.34;
      x = Math.cos(a) * r; y = 1.72 + Math.sin(a) * r; z = (random() - 0.5) * 0.16;
    } else if (region < 0.56) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random());
      x = Math.cos(a) * r * 0.62; y = 0.76 + Math.sin(a) * r * 0.72; z = (random() - 0.5) * 0.22;
    } else if (region < 0.76) {
      const side = random() > 0.5 ? 1 : -1;
      const t = random();
      x = side * (0.34 + t * 0.58); y = 1.28 - t * 0.92; z = (random() - 0.5) * 0.18;
    } else {
      const side = random() > 0.5 ? 1 : -1;
      const t = random();
      x = side * (0.2 + (random() - 0.5) * 0.22 + t * 0.12); y = 0.42 - t * 1.14; z = (random() - 0.5) * 0.2;
    }
    positions.set([x + (random() - 0.5) * 0.045, y + (random() - 0.5) * 0.045, z], i * 3);
    const color = (y > 1.35 && random() > 0.24 ? ember : blue).clone();
    color.multiplyScalar(0.6 + random() * 0.42);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.03);
}

function createMiningTown(count = 4300) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(0x426bb5);
  const ember = new THREE.Color(0xe45d43);
  let seed = 419;
  const random = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i += 1) {
    const a = random() * Math.PI * 2;
    const band = random();
    let x; let y; let z;
    if (band < 0.35) {
      const r = 1.15 + random() * 2.65;
      x = Math.cos(a) * r; z = Math.sin(a) * r * 0.46; y = -0.68 + Math.sin(a * 5) * 0.24 + (random() - 0.5) * 0.2;
    } else if (band < 0.78) {
      const tower = Math.floor(random() * 14);
      const theta = tower / 14 * Math.PI * 2;
      const height = 0.6 + random() * (tower % 4 === 0 ? 2.5 : 1.4);
      const radius = 0.7 + random() * 2.2;
      x = Math.cos(theta) * radius + (random() - 0.5) * 0.22;
      z = Math.sin(theta) * radius * 0.46 + (random() - 0.5) * 0.18;
      y = random() * height - 0.2;
    } else {
      const r = 0.4 + random() * 2.3;
      x = Math.cos(a) * r; z = Math.sin(a) * r * 0.48; y = 0.35 + (random() - 0.5) * 0.1;
    }
    positions.set([x, y, z], i * 3);
    const color = (y > 1.2 && random() > 0.4 ? ember : blue).clone();
    color.multiplyScalar(0.56 + random() * 0.45);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.031);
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

export function createJourneyScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.6));
  renderer.setClearColor(0xf0eee8, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xf0eee8, 0.009);
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 140);
  camera.position.set(0, 0, 10);

  scene.add(new THREE.HemisphereLight(0xbddcff, 0x15151c, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffe7d4, 2.1);
  keyLight.position.set(-3, 5, 6);
  scene.add(keyLight);

  const starfield = createStars(window.innerWidth < 720 ? 1800 : 4200);
  scene.add(starfield.points);

  const loopGroup = new THREE.Group();
  const loopGeometry = new THREE.TorusGeometry(4.5, 0.012, 4, 120);
  const loopMaterial = new THREE.MeshBasicMaterial({ color: 0x706f6a, transparent: true, opacity: 0.12 });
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
  const planetRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.009, 3, 180),
    new THREE.MeshBasicMaterial({ color: 0xd95842, transparent: true, opacity: 0.55 }),
  );
  planetRing.rotation.set(0.7, 0.2, 0.15);
  planetGroup.add(planetRing);
  planetGroup.position.set(2.7, 0.15, -12.5);
  scene.add(planetGroup);

  const crew = new THREE.Group();
  const firstCrew = createParticleCrew();
  firstCrew.position.x = -0.62;
  firstCrew.scale.setScalar(1.08);
  const secondCrew = createParticleCrew(3000);
  secondCrew.position.x = 0.72;
  secondCrew.scale.setScalar(0.82);
  crew.add(firstCrew, secondCrew);
  crew.position.set(-2.3, -1.1, -25.5);
  scene.add(crew);

  const planetFamily = new THREE.Group();
  [
    { x: -3.5, y: 0.8, z: 0, scale: 0.54 },
    { x: 0.2, y: 1.4, z: -0.6, scale: 0.35 },
    { x: 3.7, y: 0.3, z: -0.2, scale: 0.94 },
    { x: 1.5, y: -2.1, z: 0.4, scale: 0.42 },
  ].forEach(({ x, y, z, scale }) => {
    const orb = createParticlePlanet(1900);
    orb.position.set(x, y, z);
    orb.scale.setScalar(scale);
    planetFamily.add(orb);
  });
  planetFamily.position.set(0.8, 0, -32);
  scene.add(planetFamily);

  const mining = new THREE.Group();
  mining.add(createMiningTown());
  mining.position.set(-0.5, -0.2, -38.5);
  scene.add(mining);

  const ship = makeShip();
  ship.add(createParticleShip());
  ship.position.set(-1, 0.1, -22);
  ship.rotation.y = Math.PI;
  scene.add(ship);

  const market = new THREE.Group();
  market.add(createOrbitalMarket());
  const marketRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.1, 0.012, 4, 160),
    new THREE.MeshBasicMaterial({ color: 0x526eaa, transparent: true, opacity: 0.25 }),
  );
  marketRing.rotation.x = Math.PI / 2.4;
  market.add(marketRing);
  market.position.set(0.2, 0, -40.5);
  scene.add(market);

  const fleet = new THREE.Group();
  [
    { x: -4.3, y: -0.5, scale: 0.74 },
    { x: 0.4, y: 0.6, scale: 1.08 },
    { x: 4.6, y: -0.25, scale: 0.83 },
  ].forEach(({ x, y, scale }) => {
    const craft = new THREE.Group();
    craft.add(createParticleShip(1700));
    craft.position.set(x, y, (Math.abs(x) - 1.5) * 0.28);
    craft.scale.setScalar(scale);
    fleet.add(craft);
  });
  fleet.position.set(0.4, 0, -44);
  scene.add(fleet);

  const closingCrew = new THREE.Group();
  closingCrew.add(createParticleCrew(9000));
  closingCrew.position.set(0.4, -2.2, -49);
  closingCrew.scale.setScalar(1.25);
  scene.add(closingCrew);

  const resize = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };

  const draw = (progress, pointer = { x: 0, y: 0 }, time = 0) => {
    const p = THREE.MathUtils.clamp(progress, 0, 1);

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
    const planetZoom = 0.72 + THREE.MathUtils.smoothstep(p, 0.14, 0.28) * 0.54;
    planetGroup.scale.setScalar(planetZoom);
    ship.rotation.z = Math.sin(p * 6 + time * 0.08) * 0.035;
    ship.position.x = -1 + Math.sin((p - 0.28) * Math.PI * 4) * 1.2;
    ship.position.y = 0.1 + Math.sin(p * Math.PI * 5 + time * 0.06) * 0.14;
    market.rotation.y = -p * 0.34 + time * 0.01;
    crew.rotation.y = Math.sin(p * 8 + time * 0.08) * 0.16;
    crew.position.x = -2.3 + Math.sin(p * 12) * 0.7;
    planetFamily.rotation.y = p * 0.55 + time * 0.01;
    mining.rotation.y = -0.18 + Math.sin(p * 9) * 0.09;
    fleet.rotation.y = p * 0.34 + time * 0.012;
    fleet.position.x = Math.sin(p * 9) * 0.7;
    closingCrew.rotation.y = -0.1 + Math.sin(p * 5 + time * 0.05) * 0.08;
    setSceneOpacity(planetGroup, smoothWindow(p, 0.12, 0.33, 0.065));
    setSceneOpacity(ship, smoothWindow(p, 0.29, 0.47, 0.065));
    setSceneOpacity(market, smoothWindow(p, 0.64, 0.81, 0.07));
    setSceneOpacity(crew, smoothWindow(p, 0.30, 0.48, 0.065));
    setSceneOpacity(planetFamily, smoothWindow(p, 0.43, 0.62, 0.07));
    setSceneOpacity(mining, smoothWindow(p, 0.58, 0.75, 0.07));
    setSceneOpacity(fleet, smoothWindow(p, 0.72, 0.90, 0.075));
    setSceneOpacity(closingCrew, smoothWindow(p, 0.82, 0.98, 0.07));
    renderer.render(scene, camera);
  };

  return {
    resize,
    draw,
    dispose() {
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
