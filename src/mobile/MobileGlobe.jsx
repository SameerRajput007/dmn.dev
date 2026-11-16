import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createPandora, createInkfall, createBloodmoon, createArcadia, createEquinox } from '../scene/createJourneyScene.js';
import { createMobileFrameLoop } from './frameLoop.js';
const factories = { inkfall: createInkfall, aetheris: createPandora, moonfall: createBloodmoon, arcadia: createArcadia, equinox: createEquinox };
const palette = { inkfall: 0xdde8ef, aetheris: 0x51e6c9, moonfall: 0xff6948, arcadia: 0xd3a1ff, equinox: 0x91caff };
function MobileGlobe({ planet, count, area, onArea, motionOn, theme }) {
  const host = useRef(null), latest = useRef({ area, onArea, motionOn, theme }), api = useRef(null);
  latest.current = { area, onArea, motionOn, theme };
  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1)); el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.z = 8;
    const root = new THREE.Group(); scene.add(root);
    const original = (factories[planet] || createPandora)(.74); root.add(original);
    const materials = new Map();
    original.traverse(o => { if (o.material) { materials.set(o.material, o.material.blending); if (o.material.uniforms?.alpha) o.material.uniforms.alpha.value = 1; } });
    const tint = palette[planet] || palette.aetheris;
    root.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1.83, 36, 22)), new THREE.LineBasicMaterial({ color: tint, transparent: true, opacity: .13 })));
    const markers = [];
    for (let i = 0; i < count; i++) {
      const y = .65 - 1.3 * (i + .5) / count, p = i * 2.399963, r = Math.sqrt(1 - y * y);
      const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: tint }));
      m.position.set(r * Math.cos(p), y, r * Math.sin(p)).multiplyScalar(1.87); m.userData.index = i; root.add(m); markers.push(m);
    }
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.02 + i * .19, .008, 6, 128), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .5 }));
      ring.rotation.set(1 + i * .31, .2 + i * .4, .4); scene.add(ring);
    }
    let state = latest.current, visible = true, offset = 0, heading = 0, drag = null, width = 0, height = 0;
    const loop = createMobileFrameLoop(({ delta, elapsed }) => {
      const marker = markers[state.area];
      const target = marker ? Math.PI / 2 - Math.atan2(marker.position.z, marker.position.x) : 0;
      const difference = Math.atan2(Math.sin(target - heading), Math.cos(target - heading));
      heading = state.motionOn ? heading + difference * (1 - Math.exp(-Math.max(delta, 1 / 60) * 18)) : target;
      root.rotation.y = heading + offset + (state.motionOn && !marker ? elapsed * .08 : 0);
      for (const material of materials.keys()) if (material.uniforms?.time) material.uniforms.time.value = state.motionOn ? elapsed : 0;
      markers.forEach((m, i) => m.scale.setScalar(i === state.area ? 1.7 : 1));
      renderer.render(scene, camera);
      return state.motionOn && Math.abs(difference) > .0001;
    });
    const visibility = () => loop.setActive(visible && !document.hidden);
    const update = next => {
      state = next;
      for (const [m, originalBlending] of materials) {
        const blending = state.theme === 'light' && originalBlending === THREE.AdditiveBlending ? THREE.NormalBlending : originalBlending;
        if (m.blending !== blending) { m.blending = blending; m.needsUpdate = true; }
      }
      loop.setMotion(state.motionOn); visibility(); loop.invalidate();
    };
    const resize = () => {
      if (!el.clientWidth || !el.clientHeight || (width === el.clientWidth && height === el.clientHeight)) return;
      width = el.clientWidth; height = el.clientHeight; renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix(); loop.invalidate();
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); }); io.observe(el);
    const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
    const down = e => { drag = { x: e.clientX, start: e.clientX, y: e.clientY }; if (e.pointerType !== 'touch') el.setPointerCapture(e.pointerId); };
    const move = e => {
      if (!drag) return;
      if (e.pointerType === 'touch' && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.start)) return;
      offset += (e.clientX - drag.x) * .009; drag.x = e.clientX; loop.invalidate();
    };
    const up = e => {
      if (drag && Math.hypot(e.clientX - drag.start, e.clientY - drag.y) < 6) {
        const b = el.getBoundingClientRect(); pointer.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
        ray.setFromCamera(pointer, camera); const hit = ray.intersectObjects(markers)[0];
        if (hit && hit.object.getWorldPosition(new THREE.Vector3()).z > 0) state.onArea(hit.object.userData.index);
      }
      drag = null;
    };
    const cancel = () => { drag = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cancel);
    document.addEventListener('visibilitychange', visibility);
    api.current = { update }; update(latest.current);
    return () => {
      api.current = null; loop.dispose(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', visibility);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', cancel);
      const geometries = new Set(), resources = new Set(); scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) resources.add(o.material); });
      geometries.forEach(g => g.dispose()); resources.forEach(m => m.dispose()); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [planet, count]);
  useEffect(() => { api.current?.update(latest.current); }, [area, onArea, motionOn, theme]);
  return <div className="cc-globe" ref={host} />;
}
export default memo(MobileGlobe);
