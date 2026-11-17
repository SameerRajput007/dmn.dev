import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const palette = {
  voice: [0x35e5cb, 0x927aff, 0x8deaff],
  neural: [0xa78bfa, 0x527aff, 0xe1d7ff],
  latency: [0xffb85c, 0xff7645, 0xffe5ae]
};

export function installCinematicIntelligence({
  instruments,
  active,
  visible = () => true,
  metrics
}) {
  // DMN_LAZY_WEBGL_V1
  let renderer;

  function ensureRenderer() {
    if (renderer) return renderer;

    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });

    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;

    return renderer;
  }

  const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const views = [];

  function random(i) {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function metal(color) {
    return new THREE.MeshStandardMaterial({
      color,
      metalness: .65,
      roughness: .3,
      emissive: color,
      emissiveIntensity: .16
    });
  }

  function luminous(color, opacity = 1) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1
    });
  }

  function ring(radius, color, thickness = .012) {
    return new THREE.Mesh(
      new THREE.TorusGeometry(
        radius, thickness, 6, 96
      ),
      luminous(color, .65)
    );
  }

  function createVoice(scene, colors) {
    const group = new THREE.Group();
    scene.add(group);

    const waves = [];

    for (let layer = 0; layer < 9; layer++) {
      const count = 160;
      const points = new Float32Array(count * 3);

      const geometry = new THREE.BufferGeometry();

      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(points, 3)
      );

      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: new THREE.Color(colors[0]).lerp(
            new THREE.Color(colors[1]), layer / 8
          ),
          transparent: true,
          opacity: .55 + layer * .035
        })
      );

      group.add(line);
      waves.push({ geometry, points, count, layer });
    }

    const bands = [];

    const geometry = new THREE.CylinderGeometry(
      .035, .035, 1, 8
    );

    const material = metal(colors[0]);

    for (let i = 0; i < 64; i++) {
      const angle = i / 64 * Math.PI * 2;

      const bar = new THREE.Mesh(
        geometry, material
      );

      bar.position.set(
        Math.cos(angle) * 2.35,
        0,
        Math.sin(angle) * 2.35
      );

      group.add(bar);
      bands.push(bar);
    }

    for (const radius of [2.35, 2.55, 2.8]) {
      const r = ring(radius, colors[0]);
      r.rotation.x = Math.PI / 2;
      r.position.y = -.65;
      group.add(r);
    }

    const particles = new Float32Array(420 * 3);

    for (let i = 0; i < 420; i++) {
      particles[i * 3] = (random(i) - .5) * 6;
      particles[i * 3 + 1] = (random(i + 1) - .5) * 2;
      particles[i * 3 + 2] = (random(i + 2) - .5) * 3;
    }

    const pg = new THREE.BufferGeometry();

    pg.setAttribute(
      "position",
      new THREE.BufferAttribute(particles, 3)
    );

    const dust = new THREE.Points(
      pg,
      new THREE.PointsMaterial({
        color: colors[2],
        size: .035,
        transparent: true,
        opacity: .55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    group.add(dust);

    return (time, data) => {
      const level = Math.min(
        1, Math.max(0, Number(data.level) || 0)
      );

      const amplitude = .025 + level * .95;

      for (const wave of waves) {
        for (let i = 0; i < wave.count; i++) {
          const x = (i / (wave.count - 1) - .5) * 5.4;

          const envelope = Math.exp(-x * x * .15);

          wave.points[i * 3] = x;

          wave.points[i * 3 + 1] =
            Math.sin(x * 3.8 - time * 4 + wave.layer * .38)
            * amplitude * envelope
            + Math.sin(x * 7.4 + time * 2)
            * amplitude * .18;

          wave.points[i * 3 + 2] =
            (wave.layer - 4) * .21;
        }

        wave.geometry.attributes.position.needsUpdate = true;
        wave.geometry.computeBoundingSphere();
      }

      bands.forEach((bar, i) => {
        const height = .045 + level * (
          .25 + .9 * Math.abs(
            Math.sin(i * .29 + time * 3)
          )
        );

        bar.scale.y = height;
        bar.position.y = -.65 + height / 2;
      });

      dust.material.opacity = .12 + level * .6;

      if (!reduced) {
        dust.rotation.y = time * .035;
      }
    };
  }

  function createNeural(scene, colors) {
    const brain = new THREE.Group();
    scene.add(brain);

    const positions = [];
    const connections = [];
    const nodes = [];

    // Two sculpted cerebral hemispheres.
    for (let side of [-1, 1]) {
      for (let i = 0; i < 360; i++) {
        const y = 1 - 2 * (i + .5) / 360;
        const angle = i * 2.399963;
        const radius = Math.sqrt(1 - y * y);

        const fold =
          1 + .09 * Math.sin(angle * 5 + y * 12)
          + .055 * Math.cos(angle * 11);

        const x =
          side * .82
          + Math.cos(angle) * radius * .79 * fold;

        const py = y * 1.35 * fold;
        const z =
          Math.sin(angle) * radius * 1.52 * fold;

        positions.push(x, py, z);
        nodes.push(new THREE.Vector3(x, py, z));
      }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );

    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: colors[2],
        size: .042,
        transparent: true,
        opacity: .92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    brain.add(points);

    for (let i = 0; i < nodes.length; i++) {
      let added = 0;

      for (let j = i + 1; j < nodes.length; j++) {
        const distance = nodes[i].distanceTo(nodes[j]);

        if (distance < .31 && distance > .06) {
          connections.push(
            ...nodes[i].toArray(),
            ...nodes[j].toArray()
          );

          if (++added >= 4) break;
        }
      }
    }

    const networkGeometry = new THREE.BufferGeometry();

    networkGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(connections, 3)
    );

    const network = new THREE.LineSegments(
      networkGeometry,
      new THREE.LineBasicMaterial({
        color: colors[0],
        transparent: true,
        opacity: .4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    brain.add(network);

    // Transparent dimensional hemisphere shells.
    for (const side of [-1, 1]) {
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(1, 32, 24),
        new THREE.MeshStandardMaterial({
          color: colors[1],
          emissive: colors[0],
          emissiveIntensity: .18,
          transparent: true,
          opacity: .075,
          depthWrite: false,
          roughness: .25,
          metalness: .3
        })
      );

      shell.scale.set(.8, 1.3, 1.5);
      shell.position.x = side * .82;
      brain.add(shell);
    }

    const pulses = [];

    const pulseGeometry = new THREE.SphereGeometry(
      .045, 8, 6
    );

    const pulseMaterial = luminous(colors[2]);

    for (let i = 0; i < 42; i++) {
      const pulse = new THREE.Mesh(
        pulseGeometry, pulseMaterial
      );

      brain.add(pulse);
      pulses.push(pulse);
    }

    const orbit = ring(2.1, colors[0]);
    orbit.rotation.x = Math.PI / 2;
    orbit.position.y = -1.6;
    scene.add(orbit);

    return (time, data) => {
      const phase = String(data.phase || "").toUpperCase();

      const intensity =
        phase.includes("PROCESS") ? 1 :
        phase.includes("SPEAK") ? .85 :
        phase.includes("LISTEN") ? .6 : .15;

      network.material.opacity = .24 + intensity * .48;
      points.material.size = .035 + intensity * .025;

      pulses.forEach((pulse, i) => {
        const index = Math.floor(
          (time * (8 + intensity * 35) + i * 17)
          % nodes.length
        );

        pulse.position.copy(nodes[index]);
        pulse.visible = i < Math.ceil(intensity * 42);
      });

      if (!reduced) {
        brain.rotation.y = Math.sin(time * .2) * .18;
      }
    };
  }

  function createLatency(scene, colors) {
    const network = new THREE.Group();
    scene.add(network);

    const positions = [
      new THREE.Vector3(-2.4, 0, 0),
      new THREE.Vector3(-.8, .65, -.6),
      new THREE.Vector3(.8, -.2, .6),
      new THREE.Vector3(2.4, 0, 0)
    ];

    const paths = [];
    const packets = [];

    positions.forEach((position, i) => {
      const node = new THREE.Group();
      node.position.copy(position);

      const body = new THREE.Mesh(
        new THREE.IcosahedronGeometry(.32, 1),
        metal(colors[0])
      );

      node.add(body);

      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(.48, 1),
        new THREE.MeshBasicMaterial({
          color: colors[2],
          wireframe: true,
          transparent: true,
          opacity: .35
        })
      );

      node.add(shell);

      for (let j = 0; j < 2; j++) {
        const r = ring(.57 + j * .13, colors[j]);
        r.rotation.set(j * 1.3, .5, i * .3);
        node.add(r);
      }

      network.add(node);
    });

    for (let i = 0; i < 3; i++) {
      const start = positions[i];
      const end = positions[i + 1];

      for (let lane = 0; lane < 5; lane++) {
        const middle = start.clone().lerp(end, .5);
        middle.y += (lane - 2) * .17;

        const curve = new THREE.CatmullRomCurve3([
          start, middle, end
        ]);

        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(
            curve, 24, .013, 5, false
          ),
          luminous(colors[lane % 2], .5)
        );

        network.add(tube);
        paths.push(curve);

        const packet = new THREE.Mesh(
          new THREE.SphereGeometry(.065, 10, 8),
          luminous(colors[2])
        );

        network.add(packet);
        packets.push(packet);
      }
    }

    const history = new THREE.Group();
    scene.add(history);

    const bars = [];
    const barGeometry = new THREE.BoxGeometry(.1, 1, .12);
    const barMaterial = metal(colors[1]);

    for (let i = 0; i < 32; i++) {
      const bar = new THREE.Mesh(
        barGeometry, barMaterial
      );

      bar.position.x = (i - 15.5) * .16;
      bar.position.z = 1.6;
      history.add(bar);
      bars.push(bar);
    }

    return (time, data) => {
      const processing = String(data.phase)
        .toUpperCase().includes("PROCESS");

      packets.forEach((packet, i) => {
        packet.visible = processing;

        const point = paths[i].getPoint(
          (time * .8 + i * .13) % 1
        );

        packet.position.copy(point);
      });

      const samples = (data.latencyHistory || [])
        .slice(-32);

      const max = Math.max(100, ...samples);

      bars.forEach((bar, i) => {
        const value = samples[i] || 0;
        const height = .025 + value / max * .8;

        bar.scale.y = height;
        bar.position.y = -1.4 + height / 2;
      });
    };
  }



  // DMN_UNIQUE_INSTRUMENTS

  function voiceHistory(scene, _colors) {
    const terrain = new THREE.Group();
    scene.add(terrain);

    const samples = new Array(40).fill(0);
    const rows = [];

    let lastSample = -Infinity;

    for (let j = 0; j < 20; j++) {
      const points = new Float32Array(40 * 3);
      const geometry = new THREE.BufferGeometry();

      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(points, 3)
      );

      const color = new THREE.Color(0x35e5cb)
        .lerp(new THREE.Color(0x927aff), j / 19);

      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: .4 + j / 40
        })
      );

      terrain.add(line);
      rows.push({ geometry, points });
    }

    return (time, data) => {
      if (time - lastSample >= .25) {
        samples.push(
          Math.min(1, Math.max(0, data.level || 0))
        );

        samples.shift();
        lastSample = time;
      }

      rows.forEach(({ geometry, points }, j) => {
        for (let i = 0; i < 40; i++) {
          points[i * 3] = (i - 19.5) * .14;

          points[i * 3 + 1] =
            samples[i] * 2.2 *
            Math.exp(-Math.pow((j - 9.5) / 6, 2));

          points[i * 3 + 2] = (j - 9.5) * .16;
        }

        geometry.attributes.position.needsUpdate = true;
        geometry.computeBoundingSphere();
      });
    };
  }

  function audioResonator(scene, _colors) {
    const core = new THREE.Group();
    scene.add(core);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 3),
      new THREE.MeshStandardMaterial({
        color: 0x23bfae,
        emissive: 0x136d91,
        emissiveIntensity: .5,
        metalness: .7,
        roughness: .2,
        wireframe: true
      })
    );

    core.add(shell);

    const resonators = [];

    for (let i = 0; i < 9; i++) {
      const r = ring(
        1.35 + i * .085,
        i % 2 ? 0x927aff : 0x35e5cb,
        .018
      );

      r.rotation.set(i * .63, i * .37, i * .21);
      core.add(r);
      resonators.push(r);
    }

    return (time, data) => {
      const level = Math.min(1, data.level || 0);

      shell.scale.setScalar(1 + level * .25);
      shell.material.emissiveIntensity = .3 + level * 2;

      resonators.forEach((r, i) => {
        r.rotation.y = i * .37 + time * .12;
        r.scale.setScalar(
          1 + level * .22 *
          Math.sin(time * 5 + i * .6)
        );
      });
    };
  }

  function intelligenceReactor(scene, _colors) {
    const reactor = new THREE.Group();
    scene.add(reactor);

    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(.85, 1),
      metal(0x7d85ff)
    );

    reactor.add(body);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 1),
      luminous(0xd1c3ff, .2)
    );

    shell.material.wireframe = true;
    reactor.add(shell);

    const gyros = [];

    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();

      const r = ring(
        1.35 + i * .19,
        i % 2 ? 0x82baff : 0xb49aff,
        .045
      );

      g.add(r);

      for (let j = 0; j < 8; j++) {
        const a = j / 8 * Math.PI * 2;

        const marker = new THREE.Mesh(
          new THREE.BoxGeometry(.14, .07, .07),
          metal(0xbac8ed)
        );

        marker.position.set(
          Math.cos(a) * (1.35 + i * .19),
          Math.sin(a) * (1.35 + i * .19),
          0
        );

        marker.rotation.z = a;
        g.add(marker);
      }

      reactor.add(g);
      gyros.push(g);
    }

    return (time, data) => {
      const phase = String(data.phase).toUpperCase();

      const power = phase.includes("PROCESS") ? 1 :
        phase.includes("SPEAK") ? .8 :
        phase.includes("LISTEN") ? .5 : .15;

      body.material.emissiveIntensity = .2 + power;

      body.rotation.y = time * .18;

      gyros.forEach((g, i) => {
        g.rotation.set(
          i * .8 + time * (.05 + power * .13),
          i * .45 + time * .1,
          i * .3
        );
      });
    };
  }

  function neuralBranches(scene, _colors) {
    const structure = new THREE.Group();
    scene.add(structure);

    const paths = [];
    const pulses = [];

    const soma = new THREE.Mesh(
      new THREE.IcosahedronGeometry(.48, 2),
      metal(0x9e83ff)
    );

    structure.add(soma);

    function branch(start, direction, depth, seed) {
      const length = .75 * Math.pow(.76, 3 - depth);
      const end = start.clone().addScaledVector(
        direction, length
      );

      const mid = start.clone().lerp(end, .5);
      mid.y += (random(seed) - .5) * .24;

      const path = new THREE.CatmullRomCurve3([
        start, mid, end
      ]);

      structure.add(new THREE.Mesh(
        new THREE.TubeGeometry(
          path, 12, .012 + depth * .009, 6, false
        ),
        luminous(0xa78bfa, .7)
      ));

      paths.push(path);

      if (depth > 0) {
        for (let i = 0; i < 2; i++) {
          const next = direction.clone().add(
            new THREE.Vector3(
              random(seed + i * 13) - .5,
              random(seed + i * 17 + 1) - .5,
              random(seed + i * 19 + 2) - .5
            ).multiplyScalar(1.8)
          ).normalize();

          branch(end, next, depth - 1, seed * 3 + i + 1);
        }
      }
    }

    for (let i = 0; i < 8; i++) {
      const a = i * 2.399963;
      const y = 1 - 2 * (i + .5) / 8;
      const r = Math.sqrt(1 - y * y);

      branch(
        new THREE.Vector3(),
        new THREE.Vector3(
          Math.cos(a) * r, y, Math.sin(a) * r
        ),
        3, i + 10
      );
    }

    const geometry = new THREE.SphereGeometry(.045, 8, 6);
    const material = luminous(0xe7dcff);

    for (let i = 0; i < 24; i++) {
      const pulse = new THREE.Mesh(geometry, material);
      structure.add(pulse);
      pulses.push(pulse);
    }

    return (time, data) => {
      const busy = !/STANDBY|IDLE|ERROR/i.test(
        String(data.phase)
      );

      soma.material.emissiveIntensity = busy ? 1.2 : .2;

      pulses.forEach((pulse, i) => {
        pulse.visible = busy;
        pulse.position.copy(
          paths[i % paths.length].getPoint(
            (time * .8 + i * .13) % 1
          )
        );
      });
    };
  }

  function responseHistory(scene, _colors) {
    const bars = [];
    const history = [];

    let previous = null;

    const geometry = new THREE.BoxGeometry(.19, 1, .5);

    for (let i = 0; i < 24; i++) {
      const bar = new THREE.Mesh(
        geometry,
        metal(
          new THREE.Color(0xff783e).lerp(
            new THREE.Color(0xffdc82), i / 23
          )
        )
      );

      bar.position.x = (i - 11.5) * .23;
      scene.add(bar);
      bars.push(bar);
    }

    return (time, data) => {
      if (
        Number.isFinite(data.latency) &&
        data.latency !== previous
      ) {
        history.push(data.latency);
        previous = data.latency;
        if (history.length > 24) history.shift();
      }

      const recorded = Array.isArray(data.latencyHistory)
        ? data.latencyHistory.filter(Number.isFinite).slice(-24)
        : [];

      const samples = recorded.length ? recorded : history;

      const max = Math.max(100, ...samples);

      bars.forEach((bar, i) => {
        const index = i - (24 - samples.length);
        const value = samples[index] || 0;
        const height = .025 + value / max * 2.6;

        bar.scale.y = height;
        bar.position.y = -1.5 + height / 2;
        bar.visible = index >= 0;
      });
    };
  }

  function responsePulse(scene, _colors) {
    const transmitter = new THREE.Group();
    scene.add(transmitter);

    const emitter = new THREE.Mesh(
      new THREE.SphereGeometry(.42, 24, 16),
      metal(0xffae62)
    );

    transmitter.add(emitter);

    const pulses = [];

    for (let i = 0; i < 8; i++) {
      const r = ring(1, 0xffbd69, .022);
      r.rotation.x = Math.PI / 2;
      transmitter.add(r);
      pulses.push(r);
    }

    const orbit = ring(2.4, 0xc78646, .015);
    orbit.rotation.x = Math.PI / 2;
    transmitter.add(orbit);

    return (time, data) => {
      const busy = /PROCESS|SPEAK/i.test(
        String(data.phase)
      );

      emitter.material.emissiveIntensity = busy ? 2 : .2;

      pulses.forEach((pulse, i) => {
        const progress = (time * .5 + i / 8) % 1;

        pulse.visible = busy;

        pulse.scale.setScalar(.5 + progress * 2);
        pulse.position.y = progress * 1.4 - .7;
        pulse.material.opacity = 1 - progress;
      });
    };
  }

  const uniqueBuilders = {
    "voice activity history": voiceHistory,
    "audio signal monitor": audioResonator,
    "intelligence state": intelligenceReactor,
    "neural status monitor": neuralBranches,
    "neural response history": responseHistory,
    "ai response monitor": responsePulse
  };

  const uniqueNames = {
    "voice activity history": "ACOUSTIC HISTORY",
    "audio signal monitor": "ACOUSTIC RESONATOR",
    "intelligence state": "INTELLIGENCE REACTOR",
    "neural status monitor": "SYNAPTIC ARCHITECTURE",
    "neural response history": "RESPONSE TERRAIN",
    "ai response monitor": "TRANSMISSION PULSE"
  };


  const builders = {
    voice: createVoice,
    neural: createNeural,
    latency: createLatency
  };

  for (const { panel, type } of instruments) {
    if (!panel || panel.element.querySelector(".dmn-cinematic-field")) {
      continue;
    }

    const instrumentTitle = panel.element
      .querySelector("h2")?.textContent.trim().toLowerCase();

    const colors = palette[type];
    const accent = "#" + colors[0].toString(16).padStart(6, "0");

    const host = document.createElement("div");
    host.className = "dmn-cinematic-field";
    host.style.setProperty("--instrument-accent", accent);

    const names = {
      voice: "ACOUSTIC FIELD",
      neural: "NEURAL ARCHITECTURE",
      latency: "TRANSMISSION PATH"
    };

    host.innerHTML = `
      <div class="cinematic-viewport">
        <canvas aria-label="${uniqueNames[instrumentTitle] || names[type]} interactive 3D visualization"></canvas>
        <div class="cinematic-overlay">
          <span>${uniqueNames[instrumentTitle] || names[type]}</span>
          <span>● LIVE</span>
        </div>
        <div class="cinematic-axis">X / Y / Z · 360°</div>
      </div>
      <div class="cinematic-footer">
        <strong data-reading>—</strong>
        <div class="cinematic-tools">
          <button data-action="rotate" title="Toggle automatic rotation">⟳</button>
          <button data-action="zoom-in" title="Zoom in">＋</button>
          <button data-action="zoom-out" title="Zoom out">−</button>
          <button data-action="reset" title="Reset camera">↺</button>
        </div>
      </div>
      <div class="cinematic-note">
        ${type === "voice"
          ? "AMPLITUDE-DRIVEN ACOUSTIC MODEL"
          : type === "neural"
          ? "STATE-DRIVEN NEURAL MODEL"
          : "MEASURED LATENCY / SCHEMATIC SIGNAL PATH"}
      </div>
    `;

    panel.element.classList.add("dmn-cinematic-instrument");

    panel.element.style.setProperty(
      "--instrument-accent", accent
    );

    const previous = panel.element.querySelector(
      ".secondary-live-graph, .readings"
    );

    if (previous) {
      previous.insertAdjacentElement("afterend", host);
    } else {
      panel.element.querySelector("h2")
        ?.insertAdjacentElement("afterend", host);
    }

    const canvas = host.querySelector("canvas");
    const ctx = canvas.getContext("2d");

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38, 1, .1, 100
    );

    const initial = new THREE.Vector3(3.5, 2.5, 6.8);
    camera.position.copy(initial);

    const controls = new OrbitControls(camera, canvas);

    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 5;
    controls.maxDistance = 17;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = .65;

    scene.add(new THREE.HemisphereLight(
      0xcceeff, 0x151b38, 2.8
    ));

    const light = new THREE.DirectionalLight(
      colors[0], 4
    );

    light.position.set(4, 5, 6);
    scene.add(light);

    const rim = new THREE.DirectionalLight(
      colors[1], 3
    );

    rim.position.set(-5, 2, -4);
    scene.add(rim);

    const grid = new THREE.GridHelper(
      9, 24, colors[0], colors[1]
    );

    grid.position.y = -1.65;
    grid.material.transparent = true;
    grid.material.opacity = .12;
    scene.add(grid);

    const builder =
      uniqueBuilders[instrumentTitle] || builders[type];

    const update = builder(scene, colors);

    controls.addEventListener("start", () => {
      controls.autoRotate = false;
    });

    host.addEventListener("click", e => {
      e.stopPropagation();
    });

    canvas.addEventListener("pointerdown", e => {
      e.stopPropagation();
    });

    canvas.addEventListener("wheel", e => {
      e.stopPropagation();
    });

    host.querySelectorAll("[data-action]").forEach(button => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;

        if (action === "rotate") {
          controls.autoRotate = !controls.autoRotate;
        }

        if (action === "reset") {
          camera.position.copy(initial);
          controls.target.set(0, 0, 0);
          controls.autoRotate = !reduced;
        }

        if (action === "zoom-in") {
          camera.position.multiplyScalar(.85);
        }

        if (action === "zoom-out") {
          camera.position.multiplyScalar(1.15);
        }

        controls.update();
      });
    });

    views.push({
      panel, type, host, canvas, ctx,
      scene, camera, controls, update
    });
  }

  let last = 0;

  function render(now) {
    requestAnimationFrame(render);

    if (document.hidden || now - last < 42) return;
    last = now;

    const data = metrics();
    const time = reduced ? 0 : now / 1000;

    for (const view of views) {

      if (!visible(view.panel)) continue;

      const foreground = active(view.panel);
      if (!foreground && now - (view.previewTime || 0) < 180) {
        continue;
      }
      view.previewTime = now;


      const {
        canvas, ctx, camera, scene,
        controls, update, host, type
      } = view;

      const w = Math.min(
        640, Math.round(canvas.clientWidth * 1.4)
      );

      const h = Math.min(
        360, Math.round(canvas.clientHeight * 1.4)
      );

      if (!w || !h) continue;

      ensureRenderer();

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      if (renderer.domElement.width !== w ||
          renderer.domElement.height !== h) {
        renderer.setSize(w, h, false);
      }

      if (camera.aspect !== w / h) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }

      controls.update();
      update(time, data);

      renderer.render(scene, camera);

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(renderer.domElement, 0, 0, w, h);

      const reading =
        type === "voice"
          ? Math.round((data.level || 0) * 100) + "%"
          : type === "neural"
          ? String(data.phase || "STANDBY")
          : data.latency == null
          ? "AWAITING REQUEST"
          : Math.round(data.latency) + " ms";

      const output = host.querySelector("[data-reading]");

      if (output.textContent !== reading) {
        output.textContent = reading;
      }
    }
  }

  requestAnimationFrame(render);
}
