import * as THREE from "three";
import { createShipInspector } from "./hiddenJourney/shipInspector.js";
import { createArmada } from "./hiddenJourney/armada.js";
import { armadaStart, createArmadaFlight } from "./hiddenJourney/armadaFlight.js";
import { createAdrian } from "./hiddenJourney/adrian.js";
import { createAstronomicalFlight } from "./hiddenJourney/astronomicalFlight.js";
import { createNebulaParticleWorld } from "./hiddenJourney/nebulaParticleWorld.js";
import { createPetrovaConnection, petrovaKnot } from "./hiddenJourney/petrovaConnection.js";
import { createNebulaVolume } from "./hiddenJourney/postItrianVolume.js";
import cloudDetailUrl from "./hiddenJourney/eagle-preview.jpg?url";

export function createPassageScene(canvas, onAssetError, {
  mobile, requestRender, onPassageReady, sharedRenderer, controls,
}) {
  const renderer = sharedRenderer ?? new THREE.WebGLRenderer({
    canvas, alpha: true, antialias: false, powerPreference: "low-power",
  });
  if (!sharedRenderer) renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1 : 1.35));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010205);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1750);
  const flight = createAstronomicalFlight(scene, renderer, mobile);
  const earlyCloudDetail = createNebulaParticleWorld(scene, flight.texture, renderer, camera, mobile);
  const adrian = createAdrian(scene, mobile, controls);
  const volume = createNebulaVolume(scene, renderer, mobile, requestRender, petrovaKnot);
  const petrova = createPetrovaConnection(scene, volume.fieldUniforms, mobile);
  const armada = createArmada(scene, mobile);
  const flyToArmada = createArmadaFlight();
  const inspector = createShipInspector(controls, renderer, armada.hulls, requestRender);
  let heldTime = 0;
  let inspecting = false;
  let pausedTime = 0;
  let disposed = false;

  return {
    renderer,
    get inspectionActive() { return inspector.active; },
    closeInspector: inspector.close,
    async prepare() {
      try {
        const [image] = await Promise.all([
          new THREE.ImageLoader().loadAsync(cloudDetailUrl),
          volume.ready,
        ]);
        if (disposed) return;
        flight.texture.image = image;
        flight.texture.colorSpace = THREE.SRGBColorSpace;
        flight.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        flight.texture.needsUpdate = true;
        if (!renderer.getContext().isContextLost()) {
          renderer.initTexture(flight.texture);
          await Promise.all([renderer.compileAsync(scene, camera), volume.warm()]);
        }
        if (!disposed) onPassageReady(true);
      } catch {
        if (!disposed) onAssetError();
      }
    },
    warm() {
      renderer.initTexture(flight.texture);
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      flight.resize(camera);
      inspector.resize();
    },
    draw(progress, pointer, time, reducedMotion, frameMs) {
      if (renderer.getContext().isContextLost()) return;
      if (inspector.active) {
        if (!inspecting) heldTime = time;
        inspecting = true;
        inspector.draw();
        return;
      }
      if (inspecting) pausedTime += Math.max(0, time - heldTime);
      inspecting = false;
      time -= pausedTime;
      const flightProgress = reducedMotion ? progress : progress / armadaStart;
      const arrival = reducedMotion ? Number(progress === 1) :
        THREE.MathUtils.clamp((progress - armadaStart) / (1 - armadaStart), 0, 1);
      const { originalJourney, fullJourney } = flight.update(flightProgress, pointer, time, camera);
      flyToArmada(camera, arrival);
      armada.update(arrival, time, camera);
      camera.updateMatrixWorld();
      inspector.update(arrival, camera, reducedMotion);
      adrian.update(time, false, originalJourney, camera);
      earlyCloudDetail.update(time, camera, false,
        1 - THREE.MathUtils.smoothstep(fullJourney, 0.18, 0.40));
      const volumeFade = THREE.MathUtils.smoothstep(fullJourney, 0.19, 0.44);
      const post = THREE.MathUtils.smoothstep(fullJourney, 0.64, 0.70);
      volume.update(camera, false, volumeFade, post, frameMs);
      petrova.update(fullJourney, volumeFade, time, camera, canvas);
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      inspector.dispose();
      armada.dispose();
      adrian.dispose();
      volume.dispose();
      flight.texture.dispose();
      const geometries = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        object.material?.dispose();
      });
      geometries.forEach((geometry) => geometry.dispose());
      if (!sharedRenderer) renderer.dispose();
    },
  };
}
