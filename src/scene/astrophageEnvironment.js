
import * as THREE from "three";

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

function gaussian() {
  return Math.sqrt(
    -2 * Math.log(Math.max(random(), 0.000001))
  ) * Math.cos(6.2831853 * random());
}

const uniforms = {
  uTime: { value: 0 },
  uAlpha: { value: 0 },
  uTravel: { value: 0 },
  uLight: { value: 0 },
  uScale: { value: 1 }
};

const vertexShader = `
attribute float aSize;
attribute float aSeed;
attribute float aType;

uniform float uTime;
uniform float uTravel;
uniform float uScale;

varying float vSeed;
varying float vType;
varying float vDepth;
varying float vPulse;

void main() {
  vec3 p = position;

  p.z = -3.0 - mod(
    -position.z - uTravel, 180.0
  );

  p.x += sin(uTime * 0.19 + aSeed * 40.0)
    * 0.42;

  p.y += cos(uTime * 0.14 + aSeed * 32.0)
    * 0.36;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);

  vSeed = aSeed;
  vType = aType;
  vDepth = -mv.z;

  vPulse = pow(
    0.5 + 0.5 * sin(
      uTime * (0.8 + aSeed * 2.0)
      + aSeed * 94.0
    ), 14.0
  );

  gl_Position = projectionMatrix * mv;

  gl_PointSize = clamp(
    aSize * uScale / max(1.0, -mv.z),
    1.0, 220.0
  );
}
`;

const fragmentShader = `
uniform float uTime;
uniform float uLight;
uniform float uAlpha;

varying float vSeed;
varying float vType;
varying float vDepth;
varying float vPulse;

float hash(vec2 p) {
  return fract(
    sin(dot(p, vec2(127.1,311.7)))
    * 43758.5453
  );
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);

  return mix(
    mix(hash(i),hash(i+vec2(1.,0.)),f.x),
    mix(hash(i+vec2(0.,1.)),
        hash(i+vec2(1.,1.)),f.x),
    f.y
  );
}

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;

  float angle = vSeed * 6.283
    + uTime * (vSeed - 0.5) * 0.15;

  p = mat2(
    cos(angle), -sin(angle),
    sin(angle), cos(angle)
  ) * p;

  float r = length(p);

  if (r >= 1.0 || uAlpha <= 0.004) {
    discard;
  }

  float nearFade = smoothstep(
    3.0, 7.0, vDepth
  );

  float farFade = 1.0 -
    smoothstep(135.0, 180.0, vDepth);

  float n = noise(
    p * 5.0 + vSeed * 40.0
  );

  float detail = noise(
    p * 13.0 + vSeed * 80.0
  );

  float irregular = length(
    p * vec2(1.0, 1.25)
  ) + (n - 0.5) * 0.32;

  float focus = smoothstep(
    5.0, 32.0, vDepth
  );

  float halo = exp(
    -r*r*mix(3.2, 6.5, focus)
  );
  float core = exp(-r*r*36.0);

  float body = 1.0 -
    smoothstep(0.30, 0.72, irregular);

  float rim = exp(
    -pow((irregular-0.45)*10.0, 2.0)
  );

  vec3 crimson = vec3(0.95,0.008,0.085);
  vec3 hot = vec3(1.0,0.24,0.035);
  vec3 whiteHot = vec3(1.0,0.91,0.72);

  vec3 color;
  float alpha;

  if (vType < 0.5) {
    color = mix(crimson, hot, core);
    alpha = halo * 0.28 + core * 0.75;
  }
  else if (vType < 1.5) {
    color = mix(
      crimson, hot, n * detail
    );

    color += rim * vec3(0.55,0.04,0.06);

    alpha = body * (0.2 + detail * 0.5)
      + rim * 0.18 + halo * 0.09;
  }
  else if (vType < 2.5) {
    color = mix(hot, whiteHot, core);

    float flare =
      exp(-abs(p.y)*70.0)
      * exp(-abs(p.x)*3.8);

    alpha = halo * 0.34
      + core * 0.9
      + flare * vPulse * 0.55;

    alpha *= 0.65 + vPulse * 0.7;
  }
  else {
    vec2 q = p * 3.5 + vSeed * 90.0;

    float warp = noise(q * 1.4);

    q += vec2(
      warp * 2.6,
      noise(q + 17.0) * 2.1
    );

    float cloud =
      noise(q) * 0.52 +
      noise(q * 2.1) * 0.27 +
      noise(q * 4.3) * 0.14 +
      noise(q * 8.7) * 0.07;

    float density = smoothstep(
      0.28, 0.77, cloud
    );

    float heat = smoothstep(
      0.50, 0.85, cloud
    );

    color = mix(
      vec3(0.62, 0.002, 0.025),
      vec3(1.0, 0.19, 0.015),
      heat
    );

    alpha = halo * density * 0.16;
  }

  if (uLight > 0.5) {
    vec3 ruby = vec3(0.38, 0.008, 0.045);
    vec3 scarlet = vec3(0.86, 0.035, 0.09);
    vec3 rose = vec3(0.96, 0.42, 0.48);

    float depth = 1.0 -
      smoothstep(12.0, 155.0, vDepth);

    if (vType < 0.5) {
      color = mix(ruby, scarlet, core);
      alpha = halo * 0.16 + core * 0.95;
    }
    else if (vType < 1.5) {
      color = mix(
        ruby, scarlet, n * detail
      );

      color = mix(color, rose, rim * 0.45);

      alpha = body * (0.38 + detail * 0.48)
        + rim * 0.24 + halo * 0.035;
    }
    else if (vType < 2.5) {
      color = mix(ruby, scarlet, halo);
      color = mix(color, rose, core * 0.65);

      float flare =
        exp(-abs(p.y) * 85.0)
        * exp(-abs(p.x) * 4.5);

      alpha = halo * 0.22
        + core * 0.95
        + flare * vPulse * 0.30;
    }
    else {
      color = mix(ruby, scarlet, n);
      float cloudDensity =
        noise(p * 4.0 + vSeed * 70.0) * 0.6 +
        noise(p * 9.0 + vSeed * 30.0) * 0.4;

      color = mix(
        vec3(0.30, 0.025, 0.065),
        vec3(0.70, 0.19, 0.26),
        cloudDensity
      );

      alpha = halo * cloudDensity * 0.095;
    }

    alpha *= mix(0.58, 1.0, depth);
  }

  alpha *= nearFade * farFade
    * (1.0 - smoothstep(0.78,1.0,r));

  alpha *= uAlpha;
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(
    color, clamp(alpha,0.0,1.0)
  );
}
`;

const materials = [];

function createField(count, type) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);
  const types = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const z = random() * 180;
    const cluster = random();

    const wave = Math.sin(z * 0.045);
    const turbulence =
      Math.sin(z * 0.19) * 2.8 +
      Math.cos(z * 0.31) * 1.4;

    const cx = wave * 17 + turbulence;
    const cy = Math.cos(z * 0.065) * 9;

    const branch = Math.floor(random() * 5);
    const branchAngle = branch * 1.2566
      + z * 0.018;

    const branchRadius =
      4 + Math.sin(z * 0.09) * 3;

    const spread =
      cluster < 0.72 ? 2.2 :
      cluster < 0.92 ? 7.0 : 24.0;

    positions[i*3] =
      cx +
      Math.cos(branchAngle) * branchRadius +
      gaussian() * spread;

    positions[i*3+1] =
      cy +
      Math.sin(branchAngle) * branchRadius +
      gaussian() * spread * 0.65;

    positions[i*3+2] = -z;

    seeds[i] = random();
    types[i] = type;

    if (type === 0) {
      sizes[i] = 0.035 + random() * 0.16;
    } else if (type === 1) {
      sizes[i] = 0.18 + random() * 0.85;
    } else if (type === 2) {
      sizes[i] = 0.3 + random() * 1.5;
    } else {
      sizes[i] = 4.0 + random() * 12.0;
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions,3)
  );

  geometry.setAttribute(
    "aSize",
    new THREE.BufferAttribute(sizes,1)
  );

  geometry.setAttribute(
    "aSeed",
    new THREE.BufferAttribute(seeds,1)
  );

  geometry.setAttribute(
    "aType",
    new THREE.BufferAttribute(types,1)
  );

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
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

  function update(progress, time, reducedMotion, light, gain = 1) {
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

    const alpha = entrance * exit * gain;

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

    const visibleFraction = THREE.MathUtils.lerp(0.24, 1, gain);
    for (const layer of group.children) {
      const count = layer.geometry.attributes.position.count;
      layer.geometry.setDrawRange(0, Math.ceil(count * visibleFraction));
    }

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
