import * as THREE from "three";

export function createPetrovaStream(scene, pose, mobile) {
  const group = new THREE.Group();
  group.name = "Petrova interstellar stream";
  group.visible = false;
  scene.add(group);

  const origin = pose.position.clone();
  const forward = pose.target.clone()
    .sub(origin).normalize();

  const orientation = new THREE.Quaternion()
    .setFromUnitVectors(
      new THREE.Vector3(0, 0, -1),
      forward
    );

  group.quaternion.copy(orientation);

  const materials = [];
  let seed = 71;

  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  function path(offset, phase) {
    const points = [];

    for (let i = 0; i <= 96; i++) {
      const t = i / 96;
      const wave = Math.sin(t * 5.8);
      const twist = t * 8 + phase;

      points.push(new THREE.Vector3(
        2.8 + wave * 1.8
          + Math.cos(twist) * offset,
        -0.6 + Math.sin(t * 7) * 1.15
          + Math.sin(twist) * offset,
        -t * 32
      ));
    }

    return new THREE.CatmullRomCurve3(points);
  }

  function layer(curve, radius, strength, kind) {
    const geometry = new THREE.TubeGeometry(
      curve, mobile ? 80 : 144,
      radius, kind === 2 ? 12 : 6, false
    );

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,

      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uStrength: { value: strength },
        uKind: { value: kind },
        uPhase: { value: random() * 6.28 },
        uLight: { value: 0 }
      },

      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vView;

        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix *
            vec4(position, 1.0);

          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);

          gl_Position = projectionMatrix * mv;
        }
      `,

      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vView;

        uniform float uTime;
        uniform float uAlpha;
        uniform float uStrength;
        uniform float uKind;
        uniform float uPhase;
        uniform float uLight;

        void main() {
          float flow = vUv.x * 48.0
            - uTime * 2.4 + uPhase;

          float pulse =
            0.65 + 0.35 * sin(flow);

          float fine =
            0.8 + 0.2 * sin(flow * 3.7);

          float edge =
            smoothstep(0.0, 0.12, vUv.x) *
            (1.0 - smoothstep(0.86, 1.0, vUv.x));

          float facing = abs(dot(
            normalize(vNormal),
            normalize(vView)
          ));

          float softness = uKind > 1.5
            ? pow(facing, 3.0)
            : 0.65 + 0.35 * facing;

          vec3 emerald = vec3(0.025, 0.58, 0.32);
          vec3 mint = vec3(0.55, 1.0, 0.82);

          vec3 color = mix(
            emerald, mint, pulse * fine
          );

          if (uKind > 1.5) {
            color = emerald;
          }

          vec3 daylight = mix(
            vec3(0.015, 0.30, 0.22),
            vec3(0.10, 0.66, 0.49),
            pulse
          );

          color = mix(color, daylight, uLight);

          float alpha = uAlpha * uStrength *
            edge * softness * pulse;

          gl_FragColor = vec4(color, alpha);
          #include <colorspace_fragment>
        }
      `
    });

    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    materials.push(material);
  }

  const center = path(0, 0);

  // Continuous luminous core.
  layer(center, 0.09, 0.92, 0);
  layer(center, 0.18, 0.36, 0);

  // Fine organic filaments surrounding the core.
  const count = mobile ? 22 : 52;

  for (let i = 0; i < count; i++) {
    const spread = 0.08 + random() * 0.65;

    layer(
      path(spread, random() * Math.PI * 2),
      0.008 + random() * 0.018,
      0.28 + random() * 0.35,
      1
    );
  }

  // Broad, translucent luminous envelope.
  layer(center, 0.48, 0.10, 2);
  layer(center, 0.82, 0.055, 2);
  layer(center, 1.25, 0.025, 2);

  const start = 0.35;
  const end = 0.41;

  function update(progress, time, reducedMotion) {
    const t = THREE.MathUtils.clamp(
      (progress - start) / (end - start), 0, 1
    );

    const alpha =
      THREE.MathUtils.smoothstep(t, 0, 0.15) *
      (1 - THREE.MathUtils.smoothstep(t, 0.82, 1));

    group.visible = alpha > 0.001;

    if (!group.visible) return;

    const travel = reducedMotion
      ? 0
      : THREE.MathUtils.lerp(15, -28, t);

    group.position.copy(origin)
      .addScaledVector(forward, travel);

    const light =
      document.documentElement.dataset.theme === "light";

    for (const material of materials) {
      material.uniforms.uTime.value =
        reducedMotion ? 0 : time;

      material.uniforms.uAlpha.value = alpha;
      material.uniforms.uLight.value = light ? 1 : 0;

      const blending = light
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;

      if (material.blending !== blending) {
        material.blending = blending;
        material.needsUpdate = true;
      }
    }
  }

  return { group, update };
}
