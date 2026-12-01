import * as THREE from "three";
import { createNebulaVolume } from "./nebulaVolume.js";
import { createNebulaQuality } from "./nebulaQuality.js";
import { nebulaStart, nebulaEnd } from "./journeyWindow.js";

// Camera travel for the early gas passage is independent of the portfolio
// camera so the world encounters retain their existing positions and timing.
export function createJourneyNebula(scene, renderer, mobile, requestRender, onPassageReady) {
  const viewpoint = new THREE.PerspectiveCamera();
  let volume;
  const quality = createNebulaQuality(mobile);
  let previousProgress;
  let resolution = 1;

  const prepare = () => {
    volume ??= createNebulaVolume(scene, renderer, mobile, requestRender, onPassageReady);
  };

  return {
    prepare,
    update(progress, time, camera, light, reducedMotion, frameMs) {
      if (!volume && progress >= 0.004 && progress < nebulaEnd) prepare();
      if (!volume) return;
      const phase = THREE.MathUtils.clamp((progress - 0.014) / 0.048, 0, 1);
      const visibility = THREE.MathUtils.smoothstep(progress, nebulaStart, 0.022)
        * (1 - THREE.MathUtils.smoothstep(progress, 0.046, nebulaEnd));
      const distance = THREE.MathUtils.lerp(300, 704, phase);
      viewpoint.aspect = camera.aspect;
      viewpoint.fov = camera.fov + (mobile ? 5 : 0);
      viewpoint.position.set(
        Math.sin(phase * Math.PI * 1.5) * 9 + camera.position.x * 10,
        Math.sin(phase * Math.PI * 2) * 4 + camera.position.y * 9,
        -distance
      );
      viewpoint.quaternion.copy(camera.quaternion);
      viewpoint.updateMatrixWorld();
      // Static cached frames do not measure the cost of marching a new view.
      if (visibility > 0.15 && !reducedMotion && Math.abs(progress - previousProgress) > 0.00001) {
        resolution = quality.sample(frameMs);
      } else {
        quality.reset();
      }
      previousProgress = progress;
      volume.update(reducedMotion ? 0 : time, viewpoint, light, visibility, mobile ? 0.8 : 0.92, reducedMotion ? 1 : resolution);
    },

    dispose() {
      volume?.dispose();
    }
  };
}
