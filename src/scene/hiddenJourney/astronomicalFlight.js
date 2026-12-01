import * as THREE from "three";

export function createAstronomicalFlight(scene, renderer, mobile) {
const texture = new THREE.Texture();

const shared = {
  uTime: { value: 0 },
  uLight: { value: 0 },
  uTravel: { value: 0 }
};

const clouds = [];

let cloudSeed = 4821;

function cloudRandom(){
  cloudSeed = cloudSeed*16807%2147483647;
  return cloudSeed/2147483647;
}

const cloudGeometry =
  new THREE.PlaneGeometry(1,1,12,12);

cloudGeometry.computeBoundingSphere();
cloudGeometry.boundingSphere.radius *= 1.25;

const cloudCount = mobile ? 18 : 36;

function createSpatialCloud(i){

  const depth = 35+
    (i/(cloudCount-1))*165;

  const angle =
    i*2.399963+
    cloudRandom()*0.45;

  const radius =
    15+cloudRandom()*30;

  const x = Math.cos(angle)*radius;
  const y = Math.sin(angle)*radius*0.75;

  const width =
    32+cloudRandom()*44;

  const height =
    width*(0.65+cloudRandom()*0.45);

  const phase = cloudRandom()*6.283;

  const material = new THREE.ShaderMaterial({

    uniforms: {
      ...shared,

      uMap: { value: texture },
      uOpacity: {
        value: 0.17+cloudRandom()*0.12
      },
      uPhase: { value: phase },

      uOffset: {
        value: new THREE.Vector2(
          cloudRandom()*0.38,
          cloudRandom()*0.38
        )
      },

      uCrop: {
        value: 0.48+cloudRandom()*0.14
      }
    },

    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,

    vertexShader: `
      uniform float uTime;
      uniform float uPhase;

      varying vec2 vUv;
      varying float vDepth;

      void main(){

        vUv = uv;

        vec3 p = position;

        // Curved cloud surfaces rather
        // than completely flat planes.
        p.z += sin(
          uv.x*6.283+uPhase
        )*sin(uv.y*3.14159)*0.10;

        p.z += sin(
          uv.y*8.0+uTime*0.025
        )*0.025;

        vec4 mv =
          modelViewMatrix*vec4(p,1.0);

        vDepth = -mv.z;

        gl_Position =
          projectionMatrix*mv;
      }
    `,

    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uPhase;
      uniform float uTime;
      uniform float uLight;
      uniform vec2 uOffset;
      uniform float uCrop;

      varying vec2 vUv;
      varying float vDepth;

      
    // ADRIAN_EMERALD_REFINEMENT
    
    vec3 emeraldSpectrum(vec3 c,float lightMode){

      c = max(c,vec3(0.0));

      float lum = dot(
        c,vec3(0.2126,0.7152,0.0722)
      );

      float peak = max(
        c.r,max(c.g,c.b)
      );

      float warm = smoothstep(
        0.015,0.36,c.r-c.b
      );

      float cool = smoothstep(
        0.015,0.30,c.b-c.r
      );

      float green = smoothstep(
        0.02,0.30,
        c.g-min(c.r,c.b)
      );

      // Deep astronomical dust.

      vec3 forest = vec3(
        0.055,0.34,0.19
      );

      vec3 emerald = vec3(
        0.10,0.69,0.36
      );

      vec3 turquoise = vec3(
        0.13,0.62,0.78
      );

      vec3 olive = vec3(
        0.48,0.57,0.13
      );

      vec3 gold = vec3(
        0.86,0.65,0.20
      );

      // Preserve photographic structure
      // while separating spectral regions.

      vec3 tint = mix(
        forest,emerald,
        smoothstep(0.04,0.65,peak)
      );

      tint = mix(
        tint,turquoise,cool*0.92
      );

      tint = mix(
        tint,olive,warm*0.80
      );

      float illuminatedDust =
        warm*smoothstep(
          0.25,0.88,peak
        );

      tint = mix(
        tint,gold,
        illuminatedDust*0.58
      );

      tint = mix(
        tint,emerald,green*0.22
      );

      float density = pow(
        clamp(peak,0.0,1.0),
        1.12
      );

      vec3 graded = tint*density*1.35;

      // Preserve dark cavities and
      // sculpted cloud silhouettes.

      graded *= mix(
        0.65,1.15,
        smoothstep(0.025,0.65,lum)
      );

      // Luminous white stellar cores.

      float core = smoothstep(
        0.55,0.96,
        min(c.r,min(c.g,c.b))
      );

      graded = mix(
        graded,
        vec3(0.92,1.0,0.96)*peak,
        core
      );

      vec3 lightGrade = mix(
        vec3(0.88,0.94,0.91),
        graded,
        0.76
      );

      return mix(
        graded,lightGrade,lightMode
      );
    }


    void main(){

        vec2 p = vUv-0.5;

        vec2 distortion = vec2(
          sin(p.y*12.0+uPhase+
            uTime*0.035),
          cos(p.x*14.0+uPhase-
            uTime*0.028)
        )*0.0025;

        vec2 uv =
          uOffset+vUv*uCrop+distortion;

        vec3 c = texture2D(
          uMap,clamp(uv,0.001,0.999)
        ).rgb;

        float lum = dot(
          c,vec3(0.2126,0.7152,0.0722)
        );

        // Irregular, transparent edges.
        float edgeNoise =
          sin(p.x*21.0+uPhase)*
          cos(p.y*17.0-uPhase)*0.035;

        float edge = 1.0-smoothstep(
          0.20,0.49,
          length(p)+edgeNoise
        );

        float density = smoothstep(
          0.012,0.26,lum
        );

        // Clouds become transparent
        // immediately before crossing
        // the camera to avoid clipping.
        float nearFade = smoothstep(
          3.0,18.0,vDepth
        );

        float farFade =
          1.0-smoothstep(
            140.0,260.0,vDepth
          );

        float alpha =
          edge*density*uOpacity*
          nearFade*farFade;

        vec3 dark = mix(
          vec3(lum),c,1.22
        )*0.96;

        dark = max(dark,vec3(0.0));

        vec3 light =
          c*0.75+vec3(0.16);

        vec3 color =
          mix(dark,light,uLight);

        if(alpha<0.004)discard;

        gl_FragColor =
          vec4(color,alpha);
gl_FragColor.rgb = emeraldSpectrum(gl_FragColor.rgb,uLight);

        #include <colorspace_fragment>
      }
    `
  });

  const mesh = new THREE.Mesh(
    cloudGeometry,material
  );

  mesh.position.set(x,y,-depth);

  mesh.scale.set(
    width,height,width*0.65
  );

  mesh.rotation.set(
    (cloudRandom()-0.5)*0.75,
    (cloudRandom()-0.5)*0.85,
    angle
  );

  mesh.frustumCulled = true;

  scene.add(mesh);

  clouds.push({
    mesh,
    material,
    x,y,
    depth,
    phase,
    rotation: mesh.rotation.z
  });
}

for(let i=0;i<cloudCount;i++){
  createSpatialCloud(i);
}

// NEBULA_SPATIAL_FLIGHT

// Genuine 3D stellar particles.

let seed = 1729;

function random(){
  seed = seed*16807%2147483647;
  return seed/2147483647;
}

const count = mobile ? 3500 : 14000;

const positions = new Float32Array(count*3);
const colors = new Float32Array(count*3);
const sizes = new Float32Array(count);
const phases = new Float32Array(count);

const palette = [
  new THREE.Color("#f4f7ff"),
  new THREE.Color("#8acaff"),
  new THREE.Color("#f4a4db"),
  new THREE.Color("#ffd6a2")
];

for(let i=0;i<count;i++){

  positions[i*3] = (random()-0.5)*280;
  positions[i*3+1] = (random()-0.5)*180;
  positions[i*3+2] = -random()*720-3;

  const c = palette[
    Math.floor(random()*palette.length)
  ];

  colors[i*3] = c.r;
  colors[i*3+1] = c.g;
  colors[i*3+2] = c.b;

  sizes[i] = random()<0.012
    ? 3.0+random()*4.0
    : 0.45+random()*1.1;

  phases[i] = random()*Math.PI*2;
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions,3)
);

starGeometry.setAttribute(
  "color",
  new THREE.BufferAttribute(colors,3)
);

starGeometry.setAttribute(
  "aSize",
  new THREE.BufferAttribute(sizes,1)
);

starGeometry.setAttribute(
  "aPhase",
  new THREE.BufferAttribute(phases,1)
);

const starMaterial = new THREE.ShaderMaterial({
  uniforms: {
    ...shared,
    uPixelRatio: {
      value: renderer.getPixelRatio()
    }
  },

  transparent: true,
  depthWrite: false,
  vertexColors: true,
  blending: THREE.AdditiveBlending,

  vertexShader: `
    attribute float aSize;
    attribute float aPhase;

    uniform float uTime;
    uniform float uPixelRatio;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSize;

    void main(){

      vec4 mv = modelViewMatrix *
        vec4(position,1.0);

      float depth = -mv.z;

      vColor = color;
      vSize = aSize;

      vAlpha =
        smoothstep(1.0,8.0,depth)*
        (0.8+0.2*sin(uTime*0.8+aPhase));

      gl_Position = projectionMatrix*mv;

      gl_PointSize = clamp(
        aSize*27.0/max(depth,1.0),
        0.7,9.0
      )*uPixelRatio;
    }
  `,

  fragmentShader: `
    uniform float uLight;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSize;

    void main(){

      vec2 p = gl_PointCoord*2.0-1.0;
      float r = length(p);

      float core = exp(-r*r*38.0);
      float halo = exp(-r*r*9.0)*0.12;

      float flare =
        exp(-abs(p.x)*40.0)*
        exp(-abs(p.y)*3.5)+
        exp(-abs(p.y)*40.0)*
        exp(-abs(p.x)*3.5);

      float alpha =
        (core+halo+
          flare*step(3.0,vSize)*0.25)*
        vAlpha;

      vec3 color = mix(
        vColor,
        vec3(0.18,0.23,0.36),
        uLight
      );

      gl_FragColor = vec4(
        color,alpha
      );

      #include <colorspace_fragment>
    }
  `
});

const stars = new THREE.Points(
  starGeometry,starMaterial
);

stars.renderOrder = 10;
scene.add(stars);


// NEBULA_CRYSTALLINE_DEPTH

const dustCount = mobile ? 12000 : 58000;

const dustPositions =
  new Float32Array(dustCount*3);

const dustColors =
  new Float32Array(dustCount*3);

const dustSizes =
  new Float32Array(dustCount);

const dustSeeds =
  new Float32Array(dustCount);

const dustPalette = [
  new THREE.Color("#43c8a1"),
  new THREE.Color("#d4f8ed"),
  new THREE.Color("#76cce8"),
  new THREE.Color("#9fce63"),
  new THREE.Color("#e3c66c"),
  new THREE.Color("#e8f5d9")
];

function gaussianDust(){
  return Math.sqrt(
    -2*Math.log(Math.max(random(),0.00001))
  )*Math.cos(6.2831853*random());
}

for(let i=0;i<dustCount;i++){

  const depth = 25+random()*190;

  const angle =
    depth*0.043+
    Math.floor(random()*6)*1.0472;

  const radius = 8+random()*24;

  const spread = random()<0.78
    ? 3.5 : 13.0;

  const x =
    Math.cos(angle)*radius+
    gaussianDust()*spread;

  const y =
    Math.sin(angle)*radius*0.75+
    gaussianDust()*spread*0.7;

  dustPositions[i*3] = x;
  dustPositions[i*3+1] = y;
  dustPositions[i*3+2] = -depth;

  const paletteIndex =
    Math.floor(
      (depth*0.035+
       Math.abs(x)*0.045+
       random()*2.0)%6
    );

  const c = dustPalette[paletteIndex];

  dustColors[i*3] = c.r;
  dustColors[i*3+1] = c.g;
  dustColors[i*3+2] = c.b;

  const sizeClass = random();

  dustSizes[i] = sizeClass<0.008
    ? 0.55+random()*0.85
    : sizeClass<0.045
      ? 0.20+random()*0.42
      : sizeClass<0.18
        ? 0.065+random()*0.13
        : 0.015+random()*0.065;

  dustSeeds[i] = random();
}

const dustGeometry =
  new THREE.BufferGeometry();

dustGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(dustPositions,3)
);

dustGeometry.setAttribute(
  "color",
  new THREE.BufferAttribute(dustColors,3)
);

dustGeometry.setAttribute(
  "aSize",
  new THREE.BufferAttribute(dustSizes,1)
);

dustGeometry.setAttribute(
  "aSeed",
  new THREE.BufferAttribute(dustSeeds,1)
);

const dustMaterial =
  new THREE.ShaderMaterial({

  uniforms:{
    ...shared,
    uScale:{value:500}
  },

  transparent:true,
  depthWrite:false,
  depthTest:true,
  vertexColors:true,
  blending:THREE.AdditiveBlending,

  vertexShader:`
    attribute float aSize;
    attribute float aSeed;

    uniform float uTime;
    uniform float uScale;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSeed;
    varying float vSparkle;
    varying float vDepth;
    varying float vPhysicalSize;

    void main(){

      vec3 p = position;

      // Subtle independent dust motion.
      p.x += sin(
        uTime*0.12+aSeed*32.0
      )*0.18;

      p.y += cos(
        uTime*0.09+aSeed*25.0
      )*0.14;

      vec4 mv =
        modelViewMatrix*vec4(p,1.0);

      float depth = -mv.z;

      vColor = color;
      vSeed = aSeed;
      vDepth = depth;
      vPhysicalSize = aSize;

      float pulse = 0.5+0.5*sin(
        uTime*(0.65+aSeed*2.8)+
        aSeed*137.0
      );

      vSparkle = pow(pulse,7.0);

      float nearFade =
        smoothstep(0.45,2.5,depth);

      float farFade =
        1.0-smoothstep(
          95.0,200.0,depth
        );

      vAlpha =
        nearFade*farFade*
        (0.48+aSeed*0.52);

      gl_Position =
        projectionMatrix*mv;

      gl_PointSize = clamp(
        aSize*uScale/max(depth,0.5),
        1.0,72.0
      );
    }
  `,

  fragmentShader:`
    uniform float uLight;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSeed;
    varying float vSparkle;
    varying float vDepth;
    varying float vPhysicalSize;

    void main(){

      vec2 p =
        gl_PointCoord*2.0-1.0;

      float angle = vSeed*6.283;

      p = mat2(
        cos(angle),-sin(angle),
        sin(angle),cos(angle)
      )*p;



      float theta = atan(p.y,p.x);

      float irregularity =
        sin(theta*3.0+vSeed*27.0)*0.075+
        cos(theta*5.0+vSeed*18.0)*0.045;

      float r = length(
        p*vec2(1.0,1.30)
      )+irregularity;

      float grainShape =
        smoothstep(
          0.10,0.45,vPhysicalSize
        );

      r += grainShape*(
        sin(theta*7.0+vSeed*21.0)*0.045+
        cos(theta*4.0-vSeed*13.0)*0.055
      );

      float body =
        1.0-smoothstep(
          0.32,
          mix(0.54,0.68,grainShape),
          r
        );

      // Brilliant, sharply defined core.
      float core =
        exp(-dot(p,p)*48.0);

      float hotCore =
        exp(-dot(p,p)*95.0);

      float rim =
        exp(-pow((r-0.37)*19.0,2.0));

      float halo =
        exp(-dot(p,p)*9.0)*0.10;

      // Only selected particles produce
      // pronounced diamond-like flares.
      float largeGrain =
        smoothstep(
          0.12,0.42,vPhysicalSize
        );

      float special =
        smoothstep(0.88,0.99,vSeed)*
        (1.0-largeGrain*0.85);

      float flareX =
        exp(-abs(p.y)*65.0)*
        exp(-abs(p.x)*5.5);

      float flareY =
        exp(-abs(p.x)*65.0)*
        exp(-abs(p.y)*5.5);

      float flare =
        (flareX+flareY)*
        special*
        (0.15+vSparkle*0.85);

      float illumination = clamp(
        0.65-p.x*0.40+p.y*0.25,
        0.25,1.0
      );

      float proximity =
        1.0-smoothstep(
          5.0,55.0,vDepth
        );

      float brilliance =
        0.85+
        vSparkle*0.75+
        proximity*0.25;

      vec3 dark =
        vColor*
        (0.95+illumination*0.85);

      dark +=
        vColor*rim*0.65;

      dark +=
        mix(
          vColor,
          vec3(0.95,0.98,1.0),
          0.72
        )*core*1.25;

      dark +=
        vec3(1.0,0.98,0.92)*
        hotCore*0.85;

      dark +=
        mix(
          vColor,vec3(1.0),0.65
        )*flare*1.2;

      // Angular mineral-like facets.
      float facets =
        sin(p.x*19.0+p.y*13.0+
          vSeed*43.0)*
        cos(p.y*17.0-p.x*9.0+
          vSeed*31.0);

      float surfaceDetail =
        0.5+0.5*facets;

      float innerStructure =
        sin(p.x*31.0+vSeed*19.0)*
        cos(p.y*27.0-vSeed*11.0);

      float grainLighting =
        clamp(
          0.68-p.x*0.55+p.y*0.35,
          0.18,1.0
        );

      vec3 grainColor =
        vColor*
        (0.48+grainLighting*1.05);

      grainColor *=
        0.70+surfaceDetail*0.60;

      grainColor +=
        vColor*
        max(innerStructure,0.0)*
        0.22;

      // Bright illuminated edges.
      grainColor +=
        mix(
          vColor,
          vec3(1.0,0.94,0.88),
          0.35
        )*rim*grainLighting*0.85;

      // Small specular highlights.
      vec2 reflectionPoint =
        p-vec2(-0.18,0.15);

      float reflection =
        exp(
          -dot(
            reflectionPoint,
            reflectionPoint
          )*85.0
        );

      grainColor +=
        vec3(1.0,0.97,0.92)*
        reflection*
        (0.55+vSparkle*0.85);

      dark = mix(
        dark*brilliance,
        grainColor,
        largeGrain*0.88
      );

      // Maintain visible contrast
      // against the light-mode background.
      vec3 light =
        vColor*(0.28+illumination*0.28);

      light +=
        vColor*rim*0.25;

      light +=
        vec3(0.85,0.90,0.98)*
        hotCore*0.45;

      float alpha =
        (
          body*0.82+
          core*0.65+
          halo+
          flare*0.65
        )*vAlpha * 0.19;

      alpha *=
        0.82+vSparkle*0.38;

      alpha = mix(
        alpha,
        body*vAlpha*0.19*
        (0.78+surfaceDetail*0.22),
        largeGrain*0.85
      );

      if(alpha<0.005)discard;

      light = mix(
        light,
        grainColor*0.48,
        largeGrain*0.85
      );

      gl_FragColor = vec4(
        mix(dark,light,uLight),
        clamp(alpha,0.0,1.0)
      );

      #include <colorspace_fragment>
    }
  `
});

const spatialDust = new THREE.Points(
  dustGeometry,dustMaterial
);

spatialDust.frustumCulled = false;
spatialDust.renderOrder = 5;

scene.add(spatialDust);

const originalPosition = new THREE.Vector3();
const originalRotation = new THREE.Quaternion();
const position = new THREE.Vector3();
const ahead = new THREE.Vector3();
const pointerState = new THREE.Vector2();

    function ease5(x) {
      x = THREE.MathUtils.clamp(x, 0, 1);
      return x*x*x*(x*(x*6-15)+10);
    }

    function spatialPath(u, result) {

      const q = THREE.MathUtils.clamp(u, 0, 1);

      const entry = ease5(q / 0.30);
      const exit = 1 - ease5((q - 0.78) / 0.22);
      const envelope = entry * exit;

      return result.set(
        envelope * Math.sin(q*Math.PI*2) * 12,
        envelope * Math.sin(q*Math.PI*1.5) * 6,
        -377 - q*320
      );
    }

function update(travel, pointer, elapsed, camera) {
  shared.uTime.value = elapsed;
  const smoothPointer = pointerState.set(pointer.x * 0.5, pointer.y * 0.5);
  // Preserve the original planetary flyby
  // during the first 64% of the journey.

  const fullJourney = THREE.MathUtils.clamp(
    travel,0,1
  );

  const originalJourney = THREE.MathUtils.clamp(
    fullJourney/0.64,0,1
  );

  const beyondAdrian = THREE.MathUtils.clamp(
    (fullJourney-0.64)/0.36,0,1
  );

  const nebulaTravel = THREE.MathUtils.clamp(
    originalJourney/0.51,0,1
  );

  shared.uTravel.value =
    originalJourney*1.0+
    beyondAdrian*0.85;


  const planetTravel = THREE.MathUtils.clamp(
    (originalJourney-0.51)/0.49,0,1
  );

  const distance =
    originalJourney*377+
    beyondAdrian*320;

  const pathX =
    Math.sin(nebulaTravel*Math.PI*2)*4.5+
    Math.sin(planetTravel*Math.PI)*2.5;

  const pathY =
    Math.sin(nebulaTravel*Math.PI*3)*2.5;

  camera.position.set(
    pathX+smoothPointer.x*1.5,
    pathY+smoothPointer.y,
    -distance
  );

  camera.lookAt(
    Math.sin(
      (nebulaTravel+0.08)*Math.PI*2
    )*4.5,

    Math.sin(
      (nebulaTravel+0.08)*Math.PI*3
    )*2.5,

    -distance-65
  );


  // Look toward Adrian from the beginning,
  // then gradually follow its orbital edge.

  const reveal =
    THREE.MathUtils.smoothstep(
      originalJourney,0.18,0.70
    );

  const departure =
    THREE.MathUtils.smoothstep(
      originalJourney,0.85,1.0
    );

  const attention =
    (0.22+reveal*0.78)*
    (1.0-departure);

  const lookAhead = 85;

  camera.lookAt(
    camera.position.x+
      (53-camera.position.x)*
      attention*0.85,

    camera.position.y+
      (-9-camera.position.y)*
      attention*0.65,

    camera.position.z-lookAhead
  );



  // POST_ITRIAN_SPATIAL_PATH
  // Continuous, eased cinematic traversal.

  if (beyondAdrian > 0) {

    const t = beyondAdrian;

    originalPosition.copy(camera.position);
    originalRotation.copy(camera.quaternion);

    spatialPath(t, position);
    spatialPath(t + 0.16, ahead);

    ahead.z = position.z - 51.2;

    position.x += smoothPointer.x * 1.5;
    position.y += smoothPointer.y;

    const blend = ease5(t / 0.30);

    camera.position.copy(originalPosition);
    camera.position.lerp(position, blend);

    camera.lookAt(ahead);

    camera.quaternion.slerp(originalRotation, 1 - blend * 0.75);

  }

  // Each cloud remains in world space.
  // Camera movement produces real parallax.

  for(const cloud of clouds){

    const relativeDepth =
      cloud.depth-distance;

    cloud.mesh.visible =
      relativeDepth>0.8 &&
      relativeDepth<260;

    if(!cloud.mesh.visible)continue;

    cloud.mesh.position.x =
      cloud.x+
      Math.sin(
        elapsed*0.035+cloud.phase
      )*0.7;

    cloud.mesh.position.y =
      cloud.y+
      Math.cos(
        elapsed*0.028+cloud.phase
      )*0.5;

    cloud.mesh.rotation.z =
      cloud.rotation+
      Math.sin(
        elapsed*0.02+cloud.phase
      )*0.015;
  }


  spatialDust.visible = originalJourney < 0.74;
  return { originalJourney, fullJourney };
}

return {
  texture,
  update,
  resize(camera) {
    starMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    dustMaterial.uniforms.uScale.value = renderer.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  },
};
}
