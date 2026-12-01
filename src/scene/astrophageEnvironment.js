
import * as THREE from "three";
import { createPetrovaGeometry, petrovaFragmentShader, petrovaVertexShader } from "./petrovaField.js";

export function createAstrophageEnvironment(
  camera, renderer, { mobile = false } = {}
) {
  const group = new THREE.Group();
  group.name = "Astrophage Environment";
  group.visible = false;

  camera.add(group);
let seed = 1729;

function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}

const uniforms = {
  uTime: { value: 0 },
  uAlpha: { value: 0 },
  uTravel: { value: 0 },
  uLight: { value: 0 },
  uScale: { value: 1 }
};

const materials = [];

function createField(count, type) {
  const geometry = createPetrovaGeometry(count, type, random);

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: petrovaVertexShader,
    fragmentShader: petrovaFragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(
    geometry, material
  );

  points.frustumCulled = false;
  points.renderOrder = type === 3 ? 100 : 101 + type;

  group.add(points);
  materials.push(material);
}

// Four independently distributed depth layers.
createField(mobile ? 14000 : 85000, 0);
createField(mobile ? 650 : 3200, 1);
createField(mobile ? 65 : 220, 2);
createField(mobile ? 120 : 480, 3);



  let previousLight = false;

  // PETROVA_SMOOTH_MOTION
  let smoothTravel = 0;
  let previousFrame = 0;
  let wasVisible = false;

  function update(progress, time, reducedMotion, light) {
    const start = 0.015;
    const end = 0.065;

    const local = THREE.MathUtils.clamp(
      (progress - start) / (end - start), 0, 1
    );

    const entrance = THREE.MathUtils.smoothstep(
      local, 0, 0.10
    );

    const exit = 1 - THREE.MathUtils.smoothstep(
      local, 0.72, 1
    );

    const alpha = entrance * exit;

    group.visible =
      progress > start &&
      progress < end &&
      alpha > 0.001;

    if (!group.visible) {
      wasVisible = false;
      previousFrame = 0;
      return;
    }

    const now = performance.now();

    const dt = previousFrame
      ? Math.min((now - previousFrame) / 1000, 0.05)
      : 1 / 60;

    previousFrame = now;

    const targetTravel = reducedMotion
      ? 45
      : local * 125;

    if (!wasVisible || reducedMotion) {
      smoothTravel = targetTravel;
    } else {
      smoothTravel +=
        (targetTravel - smoothTravel) *
        (1 - Math.exp(-dt * 18));
    }

    wasVisible = true;

    uniforms.uAlpha.value = alpha;

    uniforms.uTime.value =
      reducedMotion ? 0 : time;

    uniforms.uTravel.value = smoothTravel;

    uniforms.uLight.value = light ? 1 : 0;

    uniforms.uScale.value =
      renderer.domElement.height /
      (2 * Math.tan(
        THREE.MathUtils.degToRad(camera.fov / 2)
      ));

    if (previousLight !== light) {
      previousLight = light;

      for (const material of materials) {
        material.blending = light
          ? THREE.NormalBlending
          : THREE.AdditiveBlending;

        material.needsUpdate = true;
      }
    }
  }

  return { group, update };
}
