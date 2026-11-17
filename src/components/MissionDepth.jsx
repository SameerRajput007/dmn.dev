
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function MissionDepth({
  phase,level,latency,signal,repositoryCount
}) {
  const host = useRef(null);
  const active=useRef(phase);

  // DMN_LIVE_INSTRUMENTS
  const readings=useRef({
    latency,signal,repositoryCount
  });

  useEffect(()=>{
    readings.current={
      latency,signal,repositoryCount
    };
  },[latency,signal,repositoryCount]);

  useEffect(() => {
    active.current = phase;
  }, [phase]);

  useEffect(() => {
    const el = host.current;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
      });
    } catch {
      return;
    }

    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38, 1, 0.1, 100
    );

    camera.position.z = 10.8;

    const core = new THREE.Group();
    scene.add(core);

    const blue = 0x65dfff;
    const red = 0xff4268;

    function line(points, color, opacity, parent) {
      const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

      const material = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const object = new THREE.Line(
        geometry, material
      );

      parent.add(object);
      return object;
    }

    function ring(r, start, end, color, opacity, parent) {
      const points = Array.from(
        { length: 100 }, (_, i) => {
          const a = start + (end - start) * i / 99;

          return new THREE.Vector3(
            r * Math.cos(a),
            r * Math.sin(a),
            0
          );
        }
      );

      return line(points, color, opacity, parent);
    }

    const layers = [];

    // Volumetric holographic energy.
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 128;
    const ctx = glowCanvas.getContext('2d');
    const gradient = ctx.createRadialGradient(
      64, 64, 0, 64, 64, 64
    );
    gradient.addColorStop(0, 'rgba(120,220,255,.8)');
    gradient.addColorStop(.2, 'rgba(45,170,255,.35)');
    gradient.addColorStop(.55, 'rgba(20,100,255,.08)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    const glowTexture = new THREE.CanvasTexture(glowCanvas);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: blue,
        transparent: true,
        opacity: .75,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    glow.scale.set(5.8, 5.8, 1);
    core.add(glow);

    // Independent spatial scanning assembly.
    const scanner = new THREE.Group();
    core.add(scanner);

    for (let i = 0; i < 3; i++) {
      const scanRing = new THREE.Mesh(
        new THREE.TorusGeometry(
          1.35 + i * .24, .009, 6, 160
        ),
        new THREE.MeshBasicMaterial({
          color: i === 1 ? red : blue,
          transparent: true,
          opacity: .8
        })
      );
      scanRing.rotation.set(i * .8, i * .65, 0);
      scanner.add(scanRing);
    }

    // Outer segmented instrument crown.
    const crown = new THREE.Group();
    core.add(crown);

    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24;
      const segment = new THREE.Mesh(
        new THREE.BoxGeometry(
          i % 4 === 0 ? .13 : .055, .035, .025
        ),
        new THREE.MeshBasicMaterial({
          color: i % 4 === 0 ? red : blue,
          transparent: true,
          opacity: .75
        })
      );
      segment.position.set(
        Math.cos(a) * 2.45,
        Math.sin(a) * 2.45,
        -.3
      );
      segment.rotation.z = a;
      crown.add(segment);
    }

    // Floating particles throughout the environment.
    const dustPositions = [];

    for (let i = 0; i < 900; i++) {
      dustPositions.push(
        Math.sin(i * 12.9898) * 9,
        Math.cos(i * 78.233) * 5,
        Math.sin(i * 39.425) * 4 - 2
      );
    }

    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(dustPositions, 3)
    );

    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: blue,
        size: .018,
        transparent: true,
        opacity: .35,
        depthWrite: false
      })
    );

    scene.add(dust);

    for (let j = 0; j < 7; j++) {
      const g = new THREE.Group();

      core.add(g);
      layers.push(g);

      g.rotation.set(
        0.12 + j * 0.19,
        j * 0.28,
        j * 0.3
      );

      const r = 1.25 + j * 0.18;

      for (let k = 0; k < 9; k++) {
        const a = k * Math.PI * 2 / 9;

        ring(
          r, a, a + 0.49,
          k % 3 === 0 ? red : blue,
          0.75, g
        );
      }

      const ticks = [];

      for (let k = 0; k < 72; k++) {
        const a = k * Math.PI / 36;
        const outer = r + (k % 6 === 0 ? .13 : .045);

        ticks.push(
          r * Math.cos(a),
          r * Math.sin(a), 0,
          outer * Math.cos(a),
          outer * Math.sin(a), 0
        );
      }

      const tickGeometry = new THREE.BufferGeometry();

      tickGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(ticks, 3)
      );

      g.add(new THREE.LineSegments(
        tickGeometry,
        new THREE.LineBasicMaterial({
          color: blue,
          transparent: true,
          opacity: .35,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      ));
    }

    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.94, 3),
      new THREE.MeshBasicMaterial({
        color: blue,
        wireframe: true,
        transparent: true,
        opacity: 0.19,
        depthWrite: false
      })
    );

    core.add(sphere);

    // DMN_LIVING_CORE

    const count = 6000;
    const xyz = [];
    const seeds = [];

    for (let i = 0; i < count; i++) {
      const y = 1 - 2 * (i + .5) / count;
      const a = i * 2.399963;
      const r = Math.sqrt(1 - y * y);

      const radius = .38 + .65 *
        Math.pow((i * .61803398875) % 1, .35);

      xyz.push(
        radius * r * Math.cos(a),
        radius * y,
        radius * r * Math.sin(a)
      );

      seeds.push((i * .754877666) % 1);
    }

    const geo = new THREE.BufferGeometry();

    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(xyz, 3)
    );

    geo.setAttribute(
      'aSeed',
      new THREE.Float32BufferAttribute(seeds, 1)
    );

    const uniforms = {
      uTime: { value: 0 },
      uAmplitude: { value: 0 },
      uAssembly: { value: 0 },
      uMode: { value: 0 },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(blue) }
    };

    const energyMaterial = new THREE.ShaderMaterial({
      uniforms,

      vertexShader: `
        uniform float uTime;
        uniform float uAmplitude;
        uniform float uAssembly;
        uniform float uMode;
        uniform float uPixelRatio;

        attribute float aSeed;

        varying float vSeed;
        varying float vEnergy;

        void main() {
          vSeed = aSeed;

          vec3 p = position;
          vec3 n = normalize(p);

          float t = uTime;

          float wave =
            sin(p.x * 7.0 + t * 1.4) *
            cos(p.y * 6.0 - t * 1.1);

          float flow =
            sin(p.z * 9.0 + t * 1.8 + aSeed * 6.28);

          float pulse =
            sin(t * 3.0 + aSeed * 12.0);

          float deformation =
            wave * .065 +
            flow * .035 +
            pulse * uAmplitude * .18;

          p += n * deformation;

          float angle =
            t * (.12 + aSeed * .16) +
            p.y * .5;

          mat2 rotation = mat2(
            cos(angle), -sin(angle),
            sin(angle), cos(angle)
          );

          p.xz = rotation * p.xz;

          float contraction =
            1.0 - uMode * .07;

          p *= contraction;

          vec3 dispersed =
            n * (2.5 + aSeed * 2.5);

          dispersed.y +=
            sin(aSeed * 40.0) * 1.4;

          p = mix(dispersed, p, uAssembly);

          vEnergy = .5 + .5 * wave;

          vec4 mv = modelViewMatrix *
            vec4(p, 1.0);

          gl_Position =
            projectionMatrix * mv;

          gl_PointSize = clamp(
            (1.5 + aSeed * 1.7 +
             uAmplitude * 2.5) *
             uPixelRatio * 8.0 / -mv.z,
            1.0, 8.0
          );
        }
      `,

      fragmentShader: `
        uniform vec3 uColor;
        uniform float uAssembly;
        uniform float uAmplitude;

        varying float vSeed;
        varying float vEnergy;

        void main() {
          float d = length(
            gl_PointCoord - vec2(.5)
          );

          float alpha =
            1.0 - smoothstep(.06,.5,d);

          vec3 color = mix(
            uColor,
            vec3(.85,.96,1.0),
            vEnergy * .45
          );

          if(vSeed > .96) {
            color = mix(
              color,
              vec3(1.0,.18,.34),
              .7
            );
          }

          float brightness =
            .55 + vEnergy * .45 +
            uAmplitude * .2;

          gl_FragColor = vec4(
            color * brightness,
            alpha * (.3 + uAssembly * .55)
          );
        }
      `,

      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const points = new THREE.Points(
      geo, energyMaterial
    );

    points.frustumCulled = false;
    core.add(points);

    const instruments = [];
    const displays = [];
    const labels = [
      ["voice","VOICE ACTIVITY"],
      ["repos","PUBLIC REPOS"],
      ["signal","AI SIGNAL"],
      ["latency","AI LATENCY"]
    ];

    for (const [x, y, z, r] of [
      [-4, 1.8, -1, 0.65],
      [4, -1.2, -0.5, 0.85],
      [-3.7, -2, -1, 0.48],
      [3.8, 2, -2, 0.5]
    ]) {
      const g = new THREE.Group();

      g.position.set(x, y, z);
      g.rotation.set(0.25, 0.4, 0);

      scene.add(g);
      instruments.push(g);

      const [id,title]=labels[displays.length];

      const canvas=document.createElement("canvas");
      canvas.width=canvas.height=512;

      const ctx=canvas.getContext("2d");
      const texture=new THREE.CanvasTexture(canvas);
      texture.colorSpace=THREE.SRGBColorSpace;

      const sprite=new THREE.Sprite(
        new THREE.SpriteMaterial({
          map:texture,
          transparent:true,
          depthWrite:false
        })
      );

      sprite.position.set(x,y,z+.15);
      sprite.scale.set(r*2.4,r*2.4,1);
      scene.add(sprite);

      displays.push({
        id,title,ctx,texture,last:""
      });

      for (let k = 0; k < 5; k++) {
        ring(
          r,
          k * 1.256,
          k * 1.256 + 0.9,
          k % 2 ? red : blue,
          0.55, g
        );
      }

      ring(
        r * 0.72, 0, Math.PI * 2,
        blue, 0.3, g
      );

      line([
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x * 0.65, y * 0.65, z),
        new THREE.Vector3(x * 0.48, y * 0.48, 0)
      ], blue, 0.22, scene);
    }


    let lastReading=-Infinity;

    function updateInstruments(now,mode){
      if(now-lastReading<100)return;
      lastReading=now;

      const data=readings.current;

      const audioActive=
        mode==="listening"||mode==="speaking";

      const voice=audioActive
        ? Math.round(
            Math.min(1,Math.max(0,level.current||0))*100
          )
        : 0;

      for(const item of displays){
        let value="--";
        let sub="STANDBY";
        let color="#65dfff";
        let progress=0;

        switch(item.id){
          case "voice":
            value=voice+"%";
            sub=audioActive?mode.toUpperCase():"IDLE";
            progress=voice/100;
            color=mode==="listening"
              ? "#64f5cf":"#65dfff";
            break;

          case "latency":
            value=data.signal==="LINKING"
              ? "..."
              : data.latency===null
                ? "--":String(data.latency);
            sub=data.signal==="LINKING"
              ? "MEASURING":"MS / LAST REQUEST";
            break;

          case "signal":
            value=data.signal||"STANDBY";
            sub="LAST AI REQUEST";
            color=value==="LIVE"
              ? "#64f5cf"
              : ["ERROR","OFFLINE","LINKING"].includes(value)
                ? "#ff4268":"#65dfff";
            progress=value==="LIVE"?1:0;
            break;

          case "repos":
            value=data.repositoryCount===null
              ? "--"
              : String(data.repositoryCount).padStart(2,"0");
            sub=data.repositoryCount===null
              ? "NO SIGNAL":"GITHUB / PUBLIC";
            color=data.repositoryCount===null
              ? "#65dfff":"#64f5cf";
            break;
        }

        const key=[value,sub,color,progress].join("|");
        if(item.last===key||!item.ctx)continue;
        item.last=key;

        const ctx=item.ctx;
        ctx.clearRect(0,0,512,512);

        ctx.beginPath();
        ctx.arc(256,256,177,0,Math.PI*2);
        ctx.fillStyle="rgba(3,14,27,.85)";
        ctx.fill();

        for(let i=0;i<60;i++){
          const a=i*Math.PI/30-Math.PI/2;
          const r=i%5===0?180:191;

          ctx.beginPath();
          ctx.moveTo(
            256+Math.cos(a)*r,
            256+Math.sin(a)*r
          );
          ctx.lineTo(
            256+Math.cos(a)*204,
            256+Math.sin(a)*204
          );

          ctx.strokeStyle=i%5===0
            ? color:"rgba(101,223,255,.3)";
          ctx.lineWidth=i%5===0?3:1;
          ctx.stroke();
        }

        if(progress>0){
          ctx.beginPath();
          ctx.arc(
            256,256,166,-Math.PI/2,
            -Math.PI/2+Math.PI*2*progress
          );
          ctx.strokeStyle=color;
          ctx.lineWidth=7;
          ctx.shadowColor=color;
          ctx.shadowBlur=15;
          ctx.stroke();
          ctx.shadowBlur=0;
        }

        ctx.textAlign="center";
        ctx.textBaseline="middle";

        ctx.fillStyle="#91b8cc";
        ctx.font="500 25px monospace";
        ctx.fillText(item.title,256,186,320);

        ctx.fillStyle=color;
        ctx.font="bold 60px monospace";
        ctx.shadowColor=color;
        ctx.shadowBlur=12;
        ctx.fillText(value,256,258,320);

        ctx.shadowBlur=0;
        ctx.fillStyle="#a0c8db";
        ctx.font="400 23px monospace";
        ctx.fillText(sub,256,324,300);

        item.texture.needsUpdate=true;
      }
    }

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let mx = 0;
    let my = 0;
    let frame;

    const move = e => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.35;
      my = (e.clientY / window.innerHeight - 0.5) * 0.25;
    };

    window.addEventListener('pointermove', move);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;

      if (!w || !h) return;

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
      );

      renderer.setSize(w, h, false);
      uniforms.uPixelRatio.value =
        renderer.getPixelRatio();


      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let started = null;
    let previous = null;
    let energyTime = 0;
    let amplitude = 0;
    let ringTime = 0;

    const targetColor = new THREE.Color();

    const draw = now => {
      if (started === null) started = now;

      const dt = previous === null ? 0 :
        Math.min((now - previous) / 1000, .05);

      previous = now;

      const mode = active.current;

      const rawAmplitude =
        mode === "listening" || mode === "speaking"
          ? Math.min(1, Math.max(0, level.current || 0))
          : mode === "thinking" ? .24 : .025;

      const smooth = 1 - Math.exp(-dt * 9);

      amplitude = reduced ? 0 :
        THREE.MathUtils.lerp(
          amplitude, rawAmplitude, smooth
        );

      const speed =
        mode === "thinking" ? 2.2 :
        mode === "speaking" ? 1.35 :
        mode === "listening" ? .65 : 1;

      if (!reduced) {
        energyTime += dt;
        ringTime += dt * speed;
      }

      const t = energyTime;

      const assembly = reduced ? 1 :
        THREE.MathUtils.smoothstep(
          (now - started) / 1000, 0, 1.8
        );

      uniforms.uTime.value = t;
      uniforms.uAssembly.value = assembly;
      uniforms.uAmplitude.value = amplitude;

      uniforms.uMode.value = THREE.MathUtils.lerp(
        uniforms.uMode.value,
        mode === "listening" ? 1 : 0,
        smooth
      );

      targetColor.setHex(
        mode === "thinking" ? red :
        mode === "listening" ? 0x64f5cf :
        mode === "speaking" ? 0x8acaff :
        blue
      );

      uniforms.uColor.value.lerp(
        targetColor, smooth
      );

      const scale =
        1 + amplitude * .13 +
        (reduced ? 0 : Math.sin(t * 1.4) * .018);

      core.scale.setScalar(
        THREE.MathUtils.lerp(
          core.scale.x, scale, smooth
        )
      );

      core.rotation.y += (
        (reduced ? 0 : mx) - core.rotation.y
      ) * smooth * .5;

      core.rotation.x += (
        (reduced ? 0 : my) - core.rotation.x
      ) * smooth * .5;

      layers.forEach((g, i) => {
        g.rotation.z =
          ringTime * .08 *
          (i % 2 ? 1 : -1) + i * .3;

        g.scale.setScalar(
          .65 + assembly * .35
        );
      });

      sphere.rotation.y = t * .12;
      sphere.material.opacity =
        .07 + assembly * .07;

      points.rotation.y = -t * .035;

      instruments.forEach((g, i) => {
        g.rotation.z =
          t * .07 * (i % 2 ? 1 : -1);
      });

      scanner.rotation.y = ringTime * .16;
      scanner.rotation.x = t * .07;

      crown.rotation.z = -ringTime * .035;
      crown.scale.setScalar(
        .7 + assembly * .3
      );

      dust.rotation.y = t * .008;

      glow.material.color.lerp(
        targetColor, smooth
      );

      glow.material.opacity =
        (.42 + Math.sin(t * 1.5) * .07 +
        amplitude * .28) * assembly;

      updateInstruments(now,mode);
      renderer.render(scene,camera);

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    el.dataset.ready = 'true';

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', move);

      scene.traverse(o => {
        o.geometry?.dispose();
        o.material?.dispose();
      });

      displays.forEach(item=>item.texture.dispose());
      glowTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      delete el.dataset.ready;
    };
  }, []);

  return (
    <div
      ref={host}
      className="mc-depth"
      aria-hidden="true"
    />
  );
}
