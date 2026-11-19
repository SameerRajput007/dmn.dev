import * as THREE from "three";
import { createNebulaVolume } from "./nebulaVolume.js";
import { nebulaStart, nebulaEnd } from "./journeyWindow.js";

// Camera travel for the early gas passage is independent of the portfolio
// camera so the world encounters retain their existing positions and timing.
export function createJourneyNebula(scene, renderer, mobile, requestRender) {
  const viewpoint = new THREE.PerspectiveCamera();
  let volume;

  return {
    update(progress, time, camera, light, reducedMotion) {
      if (!volume && progress >= 0.004 && progress < nebulaEnd) {
        volume = createNebulaVolume(scene, renderer, mobile, requestRender);
      }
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
      const quality = mobile ? 0.8 : 0.92;
      volume.update(reducedMotion ? 0 : time, viewpoint, light, visibility, quality);
    },

    dispose() {
      volume?.dispose();
    }
  };
}
