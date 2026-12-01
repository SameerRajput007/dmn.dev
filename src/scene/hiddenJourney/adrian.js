
import * as THREE from "three";

export function createAdrian(scene, mobile, controls) {

  const radius = 43;

  const group = new THREE.Group();

  group.name = "Adrian Planetary Encounter";

  group.position.set(53, -9, -305);

  scene.add(group);

  const uniforms = {
    uTime: { value: 0 },
    uLight: { value: 0 }
  };

  const vertexShader = `
    varying vec3 vLocal;
    varying vec3 vNormal;
    varying vec3 vWorld;

    void main(){

      vLocal = normalize(position);

      vNormal = normalize(
        mat3(modelMatrix)*normal
      );

      vWorld = (
        modelMatrix*vec4(position,1.0)
      ).xyz;

      gl_Position =
        projectionMatrix*
        modelViewMatrix*
        vec4(position,1.0);
    }
  `;


  // ADRIAN_TURBULENT_ATMOSPHERE
// ADRIAN_EMERALD_REFINEMENT
  const fragmentShader = `
    uniform float uTime;
    uniform float uLight;

    varying vec3 vLocal;
    varying vec3 vNormal;
    varying vec3 vWorld;

    float hash(vec3 p){
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
    }

    float noise(vec3 p){
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f*f*(3.0-2.0*f);

      return mix(
        mix(
          mix(hash(i),hash(i+vec3(1,0,0)),f.x),
          mix(hash(i+vec3(0,1,0)),
              hash(i+vec3(1,1,0)),f.x),
          f.y
        ),
        mix(
          mix(hash(i+vec3(0,0,1)),
              hash(i+vec3(1,0,1)),f.x),
          mix(hash(i+vec3(0,1,1)),
              hash(i+vec3(1,1,1)),f.x),
          f.y
        ),
        f.z
      );
    }

    float fbm(vec3 p){
      float value = 0.0;
      float amplitude = 0.5;

      for(int i=0;i<5;i++){
        value += noise(p)*amplitude;
        p = p*2.03+vec3(7.1,3.4,5.7);
        amplitude *= 0.5;
      }

      return value;
    }

    vec3 rotateAxis(vec3 p,vec3 axis,float a){
      return p*cos(a)
        +cross(axis,p)*sin(a)
        +axis*dot(axis,p)*(1.0-cos(a));
    }

    vec3 cyclone(
      vec3 p,
      vec3 center,
      float strength,
      float spread
    ){
      center = normalize(center);
      float d = length(p-center);

      float angle =
        strength*exp(-d*d*spread);

      return rotateAxis(p,center,angle);
    }

    void main(){

      vec3 p = normalize(vLocal);
      float t = uTime*0.007;

      // Slowly evolving atmospheric circulation.
      p = rotateAxis(
        p,vec3(0,1,0),
        t*(0.35+0.65*cos(p.y*6.0))
      );

      // Numerous compact atmospheric cyclones.
      // No single planet-sized whirlpool.

      for(int i=0;i<24;i++){

        float k = float(i);
        float y = 1.0-(k+0.5)/24.0*2.0;
        float a = k*2.39996323;
        float r = sqrt(max(0.0,1.0-y*y));

        vec3 center = vec3(
          cos(a)*r,y,sin(a)*r
        );

        float direction =
          mod(k,2.0)<0.5 ? 1.0 : -1.0;

        float strength =
          direction*(2.0+hash(center)*1.5);

        p = cyclone(
          p,center,
          strength+sin(t+k)*0.12,
          65.0+hash(center*9.0)*65.0
        );
      }

      // Interconnected multiscale gas currents.

      vec3 q = p*13.5;

      vec3 warp = vec3(
        fbm(q+vec3(3.1,7.2,1.4)),
        fbm(q+vec3(9.2,2.7,6.3)),
        fbm(q+vec3(1.8,5.4,8.2))
      );

      vec3 flow = q+(warp-0.5)*2.6;

      vec3 secondary = vec3(
        noise(flow*2.3+3.0),
        noise(flow*2.3+17.0),
        noise(flow*2.3+29.0)
      );

      flow += (secondary-0.5)*1.05;

      // Fine secondary atmospheric currents.
      vec3 upperFlow = flow*2.8;

      upperFlow += vec3(
        noise(flow*1.7+t*0.15),
        noise(flow*1.7+13.0),
        noise(flow*1.7+27.0)
      )*1.3;

      float density = fbm(flow);

      float detail = fbm(
        flow*3.1+warp*1.8
      );

      float micro = noise(flow*26.0);

      float upperCloud = fbm(upperFlow);

      float cloudEdge =
        1.0-smoothstep(
          0.012,0.085,
          abs(upperCloud-0.48)
        );

      float fineFilament =
        cloudEdge*smoothstep(
          0.36,0.70,detail
        );

      // Irregular cloud boundaries instead
      // of repeated sinusoidal ribbons.

      float boundary =
        1.0-smoothstep(
          0.018,0.095,
          abs(density-0.49)
        );

      float filament =
        boundary*smoothstep(
          0.34,0.72,detail
        );

      float billows = smoothstep(
        0.30,0.72,density
      );

      // Linear-space atmospheric palette.

      vec3 deep = vec3(
        0.002,0.018,0.008
      );

      vec3 emerald = vec3(
        0.008,0.145,0.038
      );

      vec3 olive = vec3(
        0.075,0.29,0.035
      );

      vec3 green = vec3(
        0.19,0.52,0.045
      );

      vec3 lime = vec3(
        0.64,0.91,0.19
      );

      vec3 gas = mix(
        deep,emerald,billows
      );

      gas = mix(
        gas,olive,
        smoothstep(0.40,0.65,detail)*0.65
      );

      gas = mix(
        gas,green,
        smoothstep(0.48,0.74,density)
      );

      gas = mix(
        gas,lime,filament*0.65
      );

      gas = mix(
        gas,
        vec3(0.48,0.82,0.16),
        fineFilament*0.36
      );

      // Localized copper and orange storms.

      float region = fbm(
        p*6.0+warp*1.1
      );

      float storm = smoothstep(
        0.51,0.68,region+(upperCloud-0.5)*0.12
      );

      vec3 copper = vec3(
        0.32,0.045,0.006
      );

      vec3 orange = vec3(
        0.91,0.23,0.018
      );

      vec3 amber = vec3(
        0.94,0.49,0.045
      );

      vec3 warm = mix(
        copper,orange,
        smoothstep(0.30,0.68,detail)
      );

      warm = mix(
        warm,amber,filament*0.48
      );

      gas = mix(gas,warm,storm*0.82);

      gas += vec3(0.12,0.18,0.035)
        *fineFilament*(1.0-storm*0.65);

      // Apparent cloud relief and fine turbulence.

      float relief =
        0.52+detail*0.62+micro*0.16+upperCloud*0.24;

      gas *= relief;

      // Cinematic directional illumination.

      vec3 normal = normalize(vNormal);

      vec3 viewDirection =
        normalize(cameraPosition-vWorld);

      vec3 sunDirection =
        normalize(vec3(-0.28,0.94,-0.24));

      float solar =
        dot(normal,sunDirection);

      float daylight = smoothstep(
        -0.08,0.19,solar
      );

      float illumination =
        pow(max(solar,0.0),0.68);

      float limb = pow(
        1.0-max(
          dot(normal,viewDirection),0.0
        ),
        4.0
      );

      // Deep night hemisphere.
      vec3 color =
        gas*(0.004+illumination*1.42);

      // Soft light at the day/night boundary.
      color += gas*daylight*0.035;

      // Green atmospheric scattering.
      color += vec3(0.32,0.76,0.085)
        *limb*daylight*0.42;

      color = mix(
        color,color*0.90,
        uLight
      );

      gl_FragColor = vec4(color,1.0);

      #include <colorspace_fragment>
    }
  `;

  const geometry =
    new THREE.SphereGeometry(
      radius,
      mobile ? 72 : 144,
      mobile ? 48 : 96
    );

  const material =
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader
    });

  const surface =
    new THREE.Mesh(geometry,material);

  surface.rotation.z = -0.19;
  surface.renderOrder = 0;
  material.depthTest = true;
  material.depthWrite = true;

  group.add(surface);

  // Thin atmospheric scattering shell.

  const atmosphereMaterial =
    new THREE.ShaderMaterial({

      uniforms,

      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,

      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorld;

        void main(){

          vNormal = normalize(
            mat3(modelMatrix)*normal
          );

          vWorld = (
            modelMatrix*
            vec4(position,1.0)
          ).xyz;

          gl_Position =
            projectionMatrix*
            modelViewMatrix*
            vec4(position,1.0);
        }
      `,


      fragmentShader: `
        uniform float uLight;

        varying vec3 vNormal;
        varying vec3 vWorld;

        void main(){

          vec3 n = normalize(vNormal);

          vec3 v = normalize(
            cameraPosition-vWorld
          );

          vec3 sun = normalize(
            vec3(-0.28,0.94,-0.24)
          );

          float edge = pow(
            1.0-abs(dot(n,v)),7.0
          );

          float day = smoothstep(
            -0.10,0.55,dot(n,sun)
          );

          vec3 color = mix(
            vec3(0.49,0.94,0.09),
            vec3(0.16,0.42,0.025),
            uLight
          );

          gl_FragColor = vec4(
            color,
            edge*(0.025+day*0.75)
          );

          #include <colorspace_fragment>
        }
      `
    });

  const atmosphere =
    new THREE.Mesh(
      new THREE.SphereGeometry(
        radius*1.009,128,96
      ),
      atmosphereMaterial
    );

  atmosphere.renderOrder = 1;
  group.add(atmosphere);

  // Interactive planetary marker.

  const marker =
    document.createElement("button");

  marker.type = "button";
  marker.textContent = "⊕ EXPLORE ADRIAN";

  marker.setAttribute(
    "aria-label","Explore planet Adrian"
  );

  marker.style.cssText = `
    position:fixed;
    z-index:12;
    display:none;
    transform:translate(-50%,-50%);
    background:#101b10d9;
    color:#dfff9b;
    border:1px solid #a9d45c;
    min-height:44px;
    padding:12px 18px;
    letter-spacing:2px;
    box-shadow:0 0 24px #8bcf3025;
  `;

  controls.appendChild(marker);

  const panel =
    document.createElement("aside");

  panel.style.cssText = `
    position:fixed;
    z-index:15;
    right:24px;
    top:90px;
    width:min(320px,calc(100vw - 48px));
    padding:24px;
    background:#08110ded;
    color:#e3f2cd;
    border:1px solid #719d4a;
    border-radius:8px;
    line-height:1.6;
    max-height:calc(100dvh - 110px);
    overflow:auto;
    display:none;
  `;

  panel.innerHTML = `
    <div style="letter-spacing:3px;color:#b8dc78">
      PLANETARY EXPLORATION
    </div>

    <h2 style="font-size:26px;margin:12px 0">
      ADRIAN
    </h2>

    <div>CLASS / ATMOSPHERIC WORLD</div>
    <div>STATUS / EXPLORATION</div>
    <div>OBSERVATION / TURBULENT GAS</div>

    <p>
      An atmospheric world with
      emerald cloud currents,
      amber storm formations and
      luminous planetary horizons.
    </p>

    <p style="opacity:.65">
      Fictional visualization inspired
      by Project Hail Mary.
    </p>

    <button type="button" class="uncharted-control" data-close-adrian>
      RETURN TO JOURNEY
    </button>
  `;

  controls.appendChild(panel);

  let exploring = false;

  const close = panel.querySelector("[data-close-adrian]");

  marker.onclick = () => {

    exploring = true;
    panel.style.display = "block";
    marker.style.display = "none";
    close.focus({ preventScroll: true });
  };

  close.onclick = () => {

    exploring = false;
    panel.style.display = "none";
    marker.style.display = "block";
    marker.focus({ preventScroll: true });
  };

  const projected = new THREE.Vector3();

  function update(time, light, progress, camera){

    uniforms.uTime.value = time;
    uniforms.uLight.value = light ? 1 : 0;

    surface.rotation.y = time*0.0025;

    atmosphereMaterial.blending = light
      ? THREE.NormalBlending
      : THREE.AdditiveBlending;

    // Continuous world-space visibility.
    // Clouds naturally obscure the planet.
    group.visible = progress < 1;

    if(!group.visible){

      marker.style.display = "none";
      panel.style.display = "none";
      exploring = false;

      return;
    }

    if(progress>0.90 || progress<0.40){
      exploring = false;
      panel.style.display = "none";
    }

    if(exploring){

      camera.lookAt(group.position);
      camera.updateMatrixWorld();
    }

    projected.copy(group.position);

    projected.project(camera);

    const visible =
      projected.z > -1 &&
      projected.z < 1 &&
      Math.abs(projected.x)<0.92 &&
      Math.abs(projected.y)<0.85;

    marker.style.display =
      visible &&
      progress > 0.57 &&
      progress < 0.89 &&
      !exploring
        ? "block"
        : "none";

    marker.style.left =
      Math.max(102, Math.min(innerWidth - 102, (projected.x + 1) * 0.5 * innerWidth)) + "px";

    marker.style.top =
      Math.max(76, Math.min(innerHeight - 140, (1 - projected.y) * 0.5 * innerHeight)) + "px";
  }

  return { update, dispose() { marker.remove(); panel.remove(); } };
}
