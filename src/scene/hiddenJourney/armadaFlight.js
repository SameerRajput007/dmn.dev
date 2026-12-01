import * as THREE from "three";

export const armadaStart = 0.72;
export const armadaOverview = { x: -11, y: 22, z: -986.8, fov: 55, portraitFov: 13 };
export const portraitWeight = (aspect) => 1 - THREE.MathUtils.smoothstep(aspect, 0.48, 1.16);

export function createArmadaFlight() {
  const look = new THREE.Vector3();
  const rotation = new THREE.Quaternion();

  return (camera, fraction) => {
    const portrait = portraitWeight(camera.aspect);
    const overview = THREE.MathUtils.smoothstep(fraction, 0.64, 1);
    const fov = armadaOverview.fov + armadaOverview.portraitFov * portrait * overview;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (fraction <= 0) return;
    const bend = THREE.MathUtils.smoothstep(fraction, 0.0, 0.84);
    const settle = THREE.MathUtils.smoothstep(fraction, 0.44, 1.0);
    rotation.copy(camera.quaternion);
    camera.position.x += 24 * bend - settle * 35;
    camera.position.y += 11 * bend + settle * 11;
    // Match the incoming axial rate, then settle into the formation view.
    camera.position.z -= 345 * (fraction + 0.42 * fraction * fraction - 0.58 * fraction ** 3);
    look.set(5 + 10 * bend - 26 * settle, 8 + 14 * settle, camera.position.z - 175);
    camera.lookAt(look);
    camera.quaternion.slerp(rotation, 1 - THREE.MathUtils.smoothstep(fraction, 0, 0.42));
  };
}
