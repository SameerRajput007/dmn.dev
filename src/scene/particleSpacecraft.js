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
  const color = new Float32Array(count * 3);
  const detail = new Float32Array(count);
  let seed = 193;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const blue = new THREE.Color("#487cc1"), violet = new THREE.Color("#605a91");
  const red = new THREE.Color("#e15c50"), gold = new THREE.Color("#e6b432");
  const tint = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const y = position[i * 3 + 1], z = position[i * 3 + 2];
    random(); random(); random(); // Keep the approved seeded color variation.
    const heat = ease(-z - y * 1.7, 0.65, 3.45);
    tint.copy(blue).lerp(violet, ease(-y, -0.12, 0.32) * 0.6);
    tint.lerp(red, ease(heat, 0.0, 0.75));
    tint.lerp(gold, ease(heat, 0.73, 1));
    tint.multiplyScalar(0.82 * (0.88 + random() * 0.30));
    color.set([tint.r, tint.g, tint.b], i * 3);
    detail[i] = random();
  }
  return { position, color, detail };
}

// Reference behavior: fixed hull points, compound rotation, a camera dolly/FOV
// change, then a depth-of-field exit. The separate projection affects only ships.
export const flightWindows = [[0.015, 0.30], [0.335, 0.605], [0.64, 0.91]];
const flightModels = [0, 1, 0];
const phase = (t, a, b) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const powerInOut = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const mix = THREE.MathUtils.lerp;

export function spacecraftPose(progress, compact = false, reduced = false) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (reduced) return {
    model: 0, x: compact ? 0.5 : 5.0, y: compact ? -3 : 1, shipZ: -16,
    cameraZ: 0, fov: 55, yaw: -1.12, pitch: 0.50, roll: -0.55,
    wrapperYaw: 0, wrapperRoll: 0, focusNear: 4, focusFar: 75,
    nearFade: 4, farFade: 150, opacity: p < 0.66 ? 0.8 : 0,
  };
  const routeIndex = flightWindows.findIndex(([a, b]) => p >= a && p <= b);
  const window = flightWindows[routeIndex];
  const t = window ? phase(p, ...window) : 0;
  const approach = powerInOut(phase(t, 0, 0.64));
  const turn = powerInOut(phase(t, 0.08, 0.62));
  const pass = phase(t, 0.72, 1) ** 2;
  // Fly beneath the viewer: reveal the dorsal hull before leaving the frame.
  const dive = ease(t, 0.64, 0.94);
  const exit = phase(t, 0.72, 1);
  const dolly = ease(t, 0.40, 0.90);
  return {
    model: flightModels[Math.max(0, routeIndex)],
    // World units in the spacecraft camera's frame, not viewport coordinates.
    x: mix(-53, 0, approach),
    y: mix(35, 0, approach) - 23 * exit ** 1.6,
    shipZ: mix(-180, -14, approach) + pass * 5,
    cameraZ: -2.2 * dolly,
    fov: 55 + 16 * ease(t, 0.14, 0.48) - 16 * ease(t, 0.48, 0.86),
    // Baked noses point along -Z; a half-turn faces the camera at +Z.
    yaw: mix(-0.20, -Math.PI, turn),
    pitch: mix(0.12, 0, turn) + 0.95 * dive,
    roll: mix(0.55, 0, turn),
    wrapperYaw: 0.18 * (1 - turn),
    wrapperRoll: 0,
    focusNear: 4 + 4 * ease(t, 0.86, 1), focusFar: 75,
    nearFade: 4, farFade: 150,
    opacity: window ? 1 - ease(t, 0.88, 1) : 0,
  };
}

// Same depth window as the shader, exposed for quantitative regression checks.
export function spacecraftFocus(depth, pose) {
  return ease(depth, pose.focusNear - pose.nearFade, pose.focusNear)
    * (1 - ease(depth, pose.focusFar, pose.focusFar + pose.farFade));
}

export function createParticleSpacecraft(compact) {
  const group = new THREE.Group();
  const controller = new AbortController();
  let disposed = false;
  let selectedModel = 0;
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, vertexColors: true,
    uniforms: {
      shipProjection: { value: new THREE.Matrix4() },
      focusNear: { value: 4 }, focusFar: { value: 75 },
      nearFade: { value: 4 }, farFade: { value: 150 },
      opacity: { value: 1 }, pixelRatio: { value: 1 },
    },
    vertexShader: `
      attribute float aDetail;
      uniform mat4 shipProjection;
      uniform float focusNear;
      uniform float focusFar;
      uniform float nearFade;
      uniform float farFade;
      uniform float pixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vBlur;
      void main() {
        // Never displace the approved surface. Reveal and exit depend on depth.
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float depth = -mv.z;
        float focus = smoothstep(focusNear - nearFade, focusNear, depth)
          * (1.0 - smoothstep(focusFar, focusFar + farFade, depth));
        vBlur = 1.0 - focus;
        vAlpha = focus * (0.40 + aDetail * 0.42);
        vColor = color;
        gl_Position = shipProjection * mv;
        gl_PointSize = (clamp(22.0 / max(1.0, depth), 1.05, 3.0)
          + vBlur * 4.5) * pixelRatio;
        // Cull points behind the isolated camera and outside its focus range.
        if (depth < 0.1 || focus < 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
        }
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vBlur;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float alpha = (1.0 - smoothstep(mix(0.16, 0.0, vBlur), 0.5, r)) * opacity * vAlpha;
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
    points.renderOrder = 10;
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
    geometry.setAttribute("color", new THREE.BufferAttribute(data.color, 3));
    geometry.setAttribute("aDetail", new THREE.BufferAttribute(data.detail, 1));
    clouds[index].geometry.dispose();
    clouds[index].geometry = geometry;
    select(selectedModel);
  }));
  const projectionCamera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  const wrapper = new THREE.Quaternion();
  const wrapperEuler = new THREE.Euler(0, 0, 0, "ZXY");
  const update = (pose, aspect, pixelRatio) => {
    select(pose.model);
    projectionCamera.fov = pose.fov;
    projectionCamera.aspect = aspect;
    projectionCamera.updateProjectionMatrix();
    material.uniforms.shipProjection.value.copy(projectionCamera.projectionMatrix);
    const narrow = aspect < 1;
    // Mobile framing changes only this layer, not the portfolio camera.
    group.position.set(pose.x * (narrow ? 0.35 : 1),
      pose.y * (narrow ? 0.5 : 1) - (narrow ? 2 : 0), pose.shipZ - pose.cameraZ);
    group.rotation.set(pose.pitch, pose.yaw, pose.roll, "ZXY");
    wrapper.setFromEuler(wrapperEuler.set(0, pose.wrapperYaw, pose.wrapperRoll));
    group.quaternion.premultiply(wrapper);
    group.scale.setScalar(narrow ? 0.58 : 1.2);
    for (const name of ['focusNear', 'focusFar', 'nearFade', 'farFade', 'opacity']) {
      material.uniforms[name].value = pose[name];
    }
    material.uniforms.pixelRatio.value = pixelRatio;
    group.visible = pose.opacity > 0;
  };
  // Failed model loads leave only that ship hidden; the surrounding site stays usable.
  return { group, material, ready, select, update, cancelLoading() { disposed = true; controller.abort(); } };
}
