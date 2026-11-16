import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { generateCloud } from '../exploration/holographicCloud.js';
import { createCloudScheduler } from '../exploration/cloudScheduler.js';
import { createMobileFrameLoop } from './frameLoop.js';
import { createOpticalMaterial } from './opticalMaterial.js';
import { placeOpticalCamera } from './opticalPose.js';
const requestCloud = createCloudScheduler(() => new Worker(new URL('../exploration/holographicCloud.worker.js', import.meta.url), { type: 'module' }), 1);
const clouds = new Map();
function cache(key, data) {
  clouds.delete(key); clouds.set(key, data);
  while (clouds.size > 4) clouds.delete(clouds.keys().next().value);
}
const cloudKey = ({ planet, area, sector, camera }) => `${planet}:${area}:${planet === 'inkfall' && area === 0 ? sector * 2 + camera : -1}`;

function MobileOpticalCamera(props) {
  const host = useRef(null), latest = useRef(props), api = useRef(null);
  latest.current = props;
  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false }); }
    catch { el.dataset.cloudError = 'true'; return; }
    renderer.setPixelRatio(1); // Preserve the accepted mobile quality budget.
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1, .1, 350);
    cam.rotation.order = 'YXZ';
    const target = cam.clone(), mat = createOpticalMaterial(1, props.theme === 'light');
    const mesh = new THREE.Points(new THREE.BufferGeometry(), mat); scene.add(mesh);
    const geometryCache = new Map();
    let state = latest.current, loadedKey, requestedKey, cancelRequest, disposed = false, generation = 0;
    let tween = false, placed = false, drag = null, width = 0, height = 0;
    const positionCamera = () => {
      placeOpticalCamera(target, state);
      cam.fov = 75; cam.updateProjectionMatrix();
      tween = placed && state.motionOn;
      if (!tween) { cam.position.copy(target.position); cam.quaternion.copy(target.quaternion); }
      placed = true; loop.invalidate();
    };
    const loop = createMobileFrameLoop(({ elapsed, delta }) => {
      if (tween) {
        const blend = 1 - Math.exp(-Math.max(delta, 1 / 60) * 18);
        cam.position.lerp(target.position, blend); cam.quaternion.slerp(target.quaternion, blend);
        if (cam.position.distanceToSquared(target.position) < .00001 && cam.quaternion.angleTo(target.quaternion) < .0001) {
          cam.position.copy(target.position); cam.quaternion.copy(target.quaternion); tween = false;
        }
      }
      mat.uniforms.time.value = state.motionOn ? elapsed : 0;
      if (loadedKey) renderer.render(scene, cam);
      return tween;
    });
    const visibility = () => loop.setActive(state.active && !document.hidden);
    document.addEventListener('visibilitychange', visibility);
    const resize = () => {
      const w = el.clientWidth, h = Math.max(1, el.clientHeight);
      if (w === width && h === height) return;
      width = w; height = h; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); loop.invalidate();
    };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    const commit = (key, data) => {
      if (disposed || key !== requestedKey) return;
      let geo = geometryCache.get(key);
      if (!geo) {
        geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(data.color, 3));
        geo.setAttribute('kind', new THREE.BufferAttribute(data.kind, 1));
        geo.setDrawRange(0, Math.min(data.kind.length, 160000));
      }
      geometryCache.delete(key); geometryCache.set(key, geo);
      if (!loadedKey) mesh.geometry.dispose();
      mesh.geometry = geo; loadedKey = key;
      while (geometryCache.size > 2) { const oldest = geometryCache.keys().next().value; geometryCache.get(oldest).dispose(); geometryCache.delete(oldest); }
      delete el.dataset.cloudError; delete el.dataset.cloudLoading; el.removeAttribute('aria-busy');
      positionCamera(); loop.invalidate();
    };
    const update = next => {
      const previous = state; state = next;
      const light = state.theme === 'light';
      renderer.setClearColor(light ? 0xe7eff2 : 0x020a10); mat.uniforms.mobileLight.value = light ? 1 : 0;
      loop.setMotion(state.motionOn); visibility();
      const key = cloudKey(state);
      if (key !== requestedKey) {
        requestedKey = key; cancelRequest?.(); const version = ++generation;
        el.dataset.cloudLoading = 'true'; el.setAttribute('aria-busy', 'true');
        const ready = data => { if (disposed || version !== generation) return; cache(key, data); commit(key, data); };
        const fail = () => { if (!disposed && version === generation) { el.dataset.cloudError = 'true'; el.removeAttribute('aria-busy'); } };
        const cached = clouds.get(key);
        if (cached) ready(cached);
        else if (typeof Worker === 'undefined') { try { ready(generateCloud({ ...state, compact: true, preview: false })); } catch { fail(); } }
        else cancelRequest = requestCloud(key, { planet: state.planet, area: state.area, sector: state.sector, camera: state.camera, compact: true, preview: false }, ready, fail);
      } else if (loadedKey === key && (previous.area !== state.area || previous.sector !== state.sector || previous.camera !== state.camera)) positionCamera();
      if (!state.motionOn && tween) { tween = false; cam.position.copy(target.position); cam.quaternion.copy(target.quaternion); }
      loop.invalidate();
    };
    const down = e => { tween = false; drag = [e.clientX, e.clientY]; if (e.pointerType !== 'touch' || state.touchLook) el.setPointerCapture(e.pointerId); };
    const move = e => {
      if (!drag) return;
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
      if (e.pointerType === 'touch' && !state.touchLook && Math.abs(dy) > Math.abs(dx)) return;
      cam.rotation.y -= dx * .004;
      if (e.pointerType !== 'touch' || state.touchLook) cam.rotation.x = THREE.MathUtils.clamp(cam.rotation.x - dy * .004, -1.56, 1.56);
      drag = [e.clientX, e.clientY]; loop.invalidate();
    };
    const up = () => { drag = null; };
    const wheel = e => { if (!state.touchLook) return; e.preventDefault(); tween = false; cam.fov = THREE.MathUtils.clamp(cam.fov + e.deltaY * .04, 35, 105); cam.updateProjectionMatrix(); loop.invalidate(); };
    const key = e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-'].includes(e.key)) return;
      e.preventDefault(); tween = false;
      if (['+', '-'].includes(e.key)) { cam.fov = THREE.MathUtils.clamp(cam.fov + (e.key === '+' ? -5 : 5), 35, 105); cam.updateProjectionMatrix(); }
      else { cam.rotation.y += e.key === 'ArrowLeft' ? .12 : e.key === 'ArrowRight' ? -.12 : 0; cam.rotation.x = THREE.MathUtils.clamp(cam.rotation.x + (e.key === 'ArrowUp' ? .12 : e.key === 'ArrowDown' ? -.12 : 0), -1.56, 1.56); }
      loop.invalidate();
    };
    const lost = e => { e.preventDefault(); el.dataset.cloudError = 'true'; loop.setActive(false); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('keydown', key); renderer.domElement.addEventListener('webglcontextlost', lost);
    api.current = { update }; update(latest.current);
    return () => {
      disposed = true; generation++; api.current = null; cancelRequest?.(); loop.dispose(); observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); el.removeEventListener('keydown', key);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      if (!loadedKey) mesh.geometry.dispose(); geometryCache.forEach(g => g.dispose()); mat.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      delete el.dataset.cloudError; delete el.dataset.cloudLoading; el.removeAttribute('aria-busy');
    };
  }, [props.planet]);
  useEffect(() => { api.current?.update(props); }, [props]);
  return <div className="cc-panorama" ref={host} tabIndex={0} role="group" aria-label="Interactive holographic landscape. Drag or use arrow keys to look around." style={{ touchAction: props.touchLook ? 'none' : 'pan-y', cursor: 'grab', position: 'relative', minHeight: 240 }} />;
}
export default memo(MobileOpticalCamera);
