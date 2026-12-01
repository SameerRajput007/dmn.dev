import * as THREE from "three";
import { createPetrovaGeometry, petrovaFragmentShader, petrovaVertexShader } from "../petrovaField.js";

const route = new THREE.CatmullRomCurve3([
  [-41, 26, -170],
  [-25, 18, -235],
  [5, 29, -307],
  [20, 24, -373],
  [-8, 7, -453],
  [-19, -3, -535],
  [-9, -11, -598],
  [17, -5, -667],
  [24, 9, -738],
  [4, 17, -818],
  [40, 38, -925],
  [130, 66, -1130],
  [94, 57, -1370],
  [51, 13, -1510],
  [34, -11, -1640],
  [-46, -24, -1790],
].map((point) => new THREE.Vector3(...point)));

const illuminatedKnot = route.points[5];
export const petrovaKnot = new THREE.Vector3(
  (illuminatedKnot.x + 7) / 168,
  (illuminatedKnot.y - 4) / 124,
  (illuminatedKnot.z + 512) / 164,
);
petrovaKnot.x -= 0.23 * petrovaKnot.z;
petrovaKnot.y += 0.12 * petrovaKnot.z;

const worldVertex = petrovaVertexShader
  .replace("uniform float uTravel;", `
    uniform highp sampler3D uDensity;
    uniform vec3 uExtent;
    uniform float uVolumeFade;
    varying float vTransmission;

    float transmissionTo(vec3 endPoint) {
      vec3 offset = endPoint - cameraPosition;
      float depth = -offset.z;
      if (uVolumeFade <= 0.001 || depth <= 0.0) return 1.0;
      float start = clamp((325.0 + cameraPosition.z) / depth, 0.0, 1.0);
      float end = clamp((787.0 + cameraPosition.z) / depth, 0.0, 1.0);
      float distanceHere = max(0.0, end - start) * length(offset);
      if (distanceHere < 1.0) return 1.0;
      float opticalDepth = 0.0;
      for (int i = 0; i < 6; i++) {
        vec3 world = cameraPosition + offset * mix(start, end, (float(i) + 0.5) / 6.0);
        vec3 p = (world - vec3(-7.0, 4.0, -512.0)) / vec3(168.0, 124.0, 164.0);
        p.xy += vec2(-0.23, 0.12) * p.z;
        vec3 uv = p / (uExtent * 2.0) + 0.5;
        vec3 window = smoothstep(vec3(0.0), vec3(0.09), uv)
          * (1.0 - smoothstep(vec3(0.91), vec3(1.0), uv));
        vec4 field = texture(uDensity, clamp(uv, 0.0, 1.0));
        opticalDepth += dot(field.rgb, vec3(0.022, 0.126, 0.049)) * window.x * window.y * window.z;
      }
      return mix(1.0, exp(-distanceHere * opticalDepth / 6.0), uVolumeFade);
    }
  `)
  .replace(/ {2}p\.z = -3\.0 - mod\([\s\S]*?\);/, "")
  .replace("  gl_Position = projectionMatrix * mv;", `
    gl_Position = projectionMatrix * mv;
    vTransmission = 1.0;
    if (aType > 0.5 && vDepth > 0.0 && all(lessThan(abs(gl_Position.xy), vec2(gl_Position.w * 1.15)))) {
      vTransmission = transmissionTo(p);
    } else if (aType < 0.5) {
      vTransmission = mix(1.0, 0.38, uVolumeFade);
    }
  `)
  .replace("1.0, 220.0", "1.0, 95.0");

const worldFragment = petrovaFragmentShader
  .replace("uniform float uAlpha;", "uniform float uAlpha; varying float vTransmission;")
  .replace("135.0, 180.0", "330.0, 580.0")
  .replace("alpha *= uAlpha;", "alpha *= uAlpha * vTransmission;");

export function createPetrovaConnection(scene, fieldUniforms, mobile) {
  let seed = 1729;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const uniforms = {
    uDensity: fieldUniforms.uDensity, uExtent: fieldUniforms.uExtent,
    uTime: { value: 0 }, uAlpha: { value: 0 }, uLight: { value: 0 },
    uScale: { value: 1 }, uVolumeFade: { value: 0 },
  };
  const materials = Array.from({ length: 4 }, (_, type) => new THREE.ShaderMaterial({
    uniforms,
    defines: { PETROVA_TYPE: type.toFixed(1) },
    vertexShader: worldVertex.replace(/aType ([<>])/g, "PETROVA_TYPE $1"),
    fragmentShader: worldFragment.replace(/vType ([<>])/g, "PETROVA_TYPE $1"),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const group = new THREE.Group();
  scene.add(group);
  const distance = route.getLength();
  const sections = Math.ceil(distance / 180);
  const position = new THREE.Vector3();

  for (let section = 0; section < sections; section++) {
    for (const [type, count] of (mobile ? [2700, 175, 22, 32] : [5100, 500, 52, 56]).entries()) {
      const geometry = createPetrovaGeometry(count, type, random);
      const points = geometry.getAttribute("position");
      const size = geometry.getAttribute("aSize");
      for (let i = 0; i < points.count; i++) {
        const depth = (section - points.getZ(i) / 180) / sections;
        route.getPointAt(depth, position);
        const scale = 0.50 + 0.32 * THREE.MathUtils.smoothstep(depth, 0.0, 0.25);
        points.setXYZ(i, position.x + points.getX(i) * scale,
          position.y + points.getY(i) * scale, position.z);
        const taper = 1 - 0.70 * THREE.MathUtils.smoothstep(depth, 0.82, 1);
        size.setX(i, size.getX(i) * taper * (type === 3 ? 1.1 : 1.48));
      }
      const field = new THREE.Points(geometry, materials[type]);
      field.renderOrder = type === 3 ? -998 : -997 + type;
      group.add(field);
    }
  }

  return {
    update(progress, volumeFade, time, camera, canvas) {
      uniforms.uAlpha.value = THREE.MathUtils.smoothstep(progress, 0.061, 0.31)
        * (0.57 + 0.35 * THREE.MathUtils.smoothstep(progress, 0.35, 0.85));
      uniforms.uTime.value = time;
      uniforms.uVolumeFade.value = volumeFade;
      uniforms.uScale.value = canvas.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      group.visible = uniforms.uAlpha.value > 0.002;
    },
  };
}
