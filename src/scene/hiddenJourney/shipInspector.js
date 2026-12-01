import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createInspectionHull, fleet } from "./armada.js";
import { focusAreasFor, focusFraming, hasModel, loadModel, lowPowerDevice } from "./armadaModels.js";

const labels = {
  flagship: "Flagship", capital: "Capital ship", battleship: "Battleship",
  interceptor: "Interceptor", fighter: "Fighter", transport: "Transport",
};

export function createShipInspector(host, renderer, ships, requestRender) {
  const passage = host.closest("dialog");
  const runway = passage.querySelector(".uncharted-viewport");
  const entry = document.createElement("button");
  entry.type = "button";
  entry.className = "uncharted-control ship-inspector-entry";
  entry.textContent = "Inspect ships";
  entry.hidden = true;
  const dialog = document.createElement("dialog");
  dialog.className = "ship-inspector";
  dialog.setAttribute("aria-labelledby", "ship-inspector-title");
  dialog.innerHTML = `
    <div class="ship-inspector-orbit" tabindex="0" role="group" aria-label="Ship orbit. Use the arrow keys to rotate, Shift plus arrow keys to pan, plus or minus to zoom, and Home to reset. Double click or double tap to focus on a part."></div>
    <section class="ship-inspector-controls">
      <h2 id="ship-inspector-title">Inspect a ship</h2>
      <label>Spacecraft <select data-ship></select></label>
      <label class="ship-inspector-focus" hidden>Focus area <select data-focus></select></label>
      <button type="button" class="uncharted-control" data-reset>Reset view</button>
      <button type="button" class="uncharted-control" data-return autofocus>Return to Armada</button>
      <p class="ship-inspector-status" role="status" aria-live="polite" hidden></p>
    </section>`;
  host.append(entry, dialog);
  const orbitSurface = dialog.querySelector(".ship-inspector-orbit");
  const choice = dialog.querySelector("select[data-ship]");
  const focusSelect = dialog.querySelector("select[data-focus]");
  const focusLabel = dialog.querySelector(".ship-inspector-focus");
  const status = dialog.querySelector(".ship-inspector-status");
  for (const [index, hull] of ships.entries()) {
    const [, kind] = hull.name.split("-");
    choice.add(new Option(`${labels[kind]} ${index + 1}`, String(index)));
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03060e);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 2500);
  let material;
  const hemisphere = new THREE.HemisphereLight(0xc0dafa, 0x66535a, 1.65);
  scene.add(hemisphere, camera);
  const rigLights = [];
  for (const [x, y, z, color] of [[-5, 8, 6, 0xe5edff], [4, 1, -6, 0x8ac8ff], [1, -5, 3, 0xffc39a]]) {
    const light = new THREE.DirectionalLight(color, 1);
    light.position.set(x, y, z);
    scene.add(light);
    rigLights.push(light);
  }
  // A soft light that follows the camera so close-ups and undersides are never left dark.
  const cameraLight = new THREE.DirectionalLight(0xdfe8ff, 0);
  camera.add(cameraLight);
  scene.add(cameraLight.target);
  // [hemisphere, key, rim, kicker, camera fill, environment]: hull keeps the original rig.
  const lightPresets = { hull: [1.65, 4.4, 3.2, 1.8, 0, 0], model: [0.3, 1.7, 1.3, 0.5, 0.55, 1.0] };
  function applyLights(name) {
    const [h, k, r, f, c, e] = lightPresets[name];
    hemisphere.intensity = h;
    rigLights[0].intensity = k; rigLights[1].intensity = r; rigLights[2].intensity = f;
    cameraLight.intensity = c;
    scene.environmentIntensity = e;
  }
  applyLights("hull");

  // Generated studio: warm key, cool rim, underside fill and amber kicker reflected by the metals.
  function createStudioEnvironment() {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x03050c);
    for (const [width, height, rgb, position] of [
      [9, 5, [8.5, 8.0, 7.2], [-6, 8, 6]], [10, 3, [1.4, 3.0, 5.2], [7, 2, -8]],
      [14, 8, [0.8, 0.9, 1.15], [0, -9, 3]], [3, 6, [2.8, 1.5, 0.7], [-9, -1, -2]],
    ]) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      mesh.material.color.setRGB(...rgb);
      mesh.position.set(...position);
      mesh.lookAt(0, 0, 0);
      studio.add(mesh);
    }
    const generator = new THREE.PMREMGenerator(renderer);
    const target = generator.fromScene(studio, 0.03);
    generator.dispose();
    studio.traverse((node) => { if (node.isMesh) { node.geometry.dispose(); node.material.dispose(); } });
    return target;
  }

  function createMaterial() {
    const metal = new THREE.MeshStandardMaterial({
      vertexColors: true, metalness: 0.55, roughness: 0.47, emissive: 0xffffff,
    });
    metal.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 plating; varying vec4 vPlating; varying vec3 vHull;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlating = plating; vHull = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec4 vPlating; varying vec3 vHull;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          vec3 axis = abs(normalize(cross(dFdx(vHull), dFdy(vHull))));
          vec2 uv = (axis.z > max(axis.x, axis.y) ? vHull.xy :
            (axis.y > axis.x ? vHull.xz : vHull.zy)) / 4.5;
          vec2 widthPx = max(fwidth(uv), vec2(0.001));
          vec2 groove = smoothstep(widthPx * 0.36, widthPx * 1.4, abs(fract(uv + 0.5) - 0.5));
          float panel = fract(sin(dot(floor(uv + 0.5), vec2(13.7, 79.9))) * 43758.5);
          diffuseColor.rgb *= mix(1.0, (0.81 + 0.19 * groove.x * groove.y) *
            (0.83 + 0.22 * panel), 1.0 - smoothstep(0.15, 0.45, max(widthPx.x, widthPx.y)));
        `)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor *= 0.82 + 0.34 * panel;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vPlating.rgb * vPlating.a * 0.65;");
    };
    return metal;
  }
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const spherical = new THREE.Spherical();
  const events = new AbortController();
  let selected;
  let selectedModel = false;
  let bounds;
  let loadToken = 0;
  let environmentTarget;
  let tween;
  const scratchA = new THREE.Vector3();
  const scratchB = new THREE.Vector3();
  let lastTap;
  let orbit;
  let press;
  let previousFocus;
  let fleetCamera;
  let fleetReduced = false;
  let distance = 0;

  const on = (element, type, handler, options = {}) =>
    element.addEventListener(type, handler, { ...options, signal: events.signal });

  function reset() {
    if (!selected) return;
    const { center, radius } = bounds;
    const damping = orbit.enableDamping;
    orbit.enableDamping = false;
    orbit.update();
    orbit.enableDamping = damping;
    camera.aspect = Math.max(0.2, orbitSurface.clientWidth / Math.max(1, orbitSurface.clientHeight));
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const halfWidth = Math.atan(Math.tan(halfFov) * camera.aspect);
    distance = radius / Math.sin(Math.min(halfFov, halfWidth)) * (selectedModel ? 0.86 : 1.17);
    const approach = new THREE.Vector3(-0.66, 0.44, choice.value === "0" ? 1 : -1).normalize();
    orbit.target.copy(center);
    orbit.minDistance = radius * (selectedModel ? 0.012 : 1.03);
    tween = undefined;
    focusSelect.value = "";
    orbit.maxDistance = distance * 2.2;
    camera.near = selectedModel ? Math.max(0.004, radius * 0.0005) : Math.max(0.05, radius * 0.004);
    camera.far = distance * 4;
    camera.position.copy(center).addScaledVector(approach, distance);
    camera.updateProjectionMatrix();
    orbit.update();
    requestRender();
  }

  function clearSelected() {
    if (!selected) return;
    scene.remove(selected);
    if (selected.isMesh) selected.geometry.dispose();
    else selected.userData.release?.();
    selected = undefined;
    selectedModel = false;
  }

  function setSelected(object, model) {
    clearSelected();
    selected = object;
    selectedModel = model;
    if (model) {
      bounds = new THREE.Box3().setFromObject(object).getBoundingSphere(new THREE.Sphere());
      environmentTarget ??= createStudioEnvironment();
      scene.environment = environmentTarget.texture;
      applyLights("model");
      fillFocusAreas(object.userData.kind);
    } else {
      if (!object.geometry.boundingSphere) object.geometry.computeBoundingSphere();
      bounds = object.geometry.boundingSphere;
      scene.environment = null;
      applyLights("hull");
      fillFocusAreas();
    }
    scene.add(object);
  }

  function fillFocusAreas(kind) {
    const areas = kind ? focusAreasFor(kind) : [];
    focusSelect.replaceChildren(new Option("Whole ship", ""), ...areas.map((area) => new Option(area.label, area.id)));
    focusLabel.hidden = areas.length === 0;
  }

  function flyTo(position, target) {
    if (fleetReduced || !orbit) {
      camera.position.copy(position);
      orbit?.target.copy(target);
      orbit?.update();
      requestRender();
      return;
    }
    tween = { start: performance.now(), duration: 650, fromP: camera.position.clone(), toP: position.clone(), fromT: orbit.target.clone(), toT: target.clone() };
    requestRender();
  }

  function focusArea(id) {
    if (!selected || !selectedModel) return;
    const preset = focusAreasFor(selected.userData.kind).find((area) => area.id === id);
    if (!preset) { reset(); return; }
    const { target, position } = focusFraming(preset, selected.scale.x);
    flyTo(position, target);
  }

  function focusPoint(clientX, clientY) {
    if (!selected || !orbit) return;
    const rect = orbitSurface.getBoundingClientRect();
    pointer.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(selected, true)[0];
    if (!hit) return;
    const toCamera = scratchA.copy(camera.position).sub(hit.point);
    const stand = Math.max(orbit.minDistance * 3, toCamera.length() * 0.45);
    flyTo(hit.point.clone().addScaledVector(toCamera.normalize(), stand), hit.point.clone());
  }

  // Keeps panning inside the ship so the view can never be lost in empty space.
  function clampTarget() {
    if (!bounds || !orbit) return;
    const offset = scratchA.copy(orbit.target).sub(bounds.center);
    const limit = bounds.radius * 0.92;
    if (offset.length() <= limit) return;
    offset.setLength(limit);
    const delta = scratchB.copy(bounds.center).add(offset).sub(orbit.target);
    orbit.target.add(delta);
    camera.position.add(delta);
  }

  // The standard hull appears immediately; the Blender model replaces it as soon as it has loaded.
  function show(index) {
    const token = ++loadToken;
    material ??= createMaterial();
    setSelected(new THREE.Mesh(createInspectionHull(index), material), false);
    choice.value = String(index);
    dialog.querySelector("h2").textContent = choice.selectedOptions[0].text;
    status.hidden = true;
    reset();
    const [kind, , length] = fleet[index];
    if (!hasModel(kind)) return;
    status.hidden = false;
    status.textContent = "Loading detailed model…";
    loadModel(kind, lowPowerDevice() ? "medium" : "inspect", length).then((model) => {
      if (token !== loadToken || !selected || !dialog.open) {
        model.userData.release();
        return;
      }
      setSelected(model, true);
      status.hidden = true;
      reset();
    }).catch(() => {
      if (token === loadToken) status.textContent = "Detailed model unavailable. Showing the standard hull.";
    });
  }

  function open(index) {
    if (dialog.open) return;
    previousFocus = document.activeElement;
    dialog.showModal();
    passage.dataset.inspecting = "";
    orbit = new OrbitControls(camera, orbitSurface);
    orbit.enablePan = true;
    orbit.screenSpacePanning = true;
    orbit.zoomToCursor = true;
    orbit.panSpeed = 0.9;
    orbit.enableDamping = !fleetReduced;
    orbit.dampingFactor = 0.13;
    orbit.minPolarAngle = 0.07;
    orbit.maxPolarAngle = Math.PI - 0.07;
    orbit.addEventListener("change", () => { clampTarget(); requestRender(); });
    show(index);
  }

  function close() {
    if (!dialog.open) return;
    loadToken++;
    tween = undefined;
    orbit.dispose();
    orbit = undefined;
    clearSelected();
    scene.environment = null;
    environmentTarget?.dispose();
    environmentTarget = undefined;
    dialog.close();
    delete passage.dataset.inspecting;
    if (previousFocus && previousFocus !== document.body && passage.contains(previousFocus)) {
      previousFocus.focus({ preventScroll: true });
    } else {
      entry.focus({ preventScroll: true });
    }
    requestRender();
  }

  function pick(event) {
    if (entry.hidden || !fleetCamera || event.target.closest("a, button, input, select")) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    ray.setFromCamera(pointer, fleetCamera);
    const intersection = ray.intersectObjects(ships.filter((ship) => ship.visible), false)[0];
    if (intersection) return ships.indexOf(intersection.object);
  }

  on(runway, "pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || entry.hidden) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: runway.scrollTop };
  });
  on(runway, "pointercancel", () => { press = undefined; });
  on(runway, "pointerup", (event) => {
    const start = press;
    press = undefined;
    if (!start || event.pointerId !== start.id || start.scroll !== runway.scrollTop ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 7) return;
    const index = pick(event);
    if (index !== undefined) open(index);
  });
  on(runway, "pointermove", (event) => {
    if (event.pointerType === "mouse") runway.classList.toggle("ship-under-pointer", pick(event) !== undefined);
  });
  on(runway, "pointerleave", () => runway.classList.remove("ship-under-pointer"));
  on(entry, "click", () => open(0));
  on(choice, "change", () => show(Number(choice.value)));
  on(focusSelect, "change", () => focusArea(focusSelect.value));
  on(orbitSurface, "dblclick", (event) => focusPoint(event.clientX, event.clientY));
  on(orbitSurface, "pointerup", (event) => {
    if (event.pointerType !== "touch") return;
    const now = performance.now();
    if (lastTap && now - lastTap.time < 320 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 28) {
      focusPoint(event.clientX, event.clientY);
      lastTap = undefined;
    } else lastTap = { time: now, x: event.clientX, y: event.clientY };
  });
  on(dialog.querySelector("[data-reset]"), "click", reset);
  on(dialog.querySelector("[data-return]"), "click", close);
  on(dialog, "cancel", (event) => {
    event.preventDefault();
    event.stopPropagation();
    close();
  });
  on(orbitSurface, "keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "Home"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") { reset(); return; }
    if (event.shiftKey && event.key.startsWith("Arrow")) {
      const step = camera.position.distanceTo(orbit.target) * 0.06;
      const right = scratchA.setFromMatrixColumn(camera.matrix, 0).multiplyScalar(step);
      const up = scratchB.setFromMatrixColumn(camera.matrix, 1).multiplyScalar(step);
      const delta = new THREE.Vector3();
      if (event.key === "ArrowLeft") delta.sub(right);
      if (event.key === "ArrowRight") delta.add(right);
      if (event.key === "ArrowUp") delta.add(up);
      if (event.key === "ArrowDown") delta.sub(up);
      orbit.target.add(delta);
      camera.position.add(delta);
      clampTarget();
      orbit.update();
      requestRender();
      return;
    }
    spherical.setFromVector3(camera.position.clone().sub(orbit.target));
    if (event.key === "ArrowLeft") spherical.theta -= 0.16;
    if (event.key === "ArrowRight") spherical.theta += 0.16;
    if (event.key === "ArrowUp") spherical.phi -= 0.13;
    if (event.key === "ArrowDown") spherical.phi += 0.13;
    if (event.key === "+" || event.key === "=") spherical.radius *= 0.86;
    if (event.key === "-") spherical.radius /= 0.86;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi, orbit.minPolarAngle, orbit.maxPolarAngle);
    spherical.radius = THREE.MathUtils.clamp(spherical.radius, orbit.minDistance, orbit.maxDistance);
    camera.position.setFromSpherical(spherical).add(orbit.target);
    orbit.update();
    requestRender();
  });

  return {
    get active() { return Boolean(selected); },
    close,
    update(progress, view, reducedMotion) {
      entry.hidden = progress < 0.42;
      fleetCamera = view;
      fleetReduced = reducedMotion;
    },
    resize() {
      if (selected) {
        camera.aspect = orbitSurface.clientWidth / Math.max(1, orbitSurface.clientHeight);
        camera.updateProjectionMatrix();
      }
    },
    draw() {
      if (tween) {
        const u = THREE.MathUtils.clamp((performance.now() - tween.start) / tween.duration, 0, 1);
        const e = u * u * (3 - 2 * u);
        camera.position.lerpVectors(tween.fromP, tween.toP, e);
        orbit.target.lerpVectors(tween.fromT, tween.toT, e);
        if (u >= 1) tween = undefined;
        requestRender();
      }
      cameraLight.target.position.copy(orbit.target);
      orbit.update();
      renderer.render(scene, camera);
    },
    dispose() {
      orbit?.dispose();
      events.abort();
      delete passage.dataset.inspecting;
      entry.remove();
      dialog.remove();
      clearSelected();
      material?.dispose();
      environmentTarget?.dispose();
      cameraLight.dispose?.();
    },
  };
}
