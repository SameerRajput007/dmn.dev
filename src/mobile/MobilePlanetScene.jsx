import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createInkfall, createPandora, createBloodmoon, createArcadia, createEquinox, createParticleAstronaut } from '../scene/createJourneyScene.js';
import { createSpaceDestinations } from '../scene/spaceDestinations.js';
import { createParticleSpacecraft, spacecraftPose } from '../scene/particleSpacecraft.js';
import { createMobileFrameLoop, createSceneRetention } from './frameLoop.js';
const retainedScenes = createSceneRetention(2);
const factories = { inkfall: createInkfall, aetheris: createPandora, moonfall: createBloodmoon, arcadia: createArcadia, equinox: createEquinox, createParticleAstronaut };

// Mounted only in the mobile tree. Shared model factories never receive mobile edits.
function MobilePlanetScene({ planet, motionOn, theme, visible = true, progressRef }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);
  const resource = useRef(null), identity = useRef(Symbol(planet));
  const latest = useRef({ visible, motionOn, theme });
  latest.current = { visible, motionOn, theme };
  useEffect(() => {
    const key = identity.current;
    return () => retainedScenes.remove(key);
  }, [planet]);
  useEffect(() => {
    if (resource.current) { resource.current.update(latest.current); return; }
    if (!visible) return;
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 150);
    let state = latest.current;
    let currentTheme;
    const baseMaterials = new Map();
    const ship = ['spacecraft', 'fighter'].includes(planet) ? createParticleSpacecraft(true) : null;
    const astronaut = planet === 'astronaut' ? createParticleAstronaut(true) : null;
    const destinations = ['horizon', 'station'].includes(planet) ? createSpaceDestinations(true) : null;
    const model = factories[planet]?.(1) || destinations?.group || ship?.group || astronaut?.group;
    scene.add(camera);
    if (destinations || ship || astronaut) camera.add(model); else scene.add(model);
    const dots = [];
    for (let i = 0; i < 100; i++) {
      const a = i / 100 * Math.PI * 2;
      dots.push(Math.cos(a) * 3.6, Math.sin(a) * 1.1, Math.sin(a) * .4);
    }
    const trajectory = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)), new THREE.PointsMaterial({ color: 0xffbd91, size: .055, transparent: true, opacity: .85, depthTest: false }));
    trajectory.rotation.z = -.22;
    scene.add(trajectory);
    model.traverse(o => {
      const m = o.material;
      if (!m) return;
      baseMaterials.set(m, { color: m.color?.clone(), blending: m.blending });
      if (m.uniforms?.alpha) m.uniforms.alpha.value = 1;
    });
    const applyTheme = () => {
      if (currentTheme === state.theme) return;
      currentTheme = state.theme;
      const light = currentTheme === 'light';
      trajectory.material.color.setHex(light ? 0x773b25 : 0xffbd91);
      trajectory.material.opacity = light ? .95 : .85;
      for (const [m, base] of baseMaterials) {
        if (base.color) m.color.copy(base.color).multiplyScalar(light ? .72 : 1);
        const blending = light && base.blending === THREE.AdditiveBlending ? THREE.NormalBlending : base.blending;
        if (m.blending !== blending) { m.blending = blending; m.needsUpdate = true; }
      }
    };
    const resize = () => {
      const w = el.clientWidth, h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h); camera.aspect = w / h;
      camera.position.set(0, 0, Math.max(10.5, 4.2 / (Math.tan(Math.PI * 42 / 360) * camera.aspect)));
      if (destinations || ship || astronaut) camera.position.set(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    let disposed = false;
    const loop = createMobileFrameLoop(({ elapsed }) => {
      const t = state.motionOn ? elapsed : 0;
      const p = state.motionOn ? progressRef.current : .48;
      const approach = THREE.MathUtils.smoothstep(p, 0, .58);
      const exit = THREE.MathUtils.smoothstep(p, .76, 1);
      if (!ship && !destinations && !astronaut) {
        model.rotation.y = p * 1.8 + t * .08;
        model.position.z = state.motionOn ? THREE.MathUtils.lerp(-9, 2, approach) + exit * 12 : 0;
        model.visible = !state.motionOn || p < .995;
      }
      trajectory.rotation.y = state.motionOn ? p * 1.6 : 0;
      trajectory.position.z = state.motionOn ? -8 + p * 14 : 0;
      trajectory.visible = !ship && !destinations && !astronaut && p < .95;
      model.traverse(o => { if (o.material?.uniforms?.time) o.material.uniforms.time.value = t; });
      if (destinations) {
        destinations.update(planet === 'horizon' ? .70 + .07 * p : .37 + .05 * p, camera.aspect, !state.motionOn);
        if (planet === 'horizon') destinations.saturn.position.setX(0);
        if (planet === 'horizon') destinations.saturn.position.setY(0);
      }
      if (ship) {
        const start = planet === 'fighter' ? .335 : .015;
        const end = planet === 'fighter' ? .605 : .30;
        const pose = spacecraftPose(THREE.MathUtils.lerp(start, end, state.motionOn ? p : .62), true, false);
        if (!state.motionOn) pose.opacity = 1;
        ship.update(pose, camera.aspect, renderer.getPixelRatio());
        ship.group.position.y += 2;
        ship.group.scale.multiplyScalar(1.45);
      }
      if (astronaut) astronaut.update(.64 + .06 * p, camera.aspect, !state.motionOn, camera.fov, renderer.getPixelRatio());
      renderer.render(scene, camera);
      return astronaut && !astronaut.ready;
    });
    const observer = new ResizeObserver(() => { resize(); loop.invalidate(); }); observer.observe(el); resize();
    ship?.ready.then(() => { if (!disposed) loop.invalidate(); });
    const lost = e => { e.preventDefault(); setFailed(true); loop.setActive(false); };
    renderer.domElement.addEventListener('webglcontextlost', lost);
    const visibility = () => loop.setActive(state.visible && !document.hidden);
    document.addEventListener('visibilitychange', visibility);
    const update = next => {
      state = next; applyTheme(); loop.setMotion(state.motionOn); visibility();
      retainedScenes.setActive(identity.current, state.visible);
      loop.invalidate();
    };
    resource.current = { update };
    const dispose = () => {

      disposed = true; loop.dispose(); observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      ship?.cancelLoading(); astronaut?.cancel();
      const geometries = new Set(), materials = new Set();
      scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); });
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose());
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      resource.current = null;
    };
    retainedScenes.add(identity.current, dispose);
    update(latest.current);
  }, [planet, motionOn, theme, visible, progressRef]);
  return <div className="mobile-planet-scene" ref={host} aria-hidden="true">{failed && <span className="mobile-scene-fallback">{planet.toUpperCase()} / ORBITAL VIEW UNAVAILABLE</span>}</div>;
}

export default memo(MobilePlanetScene);
