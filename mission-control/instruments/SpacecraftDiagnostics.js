import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function installSpacecraftDiagnostics(
  panel, getMetrics, options = {}
) {
  const visible = options.visible ||
    (() => panel.object.visible);

  const preview = options.preview ||
    (() => false);
  if (!panel || panel.element.querySelector(".dmn-ship-diagnostics")) return;

  const host = document.createElement("div");
  host.className = "dmn-ship-diagnostics";

  host.innerHTML = `
    <div class="ship-viewport">
      <div class="ship-overlay">
        <span>DMN / ORBITAL COMMAND</span>
        <span class="ship-online">● DIGITAL TWIN</span>
      </div>
      <div class="ship-axis">X · Y · Z / 360°</div>
    </div>
    <div class="ship-modes">
      <button data-mode="solid" class="chosen">SOLID</button>
      <button data-mode="xray">X-RAY</button>
      <button data-mode="wire">WIRE</button>
      <button data-mode="explode">EXPLODE</button>
      <button data-mode="reset" title="Reset camera">↺</button>
    </div>
    <div class="ship-systems">
      <button data-system="bridge">BRIDGE</button>
      <button data-system="power">POWER</button>
      <button data-system="engines">ENGINES</button>
      <button data-system="comms">COMMS</button>
    </div>
    <div class="ship-readings">
      <span>RENDER <b data-fps>—</b></span>
      <span>ACTIVE <b data-active>—</b></span>
      <span>LINK <b data-link>—</b></span>
    </div>
    <div class="ship-caption">EXTERIOR MODEL / INTERACTIVE SCHEMATIC</div>
  `;

  panel.canvas.style.display = "none";
  panel.canvas.insertAdjacentElement("afterend", host);

  const viewport = host.querySelector(".ship-viewport");
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 150);
  camera.position.set(10, 7, 13);

  // DMN_LAZY_WEBGL_V1
  const renderCanvas = document.createElement("canvas");
  viewport.prepend(renderCanvas);

  let renderer;

  function ensureRenderer() {
    if (renderer) return renderer;

    renderer = new THREE.WebGLRenderer({
      canvas: renderCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;

    return renderer;
  }

  const controls = new OrbitControls(camera, renderCanvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 7;
  controls.maxDistance = 25;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xaadfff, 0x273348, 3));

  const key = new THREE.DirectionalLight(0xffe1bc, 4);
  key.position.set(5, 8, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x39aaff, 5);
  rim.position.set(-7, 2, -5);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x8b6dff, 2);
  fill.position.set(1, -5, 3);
  scene.add(fill);

  const ship = new THREE.Group();
  scene.add(ship);

  const groups = {};
  for (const name of ["hull", "bridge", "power", "engines", "comms"]) {
    groups[name] = new THREE.Group();
    ship.add(groups[name]);
  }

  function material(color, metalness = .65, roughness = .38, emissive = 0) {
    return new THREE.MeshStandardMaterial({
      color, metalness, roughness,
      emissive,
      emissiveIntensity: emissive ? 1.5 : 0
    });
  }

  const titanium = material(0x8b9bab);
  const graphite = material(0x192632, .8, .48);
  const silver = material(0xbac9d3, .85, .3);
  const glass = material(0x174c70, .85, .16, 0x062c45);
  const solar = material(0x16356c, .55, .24);
  const blue = material(0x68e8ff, .2, .25, 0x16aaff);
  const amber = material(0xffbb66, .3, .3, 0xff6600);

  const meshes = [];

  function mesh(geometry, mat, x, y, z, system = "hull") {
    const object = new THREE.Mesh(geometry, mat.clone());
    object.position.set(x, y, z);
    object.userData.system = system;
    object.userData.original = object.position.clone();
    object.userData.color = object.material.color.clone();
    object.userData.emissive = object.material.emissive.clone();
    groups[system].add(object);
    meshes.push(object);
    return object;
  }

  function box(w, h, d, x, y, z, mat, system) {
    return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, system);
  }

  function cylinder(r1, r2, length, x, y, z, mat, system, segments = 20) {
    const object = mesh(
      new THREE.CylinderGeometry(r1, r2, length, segments),
      mat, x, y, z, system
    );
    object.rotation.x = Math.PI / 2;
    return object;
  }

  // Tapered, faceted primary pressure hull.
  const profile = [
    [0, -4.2],
    [.48, -3.9],
    [1.04, -2.8],
    [1.18, -1.6],
    [1.18, 1.6],
    [.96, 2.8],
    [.58, 3.7],
    [0, 3.9]
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const hull = mesh(
    new THREE.LatheGeometry(profile, 12),
    titanium, 0, 0, 0
  );
  hull.rotation.x = Math.PI / 2;
  hull.scale.z = .72;

  // Layered armor rings and structural seams.
  for (let z = -2.7; z <= 2.5; z += .65) {
    cylinder(1.18, 1.18, .085, 0, 0, z, graphite, "hull", 12);
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = -2.5 + i * .55;
      const plate = box(.42, .34, .47,
        side * 1.06, .23, z, silver, "hull");
      plate.rotation.z = side * -.24;
    }

    box(.09, .055, 4.4, side * .93, .64, 0, blue, "hull");
    box(.12, .18, 3.6, side * .82, -.65, .2, graphite, "hull");
  }

  // Panoramic cockpit and reinforced glazing.
  const cockpit = mesh(
    new THREE.SphereGeometry(1, 20, 12),
    graphite, 0, .65, -2.25, "bridge"
  );
  cockpit.scale.set(.88, .52, 1.28);

  const canopy = mesh(
    new THREE.SphereGeometry(1, 24, 12),
    glass, 0, .84, -2.52, "bridge"
  );
  canopy.scale.set(.78, .39, .98);

  for (let i = -2; i <= 2; i++) {
    const strut = box(.045, .12, 1.08,
      i * .27, 1.08 - Math.abs(i) * .065,
      -2.52, silver, "bridge");
    strut.rotation.z = i * -.18;
  }

  // Equipment bays and external radiator panels.
  for (const side of [-1, 1]) {
    box(.72, .65, 2.65, side * 1.3, -.12, .55, graphite, "hull");

    for (let i = 0; i < 10; i++) {
      box(.09, .55, .15, side * 1.7, -.12,
        -.55 + i * .23, silver, "hull");
    }

    // Solar-array trusses.
    box(1.85, .18, .24, side * 2, 0, .5, titanium, "power");
    box(.22, .22, 3.6, side * 3, 0, .5, silver, "power");

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        box(.43, .055, .38,
          side * (2.6 + row * .47), .13,
          -1 + col * .42, solar, "power");
      }
    }

    for (const edge of [-1, 1]) {
      box(.055, .13, 3.45,
        side * 3.08 + edge * .72, .12, .47, silver, "power");
    }

    // Engine nacelles and concentric exhaust assemblies.
    cylinder(.48, .63, 1.65,
      side * .82, 0, 3.05, graphite, "engines");

    for (let i = 0; i < 4; i++) {
      cylinder(.64, .64, .09,
        side * .82, 0, 2.48 + i * .34, silver, "engines");
    }

    cylinder(.68, .46, .38,
      side * .82, 0, 4, titanium, "engines");

    mesh(
      new THREE.TorusGeometry(.36, .055, 8, 32),
      blue, side * .82, 0, 4.21, "engines"
    );

    mesh(new THREE.CircleGeometry(.29, 32),
      blue, side * .82, 0, 4.22, "engines");

    box(.08, .08, .8,
      side * 1.35, .42, 2.85, amber, "engines");
  }

  // Communications mast and parabolic dish.
  box(.16, .9, .16, 0, 1.03, .5, titanium, "comms");

  const dish = mesh(
    new THREE.SphereGeometry(.62, 24, 12, 0, Math.PI * 2, 0, .85),
    silver, 0, 1.7, .5, "comms"
  );
  dish.rotation.z = Math.PI;

  box(.045, .5, .045, 0, 1.88, .5, graphite, "comms");
  mesh(new THREE.SphereGeometry(.09, 12, 8),
    amber, 0, 2.1, .5, "comms");

  // Navigation lights.
  mesh(new THREE.SphereGeometry(.07, 12, 8),
    amber, -3.8, .2, .5, "power");

  mesh(new THREE.SphereGeometry(.07, 12, 8),
    blue, 3.8, .2, .5, "power");

  // Spatial reference rings.
  const rings = new THREE.Group();
  scene.add(rings);

  for (const radius of [4.6, 5.1, 5.8]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, .008, 4, 100),
      new THREE.MeshBasicMaterial({
        color: 0x3d8eac,
        transparent: true,
        opacity: .22
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1.6;
    rings.add(ring);
  }

  let mode = "solid";
  let selected = null;

  function applyMode() {
    for (const object of meshes) {
      const mat = object.material;
      const system = object.userData.system;
      const highlighted = selected === system;

      mat.wireframe = mode === "wire";
      mat.transparent = mode === "xray" || (selected && !highlighted);
      mat.opacity = mode === "xray" ? .25 :
        selected && !highlighted ? .22 : 1;

      mat.depthWrite = !mat.transparent;
      mat.color.copy(object.userData.color);
      mat.emissive.copy(object.userData.emissive);

      if (highlighted) {
        mat.emissive.setHex(0x2089c0);
        mat.emissiveIntensity = .65;
      }

      mat.needsUpdate = true;
    }

    const separation = mode === "explode" ? 1 : 0;

    groups.bridge.position.set(0, separation * 1.5, -separation);
    groups.power.position.set(0, -separation * 1.2, 0);
    groups.engines.position.set(0, 0, separation * 1.7);
    groups.comms.position.set(0, separation * 2, 0);
  }

  host.querySelectorAll("[data-mode]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();

      if (button.dataset.mode === "reset") {
        camera.position.set(10, 7, 13);
        controls.target.set(0, 0, 0);
        controls.autoRotate = true;
        selected = null;
        mode = "solid";
      } else {
        mode = button.dataset.mode;
      }

      host.querySelectorAll("[data-mode]").forEach(b => {
        b.classList.toggle("chosen", b.dataset.mode === mode);
      });

      host.querySelectorAll("[data-system]").forEach(b => {
        b.classList.toggle("chosen", b.dataset.system === selected);
      });

      applyMode();
    });
  });

  host.querySelectorAll("[data-system]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();

      selected = selected === button.dataset.system
        ? null : button.dataset.system;

      host.querySelectorAll("[data-system]").forEach(b => {
        b.classList.toggle("chosen", b.dataset.system === selected);
      });

      applyMode();
    });
  });

  controls.addEventListener("start", () => {
    controls.autoRotate = false;
  });

  renderCanvas.addEventListener("pointerdown", e => {
    e.stopPropagation();
  });

  renderCanvas.addEventListener("wheel", e => {
    e.stopPropagation();
  });

  host.addEventListener("click", e => e.stopPropagation());

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) controls.autoRotate = false;

  let last = 0;
  let width = 0;
  let height = 0;

  function render(now) {
    requestAnimationFrame(render);

    // No drawing while the instrument is closed.
    if (!visible() || document.hidden) return;
    if (now - last < 33) return;
    last = now;

    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h) return;

    ensureRenderer();

    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    controls.update();
    renderer.render(scene, camera);

    if (preview()) {
      const snapshot = panel.dmnPreviewCanvas ||
        (panel.dmnPreviewCanvas = document.createElement("canvas"));

      if (snapshot.width !== 384 || snapshot.height !== 192) {
        snapshot.width = 384;
        snapshot.height = 192;
      }

      const ctx = snapshot.getContext("2d");
      const source = renderer.domElement;
      const scale = Math.min(
        384 / source.width, 192 / source.height
      );

      const sw = source.width * scale;
      const sh = source.height * scale;

      ctx.clearRect(0, 0, 384, 192);
      ctx.drawImage(
        source, (384-sw)/2, (192-sh)/2, sw, sh
      );
    }

    const metrics = getMetrics();

    host.querySelector("[data-fps]").textContent = metrics.fps;
    host.querySelector("[data-active]").textContent = metrics.active;
    host.querySelector("[data-link]").textContent = metrics.online ? "ONLINE" : "OFFLINE";
  }

  requestAnimationFrame(render);
}
