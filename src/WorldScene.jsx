import { useEffect, useRef } from "react";
import * as THREE from "three";

function makeStars(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 2] = -Math.random() * 38;
    const tint = Math.random();
    colors[i * 3] = 0.62 + tint * 0.36;
    colors[i * 3 + 1] = 0.69 + tint * 0.24;
    colors[i * 3 + 2] = 0.78 + tint * 0.18;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function makeShip() {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: 0x8bc9ff, wireframe: true, transparent: true, opacity: 0.8 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.7, 5, 1, true), material);
  body.rotation.x = -Math.PI / 2;
  group.add(body);

  const wingGeometry = new THREE.BufferGeometry();
  wingGeometry.setAttribute("position", new THREE.Float32BufferAttribute([
    0, 0, 0.2, -2.2, 0, 0.9, -0.25, 0, 1.15,
    0, 0, 0.2, 2.2, 0, 0.9, 0.25, 0, 1.15,
    -2.2, 0, 0.9, -0.8, 0, -0.1, -0.25, 0, 1.15,
    2.2, 0, 0.9, 0.8, 0, -0.1, 0.25, 0, 1.15,
  ], 3));
  group.add(new THREE.LineSegments(wingGeometry, new THREE.LineBasicMaterial({ color: 0xff6848, transparent: true, opacity: 0.8 })));
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff6549 }));
  beacon.position.z = 1.3;
  group.add(beacon);
  return group;
}

function makeAvatar() {
  const group = new THREE.Group();
  const dots = new THREE.PointsMaterial({
    color: 0xff7355,
    size: 0.035,
    transparent: true,
    opacity: 0.88,
    sizeAttenuation: true,
  });
  const head = new THREE.Points(new THREE.IcosahedronGeometry(0.55, 3), dots);
  head.position.y = 1.6;
  group.add(head);

  const torso = new THREE.Points(new THREE.CapsuleGeometry(0.53, 1.5, 7, 16), dots);
  torso.position.y = 0.05;
  group.add(torso);

  const shoulderFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.012, 5, 96),
    new THREE.MeshBasicMaterial({ color: 0x8bc9ff, transparent: true, opacity: 0.52 }),
  );
  shoulderFrame.position.y = 0.85;
  shoulderFrame.rotation.x = Math.PI / 2.5;
  group.add(shoulderFrame);

  const halo = new THREE.Points(
    new THREE.TorusGeometry(1.15, 0.006, 3, 96),
    new THREE.PointsMaterial({ color: 0xff7355, size: 0.028, transparent: true, opacity: 0.62 }),
  );
  halo.position.y = 0.75;
  halo.rotation.x = Math.PI / 2.2;
  group.add(halo);
  return group;
}

export default function WorldScene({ progress, motionOn }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ progress, motionOn });

  useEffect(() => {
    stateRef.current = { progress, motionOn };
  }, [progress, motionOn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      canvas.parentElement?.classList.add("scene-failed");
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 12);

    const starGeometry = makeStars(window.innerWidth < 700 ? 300 : 850);
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true }));
    scene.add(stars);

    const planetGroup = new THREE.Group();
    const planet = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2, 3),
      new THREE.MeshBasicMaterial({ color: 0x232c3b, wireframe: true, transparent: true, opacity: 0.38 }),
    );
    planetGroup.add(planet);
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x133850, transparent: true, opacity: 0.12, side: THREE.BackSide }),
    );
    planetGroup.add(atmosphere);
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.012, 6, 160),
      new THREE.MeshBasicMaterial({ color: 0xff6748, transparent: true, opacity: 0.52 }),
    );
    orbit.rotation.x = Math.PI / 2.3;
    planetGroup.add(orbit);
    planetGroup.position.set(5.2, 0.4, -5);
    scene.add(planetGroup);

    const ship = makeShip();
    ship.position.set(-1.4, 0.25, -3.2);
    ship.scale.setScalar(0.75);
    scene.add(ship);

    const avatar = makeAvatar();
    avatar.position.set(1.4, -1.4, -4.4);
    avatar.scale.setScalar(0.68);
    scene.add(avatar);

    const projectGroup = new THREE.Group();
    const projectColors = [0xff6848, 0x77caff, 0x9b84ff];
    projectColors.forEach((color, index) => {
      const node = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.36, 1),
        new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.8 }),
      );
      node.position.set((index - 1) * 2.1, (index % 2 ? 0.7 : -0.55), 0);
      projectGroup.add(node);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.63, 0.009, 5, 48),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }),
      );
      ring.position.copy(node.position);
      ring.rotation.x = Math.PI / 2.5;
      projectGroup.add(ring);
    });
    projectGroup.position.set(0.2, 0, -4);
    scene.add(projectGroup);

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.25 : 1.7));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const clock = new THREE.Clock();
    const render = () => {
      raf = requestAnimationFrame(render);
      const time = clock.getElapsedTime();
      const { progress: p, motionOn: moving } = stateRef.current;
      const chapter = Math.min(5, p * 6);

      if (moving) {
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, Math.sin(chapter * 0.68) * 1.15, 0.035);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, Math.cos(chapter * 0.42) * 0.42, 0.035);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, 12 - chapter * 1.25, 0.035);
        camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, Math.sin(chapter * 0.7) * 0.025, 0.025);
        ship.rotation.z = Math.sin(time * 0.16) * 0.06;
        ship.position.y = 0.25 + Math.sin(time * 0.3) * 0.12;
        planetGroup.rotation.y = time * 0.025;
        projectGroup.rotation.y = Math.sin(time * 0.08) * 0.12;
        avatar.rotation.y = Math.sin(time * 0.11) * 0.12;
        stars.rotation.y = time * 0.003;
      } else {
        camera.position.set(0, 0, 12);
        camera.rotation.set(0, 0, 0);
        ship.rotation.set(0, 0, 0);
        planetGroup.rotation.set(0, 0, 0);
        projectGroup.rotation.set(0, 0, 0);
        avatar.rotation.set(0, 0, 0);
      }

      const phase = moving ? chapter : 0;
      planetGroup.position.x = THREE.MathUtils.lerp(5.2, -3.4, THREE.MathUtils.smoothstep(phase, 1.5, 4.8));
      planetGroup.position.y = 0.4 + Math.sin(phase * 0.7) * 0.45;
      ship.position.x = THREE.MathUtils.lerp(-1.4, 4.8, THREE.MathUtils.smoothstep(phase, 0.8, 3.2));
      ship.position.z = THREE.MathUtils.lerp(-3.2, -7, THREE.MathUtils.smoothstep(phase, 0.5, 3.8));
      projectGroup.position.x = THREE.MathUtils.lerp(5, 0.2, THREE.MathUtils.smoothstep(phase, 2.1, 3.5));
      avatar.position.x = THREE.MathUtils.lerp(6, 1.4, THREE.MathUtils.smoothstep(phase, 3.3, 5.4));
      avatar.position.y = -1.4 + Math.sin(phase * 0.45) * 0.28;

      ship.visible = phase > 0.5 && phase < 5.8;
      projectGroup.visible = phase > 1.8 && phase < 5.3;
      avatar.visible = phase > 3.2 || !moving;
      renderer.render(scene, camera);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);

  return <div className="world-scene" aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
