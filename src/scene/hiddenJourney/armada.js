import * as THREE from "three";
import { armadaOverview, portraitWeight } from "./armadaFlight.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hasModel, loadModel } from "./armadaModels.js";

const hullVertex = /* glsl */`
  attribute vec4 plating;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vHull;
  varying vec4 vPlating;
  void main() {
    vHull = position;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vPlating = plating;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const hullFragment = /* glsl */`
  uniform float uApproach;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vHull;
  varying vec4 vPlating;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 light = normalize(vec3(-0.53, 0.65, 0.54));
    vec3 view = normalize(cameraPosition - vWorld);
    float key = max(0.0, dot(n, light));
    float rim = max(0.0, dot(n, normalize(vec3(0.64, -0.26, -0.72))));
    float fresnel = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 3.2);
    float specular = max(0.0, dot(n, normalize(light + view)));
    vec2 grid = (abs(n.y) > 0.56 ? vHull.xz : vec2(vHull.x + vHull.z, vHull.y)) / vec2(7.5, 5.7);
    grid.x += mod(floor(grid.y + 0.5), 2.0) * 0.5;
    vec2 aa = max(fwidth(grid), vec2(0.003));
    vec2 joint = smoothstep(aa * 0.38, aa * 1.36, abs(fract(grid + 0.5) - 0.5));
    float pattern = 1.0 - smoothstep(0.12, 0.48, max(aa.x, aa.y));
    float grain = fract(sin(dot(floor(grid + 0.5), vec2(71.4, 37.2))) * 43758.5);
    float panel = mix(1.0, (0.84 + 0.16 * joint.x * joint.y) * (0.93 + grain * 0.07), pattern);
    vec3 steel = vPlating.rgb * (vec3(0.07) + key * key * vec3(0.77, 0.91, 1.03)
      + rim * fresnel * vec3(0.72, 0.42, 0.23)) * panel;
    steel += pow(specular, 24.0 + grain * 25.0) * vec3(0.20, 0.23, 0.26) + rim * fresnel * vec3(0.026, 0.016, 0.009);
    vec3 lamps = vPlating.rgb * vPlating.a;
    float distanceFog = mix(0.43, 1.0, uApproach);
    gl_FragColor = vec4((steel * uApproach + lamps * uApproach * uApproach) * distanceFog, 1.0);
    #include <colorspace_fragment>
  }
`;

function shipGeometry(length, width, bulk, variant, mobile, kind, inspection = false) {
  const parts = [];
  const armor = [0.12, 0.152, 0.162];
  const edge = [0.165, 0.20, 0.21];
  const recess = [0.033, 0.044, 0.047];
  const bronze = [0.21, 0.133, 0.075];
  const windowLight = [0.90, 0.45, 0.17];
  const reactorLight = [0.28, 0.55, 0.62];

  function plate(geometry, rgb, emission = 0) {
    geometry.deleteAttribute("uv");
    const values = new Float32Array(geometry.attributes.position.count * 4);
    for (let offset = 0; offset < values.length; offset += 4) {
      values.set([rgb[0], rgb[1], rgb[2], emission], offset);
    }
    geometry.setAttribute("plating", new THREE.BufferAttribute(values, 4));
    parts.push(geometry);
  }

  function block(w, h, l, x, y, z, rgb, emission) {
    const box = new THREE.BoxGeometry(w, h, l);
    const solid = box.toNonIndexed();
    box.dispose();
    solid.translate(x, y, z);
    plate(solid, rgb, emission);
  }

  const ring = [[1, 0.43], [0.61, 1], [-0.61, 1], [-1, 0.43],
    [-0.91, -0.42], [-0.42, -0.85], [0.42, -0.85], [0.91, -0.42]];

  function loft(sections, rgb, x = 0, y = 0, z = 0) {
    const positions = [];
    const vertex = ([depth, halfWidth, height], i) => {
      const [side, vertical] = ring[i % ring.length];
      positions.push(x + side * halfWidth, y + vertical * height, z + depth);
    };
    for (let s = 1; s < sections.length; s++) {
      for (let i = 0; i < ring.length; i++) {
        vertex(sections[s - 1], i); vertex(sections[s - 1], i + 1); vertex(sections[s], i + 1);
        vertex(sections[s - 1], i); vertex(sections[s], i + 1); vertex(sections[s], i);
      }
    }
    for (let i = 1; i < ring.length - 1; i++) {
      vertex(sections[0], 0); vertex(sections[0], i + 1); vertex(sections[0], i);
      vertex(sections.at(-1), 0); vertex(sections.at(-1), i); vertex(sections.at(-1), i + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    plate(geometry, rgb);
  }

  function collar(radius, tube, x, y, z, color, emission = 0) {
    const torus = new THREE.TorusGeometry(radius, tube, inspection ? 10 : 6, inspection ? 56 : mobile ? 24 : 36);
    const geometry = torus.toNonIndexed();
    torus.dispose();
    plate(geometry.translate(x, y, z), color, emission);
  }

  function engine(x, y, z, radius, axial = 1) {
    const rings = [[-radius * 2.7 * axial, radius * 0.66, radius * 0.66],
      [-radius * axial, radius, radius], [0, radius * 0.94, radius * 0.94]];
    loft(axial > 0 ? rings : rings.reverse(), armor, x, y, z);
    collar(radius * 0.76, radius * 0.19, x, y, z, edge);
    collar(radius * 0.60, radius * 0.085, x, y, z - axial * radius * 0.10, reactorLight, 0.75);
    collar(radius * 0.86, radius * 0.08, x, y, z - axial * radius * 0.55, bronze);
    if (inspection) {
      collar(radius * 0.88, radius * 0.058, x, y, z - axial * radius * 0.81, edge);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        block(radius * 0.16, radius * 0.16, radius * 0.75,
          x + Math.cos(angle) * radius * 0.86, y + Math.sin(angle) * radius * 0.86,
          z - axial * radius * 0.73, i % 2 ? recess : edge);
      }
    }
  }

  function fin(side, height, span, z) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(side * span * 0.48, height * 0.54);
    shape.lineTo(side * span, height);
    shape.lineTo(side * span * 0.89, height * 0.36);
    shape.lineTo(side * span * 0.74, -height * 0.1);
    shape.closePath();
    const wing = new THREE.ExtrudeGeometry(shape, {
      depth: length * 0.11, bevelEnabled: true, bevelThickness: bulk * 0.12,
      bevelSize: bulk * 0.12, bevelSegments: 1, steps: 1,
    });
    wing.rotateX(kind === "interceptor" ? -0.24 : 0.65);
    wing.translate(side * width * 0.25, 0, z);
    plate(wing, edge);
    block(width * 0.21, bulk * 0.35, length * 0.18,
      side * width * 0.45, height * 0.23, z + length * 0.12, bronze);
  }

  if (kind === "flagship") {
    collar(width * 0.78, width * 0.095, 0, 0, length * 0.17, edge);
    collar(width * 0.68, width * 0.022, 0, 0, length * 0.132, reactorLight, 0.39);
    collar(width * 0.71, width * 0.051, 0, 0, length * 0.23, armor);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + 0.4;
      const x = Math.cos(angle) * width * 0.75;
      const y = Math.sin(angle) * width * 0.75;
      loft([[-length * 0.58, width * 0.052, bulk * 0.22],
        [-length * 0.25, width * 0.16, bulk * 0.45], [length * 0.23, width * 0.25, bulk * 0.68],
        [length * 0.41, width * 0.13, bulk * 0.45]], armor, x, y);
      engine(x, y, -length * 0.47, width * 0.079, -1);
      // The ring end carries sensor hoods. Propulsion exhausts face aft.
      loft([[length * 0.32, width * 0.14, bulk * 0.32],
        [length * 0.44, width * 0.115, bulk * 0.30],
        [length * 0.48, width * 0.084, bulk * 0.21]], edge, x, y);
      block(width * 0.079, bulk * 0.14, length * 0.003, x, y, length * 0.48,
        reactorLight, 0.31);
      for (let bay = 0; bay < (inspection ? 14 : 7); bay++) {
        const z = length * (-0.26 + bay * (inspection ? 0.035 : 0.073));
        block(width * 0.23, bulk * 0.11, length * 0.024, x, y - bulk * 0.45, z, recess);
        block(width * 0.17, bulk * 0.15, length * 0.011, x, y - bulk * 0.50, z, edge);
      }
      for (let j = 0; j < (mobile ? 11 : 18); j++) {
        const z = length * (-0.22 + j * 0.032);
        block(width * 0.19, bulk * 0.16, length * 0.016, x, y + bulk * 0.54, z, j % 5 ? edge : bronze);
        block(width * 0.065, bulk * 0.045, length * 0.009, x, y + bulk * 0.63, z, windowLight, 0.47);
      }
    }
    loft([[-length * 0.48, width * 0.11, bulk * 0.35], [-length * 0.05, width * 0.23, bulk * 0.62],
      [length * 0.34, width * 0.13, bulk * 0.41]], recess);
  } else if (kind === "interceptor" || kind === "fighter" || kind === "transport") {
    const transport = kind === "transport";
    const cargo = transport ? 0.39 : 0.20;
    for (const side of [-1, 1]) {
      const x = side * width * cargo;
      loft([[-length * 0.29, width * 0.06, bulk * 0.12],
        [-length * 0.13, width * 0.14, bulk * 0.26],
        [length * 0.29, width * 0.11, bulk * 0.24]], edge, x, -bulk * 0.52);
      for (let i = 0; i < (inspection ? 9 : 4); i++) {
        const z = length * (-0.13 + i * (inspection ? 0.039 : 0.089));
        block(width * 0.16, bulk * 0.092, length * 0.021, x, -bulk * 0.73, z,
          i % 4 === variant ? bronze : recess);
      }
    }
    loft([[-length * 0.59, width * 0.11, bulk * 0.19],
      [-length * 0.24, width * (transport ? 0.49 : 0.26), bulk * 0.71],
      [length * 0.30, width * (transport ? 0.49 : 0.32), bulk], [length * 0.46, width * 0.23, bulk * 0.55]], armor);
    loft([[-length * 0.30, width * 0.11, bulk * 0.19], [-length * 0.10, width * 0.20, bulk * 0.34],
      [length * 0.13, width * 0.16, bulk * 0.21]], reactorLight, 0, bulk * 0.70);
    for (const side of [-1, 1]) {
      fin(side, width * (kind === "interceptor" ? 1.20 + variant * 0.12 : 0.37), width * (transport ? 1.25 : 0.95), -length * 0.03);
      engine(side * width * (transport ? 0.76 : 0.49), -bulk * 0.13, length * 0.45, bulk * 0.64);
      if (transport) engine(side * width * 0.45, bulk * 0.22, length * 0.49, bulk * 0.52);
      for (let i = 0; i < 6; i++) {
        block(width * 0.13, bulk * 0.10, length * 0.045, side * width * 0.21, bulk * 0.75,
          length * (i * 0.078 - 0.1), i % 3 === 0 ? bronze : edge);
      }
    }
  } else {
    loft([[-length * 0.63, width * (variant === 2 ? 0.05 : 0.17), bulk * 0.19],
      [-length * 0.39, width * 0.47, bulk * 0.73], [-length * 0.18, width * 0.82, bulk],
      [length * 0.20, width * 0.88, bulk], [length * 0.43, width * 0.62, bulk * 0.75],
      [length * 0.49, width * 0.51, bulk * 0.60],
      [length * 0.54, width * 0.38, bulk * 0.43]], armor);
    loft([[-length * 0.43, width * 0.09, bulk * 0.13],
      [-length * 0.19, width * 0.23, bulk * 0.48], [length * 0.28, width * 0.29, bulk * 0.38],
      [length * 0.41, width * 0.12, bulk * 0.14]], edge, 0, bulk * 0.78);
    loft([[-length * 0.31, width * 0.13, bulk * 0.28],
      [-length * 0.10, width * 0.26, bulk * 0.75], [length * 0.32, width * 0.21, bulk * 0.72]], recess, 0, -bulk * 0.51);

    for (const side of [-1, 1]) {
      const offset = side * width * (variant === 1 ? 0.67 : 0.92);
      loft([[-length * 0.34, width * 0.05, bulk * 0.24], [-length * 0.12, width * 0.22, bulk * 0.43],
        [length * 0.35, width * 0.23, bulk * 0.47], [length * 0.46, width * 0.15, bulk * 0.30]], edge, offset, -bulk * 0.23);
      loft([[-length * 0.18, width * 0.10, bulk * 0.15],
        [length * 0.14, width * 0.13, bulk * 0.32], [length * 0.50, width * 0.10, bulk * 0.30]], armor,
        offset * 0.69, bulk * 0.61);
      loft([[-length * 0.11, width * 0.13, bulk * 0.11],
        [length * 0.12, width * 0.20, bulk * 0.23],
        [length * 0.27, width * 0.13, bulk * 0.31]], variant === 2 ? bronze : armor,
        offset * 0.91, bulk * 0.67);
      block(width * 0.14, bulk * 0.33, 0.9, offset, -bulk * 0.23, length * 0.46 + 0.30, recess);
      block(width * 0.085, bulk * 0.095, 0.9, offset, -bulk * 0.23, length * 0.46 + 0.64, reactorLight, 0.46);
      const ribs = mobile ? 10 : 17;
      for (let i = 0; i < ribs; i++) {
        const z = length * (-0.23 + i * 0.58 / ribs);
        const x = side * width * (0.40 + 0.17 * Math.sin(i / ribs * Math.PI));
        block(width * (0.16 + (i % 3) * 0.042), bulk * 0.11, length * 0.013,
          x, bulk * 0.99, z, i % 5 === 0 ? bronze : edge);
        block(width * 0.058, bulk * 0.36, length * 0.019, offset, bulk * 0.20, z, recess);
        if (i % 3 !== 1) block(width * 0.03, bulk * 0.048, length * 0.012,
          offset * 1.205, -bulk * 0.03, z, windowLight, 0.67);
      }
    }

    if (variant === 0) {
      for (const side of [-1, 1]) {
        loft([[length * 0.32, width * 0.12, bulk * 0.24], [length * 0.50, width * 0.16, bulk * 0.38],
          [length * 0.58, width * 0.12, bulk * 0.30]], edge, side * width * 0.23, -bulk * 0.11);
        block(width * 0.15, bulk * 0.27, 0.65, side * width * 0.23, -bulk * 0.11, length * 0.58 + 0.28, recess);
        block(width * 0.12, bulk * 0.046, 0.65, side * width * 0.23, -bulk * 0.11, length * 0.58 + 0.55, reactorLight, 0.88);
      }
    }
    const bridgeShift = variant === 2 ? width * 0.43 : width * -0.12;
    loft([[-length * 0.07, width * 0.07, bulk * 0.06], [0, width * 0.145, bulk * 0.38],
      [length * 0.12, width * 0.12, bulk * 0.32]], edge, bridgeShift, bulk * 1.24, length * 0.12);
    for (let i = 0; i < (variant === 0 ? 5 : 3); i++) {
      const x = bridgeShift + (i - 1.5) * width * 0.06;
      block(width * 0.018, bulk * (0.62 - i * 0.08), length * 0.006, x, bulk * 1.62, length * (0.13 + i * 0.024), recess);
      block(width * 0.033, bulk * 0.024, length * 0.011, x, bulk * (1.93 - i * 0.04),
        length * (0.13 + i * 0.024), windowLight, 0.47);
    }

    for (const side of [-1, 1]) {
      const x = side * width * 0.41;
      for (let i = 0; i < (inspection ? 16 : 6); i++) {
        const z = length * (-0.13 + i * (inspection ? 0.029 : 0.068));
        block(width * 0.24, bulk * 0.14, length * 0.021, x, -bulk * 0.84, z, i % 4 ? recess : bronze);
        if (inspection) {
          block(width * 0.15, bulk * 0.104, length * 0.009, x, -bulk * 0.91, z, edge);
          block(width * 0.034, bulk * 0.104, length * 0.009, x * 1.17, -bulk * 0.91, z, reactorLight, 0.36);
        }
      }
    }

    if (kind === "capital") {
      collar(width * 0.66, width * 0.11, 0, 0, length * 0.32, edge);
      collar(width * 0.52, width * 0.042, 0, 0, length * 0.39, reactorLight, 0.55);
    }
  }
  const geometry = mergeGeometries(parts);
  if (inspection) {
    const plating = geometry.getAttribute("plating");
    const color = new Float32Array(plating.count * 3);
    for (let i = 0; i < plating.count; i++) {
      color.set([plating.getX(i), plating.getY(i), plating.getZ(i)], i * 3);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
  }
  parts.forEach((part) => part.dispose());
  return geometry;
}

// Independent viewport compositions anchor world-space positions at the final pose.
// Ship dimensions and mesh variants are kept in their approved order.
export const fleet = [
  // class, depth, length, width, bulk, landscape slot, portrait slot
  ["flagship", 420, 315, 52, 21, [0.03, 0.05], [0.01, 0.08]],
  ["capital", 620, 132, 26, 10, [-0.67, 0.4], [-0.67, 0.36]],
  ["capital", 670, 152, 28, 10, [0.68, 0.35], [0.68, 0.29]],
  ["capital", 760, 143, 24, 12, [0.27, 0.7], [0.24, 0.62]],
  ["battleship", 585, 90, 17, 9, [-0.68, -0.2], [-0.7, -0.22]],
  ["battleship", 655, 113, 19, 10, [0.76, -0.24], [0.66, -0.29]],
  ["battleship", 720, 134, 18, 7, [-0.3, -0.4], [-0.25, -0.48]],
  ["battleship", 750, 103, 19, 9, [0.28, -0.61], [0.3, -0.52]],
  ["interceptor", 410, 30, 8, 4, [-0.86, 0.7], [-0.74, 0.72]],
  ["interceptor", 365, 27, 7, 4, [-0.46, 0.77], [-0.35, 0.77]],
  ["interceptor", 385, 33, 8, 4, [-0.11, 0.79], [-0.03, 0.7]],
  ["interceptor", 365, 27, 8, 3, [0.64, 0.73], [0.44, 0.76]],
  ["interceptor", 420, 36, 9, 5, [0.87, 0.61], [0.77, 0.64]],
  ["interceptor", 480, 40, 9, 5, [0.47, 0.17], [0.68, 0.49]],
  ["fighter", 343, 30, 8, 3, [-0.87, -0.34], [-0.74, -0.49]],
  ["fighter", 375, 33, 11, 4, [-0.19, -0.72], [-0.36, -0.59]],
  ["fighter", 412, 42, 12, 4, [0.49, -0.79], [0.29, -0.73]],
  ["fighter", 451, 42, 11, 4, [0.83, -0.73], [0.72, -0.64]],
  ["transport", 507, 55, 11, 6, [-0.84, 0.06], [-0.79, 0.23]],
  ["transport", 550, 65, 13, 7, [0.86, 0.01], [0.78, -0.02]],
];

export function createInspectionHull(index) {
  const [kind, , length, width, bulk] = fleet[index];
  return shipGeometry(length, width, bulk, index % 3, false, kind, true);
}

export function createArmada(scene, mobile) {
  const material = new THREE.ShaderMaterial({
    uniforms: { uApproach: { value: 0 } }, vertexShader: hullVertex, fragmentShader: hullFragment,
  });
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const facing = new THREE.Matrix4();
  // Blender models replace the procedural hull. The hidden mesh stays in place so picking still works.
  const hidden = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  let upgraded = false;
  let disposed = false;
  let lit = false;
  const ships = fleet.map(([kind, depth, length, width, bulk, landscape, portrait], i) => {
    const ship = new THREE.Mesh(shipGeometry(length, width, bulk, i % 3, mobile, kind), material);
    ship.name = `armada-${kind}-${i + 1}`;
    ship.visible = false;
    ship.onBeforeRender = () => {
      material.uniforms.uApproach.value = ship.userData.illumination;
      material.uniformsNeedUpdate = true;
    };
    scene.add(ship);
    return { ship, kind, depth, landscape, portrait };
  });

  function upgrade() {
    if (upgraded) return;
    upgraded = true;
    ships.forEach((entry, i) => {
      if (!hasModel(entry.kind)) return;
      loadModel(entry.kind, "fleet", fleet[i][2]).then((model) => {
        if (disposed) {
          model.userData.release();
          return;
        }
        if (!lit) {
          lit = true;
          scene.add(new THREE.HemisphereLight(0xbcd4f2, 0x3a3038, 1.05));
          const key = new THREE.DirectionalLight(0xffe9d2, 3.0);
          key.position.set(-5, 8, 6);
          const rim = new THREE.DirectionalLight(0x8ac8ff, 2.0);
          rim.position.set(6, -1, -7);
          scene.add(key, rim);
        }
        for (const material of model.userData.materials) material.metalness = Math.min(material.metalness, 0.55);
        entry.ship.material = hidden;
        entry.ship.add(model);
        entry.model = model;
      }).catch(() => {});
    });
  }

  return {
    hulls: ships.map(({ ship }) => ship),
    // Releases the shared fleet-tier models once this armada is no longer used.
    dispose() {
      disposed = true;
      for (const entry of ships) {
        entry.model?.userData.release?.();
        entry.model = undefined;
      }
    },
    update(progress, time, camera) {
      if (progress > 0.04) upgrade();
      const weight = portraitWeight(camera.aspect);
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(armadaOverview.fov + weight * armadaOverview.portraitFov) / 2);
      const approach = THREE.MathUtils.smoothstep(progress, 0, 1);
      ships.forEach(({ ship, kind, depth, landscape, portrait, model }, i) => {
        const firstLight = kind === "flagship" ? 0.22 : 0.10 + (i % 5) * 0.023;
        ship.visible = progress > firstLight * 0.38;
        if (!ship.visible) return;
        const light = THREE.MathUtils.smoothstep(progress, firstLight, kind === "flagship" ? 0.67 : 0.84);
        ship.userData.illumination = light * (i ? 0.88 : 1);
        if (model) {
          for (const material of model.userData.materials) {
            material.color.setScalar(ship.userData.illumination);
            material.emissiveIntensity = ship.userData.illumination ** 2 * 1.5;
          }
        }

        // The slots are used once to lay out a spatial formation for this aspect.
        // Positions stay in world space through the forward and reverse approach.
        const x = THREE.MathUtils.lerp(landscape[0], portrait[0], weight);
        const y = THREE.MathUtils.lerp(landscape[1], portrait[1], weight);
        ship.position.set(
          armadaOverview.x + x * depth * halfHeight * camera.aspect + Math.sin(time * 0.075 + i) * 1.1,
          armadaOverview.y + y * depth * halfHeight + Math.cos(time * 0.051 + i * 0.8),
          armadaOverview.z - depth - (1 - approach) * (62 + i % 4 * 15),
        );

        // The flagship's ring end is +Z. The smaller hulls' noses are -Z.
        direction.copy(camera.position);
        if (kind === "flagship") facing.lookAt(direction, ship.position, up);
        else facing.lookAt(ship.position, direction, up);
        ship.quaternion.setFromRotationMatrix(facing);
        ship.rotateY((i % 5 - 2) * 0.085);
        ship.rotateX((i % 3 - 1) * 0.075);
        ship.rotateZ((i % 7 - 3) * 0.045);
      });
    },
  };
}
