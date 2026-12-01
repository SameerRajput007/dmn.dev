import * as THREE from "three";

import { bakeDensityAsync, fieldExtent, fieldSize, makeNoiseLattice } from "./nebulaDensity.js";

function createNoiseTexture() {
  const texture = new THREE.Data3DTexture(makeNoiseLattice(), 32, 32, 32);
  texture.format = THREE.RedFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

const screenVertex = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.99998, 1.0);
  }
`;

const volumeFragment = /* glsl */`
  varying vec2 vUv;
  uniform highp sampler3D uNoise;
  uniform highp sampler3D uDensity;
  uniform vec3 uExtent;
  uniform float uReady;
  uniform vec3 uOrigin;
  uniform mat4 uCamera;
  uniform vec2 uRayScale;
  uniform float uDrift;
  uniform float uLight;
  uniform float uSteps;

  float noise3(vec3 p) {
    return texture(uNoise, p / 32.0).r;
  }

  vec4 field(vec3 p) {
    return texture(uDensity, p / (uExtent * 2.0) + 0.5);
  }

  vec2 compactSource(vec3 center, vec3 origin, vec3 direction, float radius) {
    vec3 offset = center - origin;
    float t = dot(offset, direction) / dot(direction, direction);
    vec3 separation = offset - t * direction;
    float distance2 = dot(separation, separation) / (radius * radius);
    return vec2(t, 0.78 * exp(-distance2) + 0.22 * exp(-distance2 * 0.11));
  }

  void main() {
    vec3 direction = normalize(mat3(uCamera) * vec3((vUv * 2.0 - 1.0) * uRayScale, -1.0));
    float depthRate = max(-direction.z, 0.10);
    float near = max(1.0, (325.0 + uOrigin.z) / depthRate);
    float far = (702.0 + uOrigin.z) / depthRate;
    if (uReady < 0.5 || far <= near || direction.z >= 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Anchor quadrature to the world slab. Only the first clipped interval
    // changes length as the camera passes a plane in the density field.
    float stepLength = (377.0 / depthRate) / uSteps;
    float entry = (325.0 + uOrigin.z) / depthRate;
    float firstBin = floor(max(0.0, near - entry) / stepLength);
    float firstEnd = min(far, entry + (firstBin + 1.0) * stepLength);
    float firstLength = max(0.0, firstEnd - near);
    vec3 fieldDirection = direction / vec3(168.0, 124.0, 164.0);
    fieldDirection.xy += vec2(-0.23, 0.12) * fieldDirection.z;
    vec3 fieldOrigin = (uOrigin - vec3(-7.0, 4.0, -512.0)) / vec3(168.0, 124.0, 164.0);
    fieldOrigin.xy += vec2(-0.23, 0.12) * fieldOrigin.z;
    fieldOrigin.z += uDrift;
    // Compact young stars sit inside the volume. Integrate them at their ray
    // depth to avoid missing a core between successive march samples.
    vec2 eastStar = compactSource(vec3(0.39, -0.06, -0.63), fieldOrigin, fieldDirection, 0.009);
    vec2 southStar = compactSource(vec3(0.54, -0.25, -0.75), fieldOrigin, fieldDirection, 0.008);
    eastStar.y *= step(near, eastStar.x) * step(eastStar.x, far);
    southStar.y *= step(near, southStar.x) * step(southStar.x, far);
    bool crossesStar = eastStar.y + southStar.y > 0.001;
    vec3 accumulated = vec3(0.0);
    float transmission = 1.0;
    float starCoverage = 0.0;
    for (int i = 0; i < 64; i++) {
      float sampleIndex = float(i);
      if (firstBin + sampleIndex >= uSteps || transmission < 0.008) break;
      float lengthHere = i == 0 ? firstLength : stepLength;
      float t = i == 0 ? near + firstLength * 0.5 : firstEnd + (sampleIndex - 0.5) * stepLength;
      vec3 p = fieldOrigin + t * fieldDirection;
      // A small depth-dependent shear lets adjacent layers drift at
      // different rates. It vanishes for reduced motion.
      p.xy += vec2(p.z * 0.23, -p.x * 0.17) * uDrift;
      if (crossesStar) {
        float sectionStart = t - lengthHere * 0.5;
        float sectionEnd = t + lengthHere * 0.5;
        float stars = (step(sectionStart, eastStar.x) - step(sectionEnd, eastStar.x)) * eastStar.y
          + (step(sectionStart, southStar.x) - step(sectionEnd, southStar.x)) * southStar.y * 0.78;
        accumulated += transmission * stars * vec3(1.42, 1.34, 0.63);
        starCoverage = max(starCoverage, stars * 0.81);
      }
      vec4 material = field(p);
      if (max(max(material.r, material.g), material.b) < 0.008) continue;

      // The high-frequency texture is sampled in folded volume coordinates.
      // It erodes the local dust optical depth rather than painting the screen.
      float warp = noise3(p * vec3(11.0, 18.0, 9.0) + 5.3);
      vec3 dustCoord = vec3(p.x * 39.0, (p.y - p.x * 0.49) * 95.0 + warp * 5.0, p.z * 33.0);
      float thread = noise3(dustCoord) * 0.64 + noise3(dustCoord * 2.13 + 7.2) * 0.36;
      float lace = material.b * (0.24 + 1.28 * smoothstep(0.31, 0.69, thread));
      float dust = material.g * mix(0.56, 1.63, smoothstep(0.16, 0.82, thread));
      float gas = material.r * (0.74 + thread * 0.46);
      float opacity = 1.0 - exp(-lengthHere * (gas * 0.017 + lace * 0.046 + dust * 0.1));
      if (gas + lace < 0.013) {
        transmission *= 1.0 - opacity;
        continue;
      }

      vec3 core = vec3(0.09, 0.08, -0.44) - p;
      vec3 east = vec3(0.39, -0.06, -0.63) - p;
      vec3 lower = vec3(0.54, -0.25, -0.75) - p;
      float coreD = dot(core, core);
      float eastD = dot(east, east);
      float lowerD = dot(lower, lower);
      float a = 0.52 / (0.13 + coreD * 3.8);
      float b = 0.35 / (0.065 + eastD * 4.8);
      float c = 0.23 / (0.054 + lowerD * 5.2);
      vec3 lightRay = normalize(core * a + east * b + lower * c + vec3(0.0001));
      vec4 edge = field(p + lightRay * 0.043);
      vec4 blocker = field(p + lightRay * 0.18);
      float litEdge = clamp((material.r - edge.r) * 5.6 + lace * 0.9, 0.0, 1.0);
      float shadow = exp(-edge.g * 2.7 - blocker.g * 3.7 - dust * 2.5);
      float warmth = smoothstep(0.24, 0.84, material.a)
        * smoothstep(0.43, 1.68, a + b + c);
      vec3 emerald = mix(vec3(0.001, 0.37, 0.053), vec3(0.063, 1.29, 0.126), litEdge);
      vec3 amber = mix(vec3(1.14, 0.37, 0.011), vec3(1.64, 1.32, 0.098), litEdge);
      vec3 color = mix(emerald, amber, warmth);
      float energy = (a + b + c) * (0.088 + 1.69 * litEdge) * shadow;
      float knots = exp(-eastD * 269.0) * 5.1 + exp(-lowerD * 338.0) * 4.0
        + exp(-coreD * 128.0) * material.a * 1.10;
      vec3 source = color * ((0.012 + energy) * smoothstep(0.0, 0.53, gas + lace) + lace * (0.22 + 0.78 * litEdge) * shadow)
        + vec3(1.72, 1.53, 0.36) * knots * shadow * smoothstep(0.0, 0.29, gas);
      accumulated += transmission * source * opacity;
      transmission *= 1.0 - opacity;
    }

    float opacity = 1.0 - transmission * (1.0 - starCoverage);
    vec3 color = accumulated / max(opacity, 0.001);
    color = color / (1.0 + color * 0.32);
    color = mix(color, color * 0.72 + vec3(0.12, 0.18, 0.13), uLight);
    gl_FragColor = vec4(color * opacity, opacity);
  }
`;

const fields = new WeakMap();

export function disposeNebulaField(renderer) {
  fields.get(renderer)?.dispose();
}

function acquireField(renderer, notify) {
  let field = fields.get(renderer);
  if (!field) {
    const noise = createNoiseTexture();
    const density = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1);
    density.format = THREE.RGBAFormat;
    density.minFilter = density.magFilter = THREE.LinearFilter;
    density.needsUpdate = true;
    const users = new Set();
    let worker;
    let timer;
    let disposed = false;
    field = {
      noise, density, users, ready: false, failed: false,
      retain() { clearTimeout(timer); },
      release() {
        if (disposed || users.size) return;
        if (field.ready) timer = setTimeout(field.dispose, 20_000);
        else field.dispose();
      },
      dispose() {
        disposed = true;
        clearTimeout(timer);
        worker?.terminate();
        users.clear();
        noise.dispose();
        density.dispose();
        fields.delete(renderer);
      },
    };
    fields.set(renderer, field);

    const finish = (data) => {
      if (disposed) return;
      worker?.terminate();
      worker = null;
      field.ready = Boolean(data);
      field.failed = !data;
      if (data) {
        const [width, height, depth] = fieldSize;
        density.dispose();
        density.image = { data, width, height, depth };
        density.needsUpdate = true;
      }
      users.forEach((callback) => callback(field.ready));
    };
    const fallback = () => {
      worker?.terminate();
      worker = null;
      void bakeDensityAsync(() => !disposed).then(finish, () => finish(null));
    };
    try {
      worker = new Worker(new URL("./nebulaDensity.worker.js", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => finish(data);
      worker.onerror = fallback;
    } catch {
      fallback();
    }
  }
  field.retain();
  field.users.add(notify);
  if (field.ready || field.failed) queueMicrotask(() => {
    if (field.users.has(notify)) notify(field.ready);
  });
  return field;
}

export function prepareNebulaField(renderer) {
  // Hold a lease during intentional UI loading without allocating a render pass.
  const notify = () => {};
  const field = acquireField(renderer, notify);
  return () => {
    field.users.delete(notify);
    field.release();
  };
}

export function createNebulaVolume(scene, renderer, mobile, onReady, onDensityReady) {
  const onField = (ready) => {
    uniforms.uReady.value = Number(ready);
    if (ready && onDensityReady && !renderer.getContext().isContextLost()) {
      renderer.initTexture(density);
      renderer.initTexture(noise);
    }
    invalidate();
    onDensityReady?.(ready);
  };
  const field = acquireField(renderer, onField);
  const { density, noise } = field;
  const targetOptions = {
    depthBuffer: false,
    stencilBuffer: false,
    type: renderer.extensions.has("EXT_color_buffer_float") ? THREE.HalfFloatType : THREE.UnsignedByteType
  };
  const target = new THREE.WebGLRenderTarget(1, 1, targetOptions);
  const geometry = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uNoise: { value: noise },
    uDensity: { value: density },
    uExtent: { value: new THREE.Vector3(...fieldExtent) },
    uReady: { value: 0 },
    uOrigin: { value: new THREE.Vector3() },
    uCamera: { value: new THREE.Matrix4() },
    uRayScale: { value: new THREE.Vector2() },
    uDrift: { value: 0 },
    uLight: { value: 0 },
    uSteps: { value: mobile ? 28 : 40 }
  };
  const pass = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: screenVertex,
    fragmentShader: volumeFragment,
    depthTest: false,
    depthWrite: false
  });
  const offscreen = new THREE.Scene();
  const passMesh = new THREE.Mesh(geometry, pass);
  passMesh.frustumCulled = false;
  offscreen.add(passMesh);
  const passCamera = new THREE.Camera();
  const composite = new THREE.ShaderMaterial({
    uniforms: {
      uVolume: { value: target.texture }, uFade: { value: 0 },
      uCamera: uniforms.uCamera, uRayScale: uniforms.uRayScale, uLight: uniforms.uLight
    },
    vertexShader: screenVertex,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D uVolume;
      uniform float uFade;
      uniform mat4 uCamera;
      uniform vec2 uRayScale;
      uniform float uLight;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      // Distant stars are anchored by direction and appear behind the dust's
      // transmittance. The gas is still rendered solely by the volume pass.
      float stars(vec2 grid, float size, float probability) {
        vec2 cell = floor(grid);
        vec2 spot = vec2(hash(cell + 5.14), hash(cell + 72.3)) * 0.64 + 0.18;
        float radius = length(fract(grid) - spot);
        float aa = clamp(length(fwidth(grid)) * 0.27, 0.014, 0.38);
        float seed = hash(cell);
        float core = (1.0 - smoothstep(size, size + aa, radius)) * size / (size + aa);
        return core * step(probability, seed) * (0.26 + 0.74 * pow(hash(cell + 87.1), 2.0));
      }

      void main() {
        vec4 cloud = texture2D(uVolume, vUv);
        vec3 ray = mat3(uCamera) * vec3((vUv * 2.0 - 1.0) * uRayScale, -1.0);
        vec2 sky = ray.xy / max(-ray.z, 0.2);
        float points = stars(sky * 202.0, 0.063, 0.922)
          + stars(sky * 78.0 + 132.4, 0.089, 0.980) * 1.3;
        float starAlpha = points * (1.0 - cloud.a) * mix(0.82, 0.14, uLight);
        float alpha = min(1.0, cloud.a + starAlpha);
        vec3 color = (cloud.rgb + vec3(0.65, 1.0, 0.82) * starAlpha) / max(alpha, 0.004);
        gl_FragColor = vec4(color, alpha * uFade);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geometry, composite);
  mesh.frustumCulled = false;
  mesh.renderOrder = -999;
  scene.add(mesh);

  const previousCamera = new THREE.Matrix4();
  let needsRender = true;
  // Submit the two nebula programs while the worker fills the density.
  // compile() submits links without the polling lifetime of compileAsync().
  if (renderer.extensions.has("KHR_parallel_shader_compile")) {
    const previousTarget = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.compile(offscreen, passCamera);
      renderer.setRenderTarget(previousTarget);
      renderer.compile(mesh, passCamera, scene);
    } finally {
      renderer.setRenderTarget(previousTarget);
    }
  }

  function invalidate() {
    needsRender = true;
    onReady?.();
  }
  renderer.domElement.addEventListener("webglcontextrestored", invalidate);

  return {
    update(time, camera, light, fade, quality, resolution = 1) {
      mesh.visible = fade > 0 && camera.position.z > -702;
      if (!mesh.visible) return;
      composite.uniforms.uFade.value = fade;
      const nativeHeight = Math.min(mobile ? 278 : 372, Math.sqrt(221000 / camera.aspect)) * quality;
      const height = Math.max(1, Math.round(nativeHeight * resolution));
      // A small deadband prevents reallocating targets for sub-pixel changes.
      const targetHeight = Math.abs(height - target.height) < 12 && Math.abs(resolution - 1) > 0.0001
        ? target.height : height;
      const width = Math.max(1, Math.round(targetHeight * camera.aspect));
      if (target.width !== width || target.height !== targetHeight) {
        target.setSize(width, targetHeight);
        needsRender = true;
      }
      const lightMode = Number(light);
      const currentMatrix = camera.matrixWorld.elements;
      const cachedMatrix = previousCamera.elements;
      let moved = false;
      for (let index = 0; index < 15 && !moved; index++) {
        moved = Math.abs(currentMatrix[index] - cachedMatrix[index]) > (index >= 12 ? 0.08 : 0.001);
      }
      const tanFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const lensChanged = uniforms.uRayScale.value.x !== tanFov * camera.aspect
        || uniforms.uRayScale.value.y !== tanFov;
      const drift = Math.sin(time * 0.035) * 0.018;
      if (!needsRender && Math.abs(drift - uniforms.uDrift.value) < 0.007
        && lightMode === uniforms.uLight.value && !moved && !lensChanged) return;

      uniforms.uRayScale.value.set(tanFov * camera.aspect, tanFov);
      uniforms.uOrigin.value.copy(camera.position);
      uniforms.uCamera.value.copy(camera.matrixWorld);
      uniforms.uDrift.value = drift;
      uniforms.uLight.value = lightMode;
      uniforms.uSteps.value = Math.round((mobile ? 45 : 62) * quality);
      previousCamera.copy(camera.matrixWorld);

      const previousTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      renderer.render(offscreen, passCamera);
      renderer.setRenderTarget(previousTarget);
      needsRender = false;
    },

    dispose() {
      renderer.domElement.removeEventListener("webglcontextrestored", invalidate);
      field.users.delete(onField);
      field.release();
      scene.remove(mesh);
      target.dispose();
      geometry.dispose();
      composite.dispose();
      pass.dispose();
    }
  };
}
