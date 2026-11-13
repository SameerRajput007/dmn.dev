import * as THREE from "three";

// Original hull, sampled on its surfaces, not a cloud around a solid placeholder.
// Local -Z is the bow. The broad body, raised armor rails, keel and short fins
// remain legible from a three-quarter angle without any opaque backing mesh.
export function createSpacecraftData(count) {
  const position = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  let seed = 193;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const blue = new THREE.Color("#3673bb");
  const red = new THREE.Color("#ec5d4b");
  const gold = new THREE.Color("#e8b338");
  const tint = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const part = random();
    const t = random();
    const angle = random() * Math.PI * 2;
    const side = random() < 0.5 ? -1 : 1;
    let x, y, z;
    if (part < 0.58) {
      z = -2.65 + t * 5.05;
      const width = 0.12 + Math.pow(Math.sin(Math.PI * t), 0.7) * 1.05;
      // Shallow longitudinal channels and panel seams articulate the shell.
      const panel = 1 - 0.075 * Math.pow(Math.cos(angle * 6), 12) - 0.025 * Math.pow(Math.cos(t * Math.PI * 18), 16);
      x = Math.sign(Math.cos(angle)) * Math.pow(Math.abs(Math.cos(angle)), 0.8) * width * panel;
      y = Math.sin(angle) * (0.18 + width * 0.43) * panel;
      if (Math.sin(angle) > 0) y += 0.10 * Math.sin(t * Math.PI);
      if (t < 0.13) {
        x += Math.sign(x) * (1 - t / 0.13) * 0.17;
        y *= 0.45 + t / 0.13 * 0.55;
      }
    } else if (part < 0.75) {
      z = -1.75 + t * 3.65;
      x = side * (0.48 + Math.sin(t * Math.PI) * 0.31) + Math.cos(angle) * 0.16;
      y = 0.40 + Math.sin(t * Math.PI) * 0.15 + Math.sin(angle) * 0.15;
    } else if (part < 0.86) {
      z = 0.75 + t * 1.8;
      x = side * 0.80 + Math.cos(angle) * (0.19 + t * 0.07);
      y = -0.12 + Math.sin(angle) * 0.22;
    } else if (part < 0.95) {
      const span = Math.sqrt(t);
      x = side * (0.76 + span * 1.05);
      z = 0.35 + span * 1.5 + random() * (1 - span) * 0.8;
      y = -0.16 + span * 0.1 + (random() - 0.5) * 0.055;
    } else {
      z = -1.9 + t * 3.6;
      x = (random() - 0.5) * 0.16;
      y = -0.36 - Math.sin(t * Math.PI) * 0.28;
    }
    position.set([x, y, z], i * 3);
    scatter.set([(random() - 0.5) * 7, (random() - 0.5) * 3.5, (random() - 0.5) * 9], i * 3);
    const heat = THREE.MathUtils.smoothstep(-z + y * -0.7, 0.0, 2.7);
    tint.copy(blue).lerp(red, THREE.MathUtils.smoothstep(heat, 0.0, 0.75));
    tint.lerp(gold, THREE.MathUtils.smoothstep(heat, 0.7, 1));
    tint.multiplyScalar(0.74 + random() * 0.5);
    color.set([tint.r, tint.g, tint.b], i * 3);
  }
  return { position, scatter, color };
}

const ease = (p, a, b) => THREE.MathUtils.smoothstep(p, a, b);
// A continuous approach, then quiet banking holds beside the portfolio copy.
// All choreography is a pure function of scroll, including backward navigation.
export function spacecraftPose(progress, compact = false, reduced = false) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (reduced) return { x: compact ? 0.1 : 0.57, y: compact ? -0.52 : 0.16, size: compact ? 0.42 : 0.30, yaw: -1.0, pitch: -0.28, roll: -0.14, scatter: 0, opacity: p < 0.66 ? 0.72 : 0 };
  const approach = ease(p, 0.015, 0.25);
  const depart = ease(p, 0.78, 0.91);
  const cross = ease(p, 0.60, 0.68);
  const transfer = Math.sin(cross * Math.PI);
  return {
    x: compact ? 0.1 : THREE.MathUtils.lerp(0.40, 0.57, approach) - cross * 0.87,
    y: compact ? -0.52 : 0.20 - Math.sin(approach * Math.PI) * 0.12 + transfer * 0.40 + cross * 0.12,
    size: compact ? 0.035 + approach * 0.42 : (0.025 + approach * 0.38 + Math.sin(p * Math.PI * 2) * 0.025) * (1 - transfer * 0.65) * (1 - cross * 0.22),
    yaw: -0.25 - approach * 0.82 + Math.sin(p * Math.PI * 3) * 0.18,
    pitch: -0.16 - approach * 0.12,
    roll: -0.26 + Math.sin(p * Math.PI * 2) * 0.15,
    scatter: (1 - ease(p, 0.0, 0.09)) * 0.65 + depart * 1.7,
    opacity: (0.35 + ease(p, 0, 0.035) * 0.65) * (1 - ease(p, 0.84, 0.92)),
  };
}

export function createParticleSpacecraft(compact) {
  const data = createSpacecraftData(compact ? 16000 : 42000);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(data.scatter, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(data.color, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexColors: true,
    uniforms: { dispersion: { value: 0 }, opacity: { value: 1 }, pointSize: { value: 1.5 } },
    vertexShader: `
      attribute vec3 aScatter;
      uniform float dispersion;
      uniform float pointSize;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec3 p = position + aScatter * dispersion;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = pointSize;
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float alpha = (1.0 - smoothstep(0.22, 0.5, r)) * opacity;
        if (alpha < 0.015) discard;
        gl_FragColor = vec4(vColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, material };
}
