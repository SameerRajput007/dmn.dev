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
    float width = aspect < 0.85 ? 1.0 : 0.66;
    float center = aspect < 0.85 ? 0.5 : mix(0.72, 0.63, smoothstep(0.6, 0.85, p));
    vec2 sideUv = imageUv(uv, imageAspects.x, center, width);
    vec2 angleUv = imageUv(uv, imageAspects.y, center, width);
    vec2 frontUv = imageUv(uv, imageAspects.z, center, width);

    float grain = hash(floor(uv * vec2(190.0, 125.0)));
    float assemble = smoothstep(0.53, 0.75, p);
    float disperse = smoothstep(0.90, 0.99, p);
    float fragments = (1.0 - assemble) + disperse;
    vec2 drift = pointer * 0.006 + vec2(
      sin(uv.y * 80.0 + grain * 6.28 + time * 0.05),
      cos(uv.x * 60.0 + grain * 6.28 - time * 0.04)
    ) * fragments * 0.12;

    vec4 portrait = samplePortrait(sidePhoto, sideUv, drift);
    portrait = mix(portrait, samplePortrait(threeQuarterPhoto, angleUv, drift), smoothstep(0.62, 0.70, p));
    portrait = mix(portrait, samplePortrait(frontPhoto, frontUv, drift), smoothstep(0.73, 0.81, p));

    float reveal = smoothstep(grain - 0.11, grain + 0.11, assemble);
    float dissolve = 1.0 - smoothstep(grain - 0.11, grain + 0.11, disperse);
    float leftFade = aspect < 0.85 ? 1.0 : smoothstep(0.26, 0.55, uv.x);
    float vertical = smoothstep(0.0, 0.13, uv.y);
    float alpha = portrait.a * reveal * dissolve * leftFade * vertical;
    vec3 warmImage = portrait.rgb * vec3(1.08, 0.90, 0.88);
    gl_FragColor = vec4(warmImage, alpha);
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
  planetGroup.position.set(4.7, 0.5, -12);
  scene.add(planetGroup);

  const ship = makeShip();
  ship.position.set(-1.1, 0.4, -20);
  ship.rotation.y = Math.PI;
  scene.add(ship);

  const projects = makeProjectConstellation();
  projects.position.set(0, 0, -31);
  scene.add(projects);

  const avatarStage = new THREE.Group();
  avatarStage.position.set(3.4, -1.8, -45);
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

    const angle = p * Math.PI * 2.1;
    camera.position.set(Math.sin(angle) * 1.8, Math.cos(angle * 0.62) * 0.75, 10 - p * 54);
    camera.lookAt(Math.sin(angle + 0.35) * 0.55, Math.cos(angle * 0.6) * 0.22, camera.position.z - 17);
    camera.rotation.z += Math.sin(angle) * 0.018;

    starfield.points.rotation.z = -p * 0.46;
    loopGroup.rotation.z = p * 0.32;
    planetGroup.rotation.y = p * 1.3 + time * 0.018;
    planetGroup.position.y = 0.5 + Math.sin(p * Math.PI * 2) * 0.55;
    ship.rotation.z = Math.sin(p * 10 + time * 0.16) * 0.08;
    ship.position.y = 0.4 + Math.sin(p * Math.PI * 4 + time * 0.12) * 0.3;
    projects.rotation.y = p * 0.7 + time * 0.025;
    avatarStage.rotation.y = -0.18 + Math.sin(p * 6) * 0.22;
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
