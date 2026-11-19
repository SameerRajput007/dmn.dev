
import * as THREE from "three";

export function createCosmicEnvironment(camera, mobile = false) {
  const group = new THREE.Group();
  group.name = "Cinematic cosmic environment";
  camera.add(group);

  let seed = 2026;

  const random = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };

  // Translucent clouds distributed through camera-space depth.
  const clouds = [];
  const cloudGeometry = new THREE.PlaneGeometry(1, 1);

  const vertexShader = `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix *
        modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;

    uniform float uTime;
    uniform float uSeed;
    uniform float uOpacity;
    uniform vec3 uColor;

    float hash(vec2 p) {
      return fract(sin(dot(p,
        vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f*f*(3.0-2.0*f);

      return mix(
        mix(hash(i), hash(i+vec2(1.,0.)), f.x),
        mix(hash(i+vec2(0.,1.)),
            hash(i+vec2(1.,1.)), f.x),
        f.y
      );
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;

      for(int i=0; i<5; i++) {
        value += amplitude * noise(p);
        p = p * 2.07 + 7.3;
        amplitude *= 0.5;
      }

      return value;
    }

    void main() {
      vec2 uv = vUv - 0.5;
      vec2 p = uv * 4.0 + uSeed;

      p += vec2(uTime * 0.012, -uTime * 0.008);

      float warp = fbm(p);
      float density = fbm(p + warp * 2.7);

      float edge = 1.0 -
        smoothstep(0.08, 0.5, length(uv));

      float alpha = smoothstep(
        0.25, 0.78, density
      ) * edge * uOpacity;

      gl_FragColor = vec4(
        uColor * (0.65 + density * 0.55),
        alpha
      );
    }
  `;

  const cloudCount = mobile ? 8 : 16;

  for (let i = 0; i < cloudCount; i++) {
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: random() * 100 },
        uOpacity: { value: 0 },
        uColor: {
          value: new THREE.Color("#219e88")
        }
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending
    });

    const cloud = new THREE.Mesh(
      cloudGeometry, material
    );

    const side = i % 2 === 0 ? 1 : -1;

    clouds.push({
      mesh: cloud,
      offset: i / cloudCount,
      side,
      x: 0.32 + random() * 0.4,
      y: (random() - 0.5) * 0.65,
      size: 0.65 + random() * 0.65
    });

    cloud.rotation.z = random() * Math.PI;
    cloud.renderOrder = -20;
    group.add(cloud);
  }

  // Petrova-inspired particle stream.
  const count = mobile ? 900 : 3200;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    seeds[i] = random();
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
      .setUsage(THREE.DynamicDrawUsage)
  );

  const material = new THREE.PointsMaterial({
    color: "#70e9bc",
    size: mobile ? 0.045 : 0.055,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending
  });

  const stream = new THREE.Points(
    geometry, material
  );

  stream.frustumCulled = false;
  stream.renderOrder = -10;
  group.add(stream);

  let previousTheme = null;

  function update(progress, time, reducedMotion) {
    const light =
      document.documentElement.dataset.theme === "light";

    if (light !== previousTheme) {
      previousTheme = light;

      material.color.set(
        light ? "#237f78" : "#70e9bc"
      );

      material.blending = light
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;

      material.opacity = light ? 0.72 : 0.65;
      material.needsUpdate = true;

      clouds.forEach(({ mesh }, i) => {
        mesh.material.uniforms.uColor.value.set(
          light
            ? ["#69aaa5", "#a1c6cb", "#789eac"][i % 3]
            : ["#168e78", "#267b91", "#315c79"][i % 3]
        );
      });
    }

    const t = reducedMotion ? 0 : time;
    const travel = progress * 4.5;

    clouds.forEach((cloud) => {
      const phase = THREE.MathUtils.euclideanModulo(
        cloud.offset - travel - t * 0.002, 1
      );

      const depth = 8 + phase * 100;

      cloud.mesh.position.set(
        cloud.side * depth * cloud.x,
        cloud.y * depth,
        -depth
      );

      cloud.mesh.scale.set(
        depth * cloud.size * 1.6,
        depth * cloud.size,
        1
      );

      const fade =
        THREE.MathUtils.smoothstep(phase, 0, 0.12) *
        (1 - THREE.MathUtils.smoothstep(
          phase, 0.78, 1
        ));

      cloud.mesh.material.uniforms.uTime.value = t;

      cloud.mesh.material.uniforms.uOpacity.value =
        fade * (light ? 0.42 : 0.32);
    });

    for (let i = 0; i < count; i++) {
      const phase = THREE.MathUtils.euclideanModulo(
        i / count - progress * 3.5 - t * 0.006,
        1
      );

      const depth = 6 + phase * 105;
      const angle = phase * 9 + progress * 2;
      const spread = (seeds[i] - 0.5) * 3;

      positions[i * 3] =
        depth * 0.32 +
        Math.sin(angle) * depth * 0.14 + spread;

      positions[i * 3 + 1] =
        Math.cos(angle) * depth * 0.16 +
        spread * 0.65;

      positions[i * 3 + 2] = -depth;
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return { group, update };
}
