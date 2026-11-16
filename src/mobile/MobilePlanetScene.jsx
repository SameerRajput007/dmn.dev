import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createInkfall, createPandora, createBloodmoon, createArcadia, createEquinox, createParticleAstronaut } from '../scene/createJourneyScene.js';
import { createSpaceDestinations } from '../scene/spaceDestinations.js';
import { createParticleSpacecraft, spacecraftPose } from '../scene/particleSpacecraft.js';
const factories = { inkfall: createInkfall, aetheris: createPandora, moonfall: createBloodmoon, arcadia: createArcadia, equinox: createEquinox, createParticleAstronaut };

// Mounted only in the mobile tree. Shared model factories never receive mobile edits.
export default function MobilePlanetScene({ planet, motionOn, theme, visible = true }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 150);
    const light = theme === 'light';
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
    const trajectory = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)), new THREE.PointsMaterial({ color: light ? 0x773b25 : 0xffbd91, size: .055, transparent: true, opacity: light ? .95 : .85, depthTest: false }));
    trajectory.rotation.z = -.22;
    scene.add(trajectory);
    model.traverse(o => {
      const m = o.material;
      if (!m) return;
      if (m.uniforms?.alpha) m.uniforms.alpha.value = 1;
      if (m.color) m.color.multiplyScalar(light ? .72 : 1);
      if (light && m.blending === THREE.AdditiveBlending) m.blending = THREE.NormalBlending;
    });
    const resize = () => {
      const w = el.clientWidth, h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h); camera.aspect = w / h;
      camera.position.set(0, 0, Math.max(10.5, 4.2 / (Math.tan(Math.PI * 42 / 360) * camera.aspect)));
      if (destinations || ship || astronaut) camera.position.set(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    let frame = 0, last = -Infinity, disposed = false;
    const render = now => {
      if (disposed) return;
      if (!document.hidden && now - last >= 1000 / 30) {
        const t = motionOn ? now * .001 : 0;
        if (!ship && !destinations && !astronaut) model.rotation.y = t * .08;
        trajectory.rotation.y = motionOn ? Math.sin(t * .12) * .1 : 0;
        model.traverse(o => { if (o.material?.uniforms?.time) o.material.uniforms.time.value = t; });
        if (destinations) destinations.update(planet === 'horizon' ? .735 : .395, camera.aspect, !motionOn);
        if (ship) ship.update(spacecraftPose(planet === 'fighter' ? .50 : .20, true, false), camera.aspect, renderer.getPixelRatio());
        if (astronaut) astronaut.update(.665, camera.aspect, !motionOn, camera.fov, renderer.getPixelRatio());
        renderer.render(scene, camera); last = now;
      }
      if (motionOn || (astronaut && !astronaut.ready)) frame = requestAnimationFrame(render);
    };
    const draw = () => { last = -Infinity; if (!motionOn) render(performance.now()); };
    ship?.ready.then(() => { if (!disposed) draw(); });
    const lost = e => { e.preventDefault(); setFailed(true); };
    renderer.domElement.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', draw);
    const redraw = new ResizeObserver(draw); redraw.observe(el);
    render(performance.now());
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); redraw.disconnect();
      document.removeEventListener('visibilitychange', draw);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      ship?.cancelLoading(); astronaut?.cancel();
      const geometries = new Set(), materials = new Set();
      scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); });
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose());
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [planet, motionOn, theme, visible]);
  return <div className="mobile-planet-scene" ref={host} aria-hidden="true">{failed && <span className="mobile-scene-fallback">{planet.toUpperCase()} / ORBITAL VIEW UNAVAILABLE</span>}</div>;
}
