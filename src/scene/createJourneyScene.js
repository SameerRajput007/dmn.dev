import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createParticleSpacecraft, spacecraftPose } from "./particleSpacecraft.js";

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
    size: 0.012,
    vertexColors: true,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return { points: new THREE.Points(geometry, material), geometry, material };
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

  const starfield = createStars(window.innerWidth < 720 ? 350 : 750);
  scene.add(starfield.points);

  const ship = createParticleSpacecraft(window.innerWidth < 720);
  // Camera-relative staging preserves a readable silhouette at every viewport.
  camera.add(ship.points);
  scene.add(camera);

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

  const draw = (progress, pointer = { x: 0, y: 0 }, time = 0, reducedMotion = false) => {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    uniforms.progress.value = p;
    uniforms.pointer.value.set(pointer.x, pointer.y);
    uniforms.time.value = time;

    const pose = cameraAt(reducedMotion ? 0 : p);
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * 0.18;
    camera.position.y += pointer.y * 0.12;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.rotation.z = -p * 0.28;
    const compact = camera.aspect < 1;
    const shipPose = spacecraftPose(p, compact, reducedMotion);
    const distance = 10;
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance;
    const halfWidth = halfHeight * camera.aspect;
    ship.points.position.set(shipPose.x * halfWidth, shipPose.y * halfHeight, -distance);
    ship.points.rotation.set(shipPose.pitch, shipPose.yaw, shipPose.roll, "YXZ");
    // Size is a fraction of the available half-width; cap portrait height too.
    const scale = Math.min(halfWidth * shipPose.size / 2.5, halfHeight * 0.55);
    ship.points.scale.setScalar(scale);
    ship.material.uniforms.dispersion.value = shipPose.scatter;
    ship.material.uniforms.opacity.value = shipPose.opacity * 0.82;
    ship.material.uniforms.pointSize.value = renderer.getPixelRatio() * (compact ? 1.15 : 1.35);
    ship.points.visible = shipPose.opacity > 0;

    avatarStage.visible = p > 0.90;
    portraitPlane.visible = p > 0.91;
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
