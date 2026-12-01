import * as THREE from "three";
import { cloudOptics } from "./cloudOptics.js";
import { createNebulaQuality } from "../nebula/nebulaQuality.js";

import { bakeDensityAsync, fieldExtent, fieldSize, makeNoiseLattice } from "../nebula/nebulaDensity.js";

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
  uniform vec3 uOrigin;
  uniform mat4 uCamera;
  uniform vec2 uRayScale;
  uniform float uDrift;
  uniform float uLight;
  uniform float uSteps;

  uniform vec3 uPetrovaKnot;
  ${cloudOptics}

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
    float near = max(
          mix(1.0,0.12,uPost),
          (325.0 + uOrigin.z) / depthRate
        );
    float far = (702.0 + uOrigin.z + 85.0*uPost) / depthRate;
    if (uReady < 0.5 || far <= near || direction.z >= 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Anchor quadrature to the world slab. Only the first clipped interval
    // changes length as the camera passes a plane in the density field.
    float stepLength =
          ((377.0+85.0*uPost)/depthRate)/uSteps;
    float entry = (325.0 + uOrigin.z) / depthRate;
    float firstBin = floor(max(0.0, near - entry) / stepLength);
    float firstEnd = min(far, entry + (firstBin + 1.0) * stepLength);
    float firstLength = max(0.0, firstEnd - near);
    vec3 fieldDirection = direction / vec3(168.0, 124.0, 164.0);
    fieldDirection.xy += vec2(-0.23, 0.12) * fieldDirection.z;
    vec3 fieldOrigin = toDensitySpace(uOrigin);
    // STATIONARY_NEBULA_FIELD: no temporal displacement.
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
    for (int i = 0; i < 96; i++) {
      float sampleIndex = float(i);
      if (firstBin + sampleIndex >= uSteps || transmission < 0.008) break;
      float sectionEntry = i == 0
        ? near
        : firstEnd + (sampleIndex-1.0)*stepLength;

      if (sectionEntry >= far) break;

      float lengthHere = min(
        i == 0 ? firstLength : stepLength,
        far-sectionEntry
      );

      if (lengthHere <= 0.0) continue;
      float t = sectionEntry + lengthHere*0.5;
      vec3 p = fieldOrigin + t * fieldDirection;
      // A small depth-dependent shear lets adjacent layers drift at
      // different rates. It vanishes for reduced motion.
      // Stationary gas: no time-dependent layer shear.
      if (crossesStar) {
        float sectionStart = t - lengthHere * 0.5;
        float sectionEnd = t + lengthHere * 0.5;
        float stars = (step(sectionStart, eastStar.x) - step(sectionEnd, eastStar.x)) * eastStar.y
          + (step(sectionStart, southStar.x) - step(sectionEnd, southStar.x)) * southStar.y * 0.78;
        accumulated += transmission * stars * vec3(1.42, 1.34, 0.63);
        starCoverage = max(starCoverage, stars * 0.81);
      }
      vec4 material;
      float fine;
      vec3 optics = cloudOptics(p, material, fine);
      float gas = optics.x;
      float lace = optics.y;
      float dust = optics.z;
      if (max(max(material.r, material.g), material.b) < 0.008) continue;
      float opacity = 1.0 - exp(-lengthHere * (extinction(optics)));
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

      if (uPost > 0.0) {
        float emission = astronomicalFBM(
          p*5.0+vec3(13.0,7.0,21.0)
        );

        float hot = smoothstep(
          0.53,0.77,emission
        );

        float red = smoothstep(
          0.54,0.73,
          astronomicalFBM(p*8.0+31.0)
        );

        vec3 green = mix(
          vec3(0.002,0.075,0.014),
          vec3(0.065,1.12,0.13),
          smoothstep(0.0,0.9,litEdge)
        );

        vec3 yellow = vec3(1.32,1.18,0.018);
        vec3 orange = vec3(1.65,0.16,0.008);

        vec3 astronomical = mix(
          green,yellow,hot*0.78
        );

        astronomical = mix(
          astronomical,orange,red*0.95
        );

        color = mix(color,astronomical,uPost);
      }
      float energy = (a + b + c) * (0.088 + 1.69 * litEdge) * shadow;
      float knots = exp(-eastD * 269.0) * 5.1 + exp(-lowerD * 338.0) * 4.0
        + exp(-coreD * 128.0) * material.a * 1.10;
      knots *= mix(1.0,0.24,uPost);
      energy *= mix(1.0,0.94,uPost);
      vec3 source = color * ((0.012 + energy) * smoothstep(0.0, 0.53, gas + lace) + lace * (0.22 + 0.78 * litEdge) * shadow)
        + vec3(1.72, 1.53, 0.36) * knots * shadow * smoothstep(0.0, 0.29, gas);

      source += uPost * color *
        (gas*0.22 + lace*0.54) *
        (0.12 + fine*1.65) *
        (0.18 + shadow*0.82);
      // A bright knot lights the dust immediately around its world position.
      vec3 knotOffset = p - uPetrovaKnot;
      float knotDistance = dot(knotOffset, knotOffset);
      if (uPost > 0.0 && knotDistance < 0.009) {
        source += vec3(0.25, 0.093, 0.025) * uPost
          * (1.0 - smoothstep(0.0, 0.009, knotDistance)) * (gas + 0.5 * lace);
      }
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

export function createNebulaVolume(scene, renderer, mobile, onReady, petrovaKnot) {
  const quality = createNebulaQuality(mobile);
  const noise = createNoiseTexture();
  const density = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1);
  density.format = THREE.RGBAFormat;
  density.minFilter = density.magFilter = THREE.LinearFilter;
  density.needsUpdate = true;
  const targetOptions = {
    depthBuffer: false,
    stencilBuffer: false,
    type: renderer.extensions.has("EXT_color_buffer_float") ? THREE.HalfFloatType : THREE.UnsignedByteType
  };
  // STATIONARY_NEBULA_TRANSITION
  const target = new THREE.WebGLRenderTarget(1, 1, targetOptions);
  const transitionTarget = new THREE.WebGLRenderTarget(1, 1, targetOptions);
  let previousPost = -1;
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
    uSteps: { value: mobile ? 28 : 40 },
    uPost: { value: 0 },
    uPetrovaKnot: { value: petrovaKnot }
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
      uVolume: { value: target.texture },
      uTexel: { value: new THREE.Vector2(1,1) },
      uTransitionVolume: { value: transitionTarget.texture },
      uTransition: { value: 0 },
      uFade: { value: 0 },
      uCamera: uniforms.uCamera, uRayScale: uniforms.uRayScale, uLight: uniforms.uLight, uPost: uniforms.uPost
    },
    vertexShader: screenVertex,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D uVolume;
      uniform vec2 uTexel;
      uniform sampler2D uTransitionVolume;
      uniform float uTransition;
      uniform float uFade;
      uniform mat4 uCamera;
      uniform vec2 uRayScale;
      uniform float uLight;
      uniform float uPost;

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
        // CINEMATIC_DETAIL_REFINEMENT
        vec4 cloud = texture2D(uVolume, vUv);

        if (uTransition <= 0.0 || uTransition >= 1.0) {
          vec3 neighbors = (
            texture2D(uVolume,
              vUv + vec2(uTexel.x,0.0)).rgb +
            texture2D(uVolume,
              vUv - vec2(uTexel.x,0.0)).rgb +
            texture2D(uVolume,
              vUv + vec2(0.0,uTexel.y)).rgb +
            texture2D(uVolume,
              vUv - vec2(0.0,uTexel.y)).rgb
          ) * 0.25;

          vec3 detail = clamp(
            cloud.rgb-neighbors,
            vec3(-0.035),
            vec3(0.035)
          );

          float strength = 0.22 *
            smoothstep(0.05,0.35,cloud.a);

          cloud.rgb = max(
            vec3(0.0),
            cloud.rgb + detail*strength
          );
        }
        if (uTransition > 0.0 && uTransition < 1.0) {
          cloud = mix(
            cloud,
            texture2D(uTransitionVolume, vUv),
            uTransition
          );
        }
        vec3 ray = mat3(uCamera) * vec3((vUv * 2.0 - 1.0) * uRayScale, -1.0);
        vec2 sky = ray.xy / max(-ray.z, 0.2);
        float points = stars(sky * 202.0, 0.063, 0.922)
          + stars(sky * 78.0 + 132.4, 0.089, 0.980) * 1.3;
        points += uPost * (stars(sky * 390.0 + 71.0, 0.085, 0.76) * 1.5 + stars(sky * 110.0, 0.12, 0.96) * 2.1
          + stars(sky * 590.0 + 19.0,
          0.07, 0.82) * 0.85);
        float starAlpha = points * (1.0 - cloud.a) * mix(0.82, 0.14, uLight);
        float alpha = min(1.0, cloud.a + starAlpha);
        vec3 color = (cloud.rgb + mix(vec3(0.65, 1.0, 0.82),vec3(0.48,1.0,0.84),uPost) * starAlpha) / max(alpha, 0.004);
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
  let worker;
  let disposed = false;
  const ready = new Promise((resolve, reject) => {
    function setDensity(data) {
      if (disposed) return;
      const [width, height, depth] = fieldSize;
      density.image = { data, width, height, depth };
      density.needsUpdate = true;
      uniforms.uReady.value = 1;
      worker?.terminate();
      worker = null;
      invalidate();
      resolve();
    }

    function fallback() {
      worker?.terminate();
      worker = null;
      void bakeDensityAsync(() => !disposed).then(setDensity, reject);
    }

    try {
      worker = new Worker(new URL("../nebula/nebulaDensity.worker.js", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => setDensity(data);
      worker.onerror = fallback;
    } catch {
      fallback();
    }
  });

  function invalidate() {
    needsRender = true;
    onReady?.();
  }
  renderer.domElement.addEventListener("webglcontextrestored", invalidate);

  return {
    ready,
    fieldUniforms: { uNoise: uniforms.uNoise, uDensity: uniforms.uDensity, uExtent: uniforms.uExtent, uReady: uniforms.uReady },
    async warm() {
      renderer.initTexture(density);
      renderer.initTexture(noise);
      await renderer.compileAsync(offscreen, passCamera);
    },
    update(camera, light, fade, post, frameMs) {
      if (previousPost !== post) needsRender = true;
      previousPost = post;
      composite.uniforms.uTransition.value = post;
      uniforms.uPost.value = post;
      mesh.visible = fade > 0;
      if (!mesh.visible) return;
      composite.uniforms.uFade.value = fade;
      // Change render-target size only after sustained pressure and only at
      // discrete levels. March spacing and the full-resolution stars stay fixed.
      quality.sample(frameMs);
      const scale = quality.profile === "Low" ? 0.78
        : !mobile && quality.profile === "Balanced" ? 0.9 : 1;
      const height = Math.max(
        1,
        Math.round(
          Math.min(
            mobile ? 278 : 480,
            Math.sqrt(
              (mobile ? 150000 : 420000) / camera.aspect
            )
          ) * scale
        )
      );
      const width = Math.max(1, Math.round(height * camera.aspect));
      if (target.width !== width || target.height !== height) {
        target.setSize(width, height);
        composite.uniforms.uTexel.value.set(
          1 / width, 1 / height
        );
        transitionTarget.setSize(width, height);
        needsRender = true;
      }
      const lightMode = Number(light);
      const moved = camera.matrixWorld.elements.some((value, index) =>
        Math.abs(value - previousCamera.elements[index]) > 0.000001
      );
      const tanFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const lensChanged = uniforms.uRayScale.value.x !== tanFov * camera.aspect
        || uniforms.uRayScale.value.y !== tanFov;
      // Completely stationary astronomical density.
      const drift = 0;
      if (!needsRender && Math.abs(drift - uniforms.uDrift.value) < 0.007
        && lightMode === uniforms.uLight.value && !moved && !lensChanged) return;

      uniforms.uRayScale.value.set(tanFov * camera.aspect, tanFov);
      uniforms.uOrigin.value.copy(camera.position);
      uniforms.uCamera.value.copy(camera.matrixWorld);
      uniforms.uDrift.value = drift;
      uniforms.uLight.value = lightMode;
      // STABLE_POST_ITRIAN_SAMPLING
      const originalSteps = Math.round(
        mobile ? 45 : 62 + post * 26
      );

      const stableSteps = mobile ? 40 : 72;

      uniforms.uSteps.value = Math.round(
        THREE.MathUtils.lerp(
          originalSteps,
          stableSteps,
          post
        )
      );
      previousCamera.copy(camera.matrixWorld);

      const previousTarget = renderer.getRenderTarget();
      if (post > 0 && post < 1) {
        // Render two independent, stationary density fields.
        uniforms.uPost.value = 0;
        uniforms.uSteps.value = mobile ? 40 : 56;
        renderer.setRenderTarget(target);
        renderer.render(offscreen, passCamera);

        uniforms.uPost.value = 1;
        uniforms.uDrift.value = 0;
        uniforms.uSteps.value = mobile ? 40 : 72;
        renderer.setRenderTarget(transitionTarget);
        renderer.render(offscreen, passCamera);

        uniforms.uPost.value = post;
      } else {
        uniforms.uPost.value = post;
        renderer.setRenderTarget(target);
        renderer.render(offscreen, passCamera);
      }

      renderer.setRenderTarget(previousTarget);
      needsRender = false;
    },

    dispose() {
      disposed = true;
      renderer.domElement.removeEventListener("webglcontextrestored", invalidate);
      worker?.terminate();
      target.dispose();
      transitionTarget.dispose();
      density.dispose();
      noise.dispose();
      pass.dispose();
    }
  };
}
