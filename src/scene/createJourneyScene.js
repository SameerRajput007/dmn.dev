import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import * as THREE from "three";
import { createSpaceDestinations } from './spaceDestinations.js';
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createParticleSpacecraft, spacecraftPose } from "./particleSpacecraft.js";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D sidePhoto;
  uniform sampler2D threeQuarterPhoto;
  uniform sampler2D frontPhoto;
  uniform float progress;
  uniform float aspect;
  uniform float time;
  uniform vec2 pointer;
  uniform vec3 imageAspects;

  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec2 imageUv(vec2 uv, float imageAspect, float center, float width) {
    float frameHeight = 1.0;
    float frameAspect = aspect * width / frameHeight;
    vec2 mapped = vec2((uv.x - center) / width, uv.y - 0.38);
    if (frameAspect > imageAspect) mapped.x *= frameAspect / imageAspect;
    else mapped.y *= imageAspect / frameAspect;
    return mapped + 0.5;
  }

  vec4 samplePortrait(sampler2D photo, vec2 uv, vec2 shift) {
    uv += shift;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float edge = smoothstep(0.0, 0.12, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
    return vec4(texture2D(photo, uv).rgb, inside * edge);
  }

  void main() {
    float p = progress;
    vec2 uv = vUv;
    float width = aspect < 0.85 ? 1.0 : 0.70;
    float center = aspect < 0.85 ? 0.5 : mix(0.52, 0.34, smoothstep(0.91, 0.985, p));
    vec2 sideUv = imageUv(uv, imageAspects.x, center, width);
    vec2 angleUv = imageUv(uv, imageAspects.y, center, width);
    vec2 frontUv = imageUv(uv, imageAspects.z, center, width);

    float grain = hash(floor(uv * vec2(330.0, 270.0)));
    float assemble = smoothstep(0.91, 0.985, p);
    float fragments = 1.0 - assemble;
    vec2 drift = pointer * 0.006 + vec2(
      sin(uv.y * 80.0 + grain * 6.28 + time * 0.05),
      cos(uv.x * 60.0 + grain * 6.28 - time * 0.04)
    ) * fragments * 0.12;

    vec4 portrait = samplePortrait(sidePhoto, sideUv, drift);
    portrait = mix(portrait, samplePortrait(threeQuarterPhoto, angleUv, drift), smoothstep(0.62, 0.70, p));
    portrait = mix(portrait, samplePortrait(frontPhoto, frontUv, drift), smoothstep(0.73, 0.81, p));

    float reveal = smoothstep(grain - 0.11, grain + 0.11, assemble);
    float leftFade = aspect < 0.85 ? 1.0 : smoothstep(0.04, 0.18, uv.x) * (1.0 - smoothstep(0.52, 0.74, uv.x));
    float vertical = smoothstep(0.04, 0.15, uv.y) * (1.0 - smoothstep(0.94, 1.0, uv.y));
    vec2 stippleUv = floor(uv * vec2(360.0, 360.0));
    float stipple = step(hash(stippleUv), mix(0.58, 0.94, 1.0 - dot(portrait.rgb, vec3(0.299, 0.587, 0.114))));
    float tone = dot(portrait.rgb, vec3(0.299, 0.587, 0.114));
    float ember = clamp(smoothstep(0.67, 0.97, uv.y) * 0.76 + smoothstep(0.63, 0.93, tone) * 0.24, 0.0, 1.0);
    vec3 ink = mix(vec3(0.15, 0.42, 0.78), vec3(1.0, 0.28, 0.11), ember);
    float alpha = portrait.a * reveal * stipple * leftFade * vertical * smoothstep(0.02, 0.3, tone);
    gl_FragColor = vec4(ink, alpha);
  }
`;

function createStars(count) {
  let seed = 71;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 3.0 + random() * 14;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = 2 - random() * 74;
    const ember = random() > 0.77;
    colors.set(ember ? [1, 0.18, 0.09] : [0.42, 0.58, 0.72], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return { points: new THREE.Points(geometry, material), geometry, material };
}

function makePointCloud(positions, colors, size = 0.035) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

function createParticlePlanet(count = 4200, blueColor = 0x78bfff, emberColor = 0xff6347) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(blueColor);
  const ember = new THREE.Color(emberColor);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    const wave = Math.sin(angle * 3.2 + y * 19) * Math.cos(angle * 1.8 - y * 8);
    const roughness = 2.35 + wave * 0.045;
    positions.set([Math.cos(angle) * radius * roughness, y * roughness, Math.sin(angle) * radius * roughness], i * 3);
    const color = (wave > 0.68 || (y > 0.42 && Math.sin(angle * 5) > 0.15) ? ember : blue).clone();
    color.multiplyScalar(0.55 + (i % 97) / 194);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.038);
}

function createTravelPlanet(scale, blueColor, emberColor, ringColor) {
  const group = new THREE.Group();
  const particleSurface = createParticlePlanet(3200, blueColor, emberColor);
  particleSurface.scale.setScalar(scale);
  group.add(particleSurface);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.34, 3),
    new THREE.MeshBasicMaterial({ color: blueColor, wireframe: true, transparent: true, opacity: 0.24 }),
  );
  core.scale.setScalar(scale);
  group.add(core);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.30, 40, 40),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.12, side: THREE.BackSide }),
  );
  atmosphere.scale.setScalar(scale);
  group.add(atmosphere);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.18 * scale, 0.018, 5, 160),
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.68 }),
  );
  ring.rotation.set(0.68, 0.18, -0.16);
  group.add(ring);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.48 * scale, 0.008, 4, 160),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.25 }),
  );
  outerRing.rotation.set(0.68, 0.18, -0.16);
  group.add(outerRing);
  return group;
}

function setSceneOpacity(root, amount) {
  root.traverse((item) => {
    if (!item.material) return;
    const materials = Array.isArray(item.material) ? item.material : [item.material];
    materials.forEach((material) => {
      if (material.userData.baseOpacity === undefined) material.userData.baseOpacity = material.opacity;
      material.opacity = material.userData.baseOpacity * amount;
    });
  });
}

function smoothWindow(progress, start, end, fade = 0.05) {
  const entering = THREE.MathUtils.smoothstep(progress, start, start + fade);
  const leaving = 1 - THREE.MathUtils.smoothstep(progress, end - fade, end);
  return entering * leaving;
}

const cameraStops = [
  { p: 0.00, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.09, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.17, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.25, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.34, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.43, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.52, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.61, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.70, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.78, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.88, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
  { p: 1.00, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
];

function catmullRom(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

function cameraAt(progress) {
  let index = 0;
  while (index < cameraStops.length - 1 && progress > cameraStops[index + 1].p) index += 1;
  if (index === cameraStops.length - 1) {
    const last = cameraStops[index];
    return { position: new THREE.Vector3(last.x, last.y, last.z), target: new THREE.Vector3(last.tx, last.ty, last.tz), roll: last.roll, fov: last.fov };
  }
  const a = cameraStops[index];
  const b = cameraStops[index + 1];
  const linear = THREE.MathUtils.clamp((progress - a.p) / Math.max(b.p - a.p, 0.0001), 0, 1);
  const t = THREE.MathUtils.smoothstep(linear, 0, 1);
  const before = cameraStops[Math.max(0, index - 1)];
  const after = cameraStops[Math.min(cameraStops.length - 1, index + 2)];
  const mix = (key) => Math.abs(b[key] - a[key]) < 0.0001 ? a[key] : catmullRom(before[key], a[key], b[key], after[key], t);
  return {
    position: new THREE.Vector3(mix("x"), mix("y"), mix("z")),
    target: new THREE.Vector3(mix("tx"), mix("ty"), mix("tz")),
    roll: THREE.MathUtils.clamp(mix("roll"), -0.035, 0.035),
    fov: THREE.MathUtils.clamp(mix("fov"), 42, 52),
  };
}


// NASA/Michael D. Carbajal EMU surface, sampled into particles only.
function createParticleAstronaut(compact) {
  const group=new THREE.Group();group.visible=false;
  const geometry=new THREE.BufferGeometry();
  const material=new THREE.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{alpha:{value:0},spread:{value:0},pixelRatio:{value:1}},vertexShader:`
    attribute float aSeed; uniform float spread,pixelRatio; varying vec3 tint; varying float detail;
    void main(){tint=color;detail=aSeed;vec3 q=position+normalize(position+vec3(.01))*spread*(.3+aSeed*2.5);vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(16./max(1.,-mv.z),1.05,2.65)*pixelRatio;}
  `,fragmentShader:`
    uniform float alpha;varying vec3 tint;varying float detail;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(tint,alpha*(.70+.30*detail)*(1.-smoothstep(.23,.5,d)));
    #include <colorspace_fragment>
    }`});
  const points=new THREE.Points(geometry,material);points.frustumCulled=false;group.add(points);
  let ready=false,disposed=false;
  const bake=(gltf)=>{
    if(disposed)return;
    const root=gltf.scene;root.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(root),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
    const scale=8/Math.max(size.y,size.x,size.z,.001);
    const surfaces=[];let area=0;
    root.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);const p=g.attributes.position,A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();let weight=0;for(let i=0;i+2<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);C.fromBufferAttribute(p,i+2);weight+=B.sub(A).cross(C.sub(A)).length()*.5;}if(weight>0){area+=weight;surfaces.push({g,weight});}else g.dispose();});
    let seed=193;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
    const xyz=[],rgb=[],details=[],v=new THREE.Vector3(),normal=new THREE.Vector3(),blue=new THREE.Color('#487cc1'),gold=new THREE.Color('#e6b432'),red=new THREE.Color('#e15c50');
    for(const {g,weight} of surfaces){const mesh=new THREE.Mesh(g);const sampler=new MeshSurfaceSampler(mesh).setRandomGenerator(rand).build();const n=Math.round((compact?65000:180000)*weight/area);for(let i=0;i<n;i++){sampler.sample(v,normal);v.sub(center).multiplyScalar(scale);xyz.push(v.x,v.y,v.z);const heat=THREE.MathUtils.smoothstep(-v.x-v.y*.65,-.8,3);const light=.65+.35*Math.abs(normal.dot(new THREE.Vector3(-.4,.7,.6).normalize()));const c=blue.clone().lerp(red,heat*.8).lerp(gold,heat**3).multiplyScalar(light*(.95+rand()*.25));rgb.push(c.r,c.g,c.b);details.push(rand());}g.dispose();mesh.material.dispose();}
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geometry.setAttribute('aSeed',new THREE.Float32BufferAttribute(details,1));ready=xyz.length>0;
    root.traverse(m=>{if(m.isMesh){m.geometry.dispose();for(const mat of (Array.isArray(m.material)?m.material:[m.material])){for(const value of Object.values(mat))if(value?.isTexture)value.dispose();mat.dispose();}}});
  };
  const decoder=new DRACOLoader().setDecoderPath('/draco/');
  const loader=new GLTFLoader().setDRACOLoader(decoder);
  loader.load('/models/astronaut-emu.glb',gltf=>{try{bake(gltf);}finally{decoder.dispose();}},undefined,e=>{decoder.dispose();console.error('Local astronaut model unavailable',e);});
  return {group,get ready(){return ready;},cancel(){disposed=true;},update(p,aspect,reduced,fov,pixelRatio){
    const t=THREE.MathUtils.clamp((p-.64)/.06,0,1),enter=THREE.MathUtils.smoothstep(t,0,.12),exit=THREE.MathUtils.smoothstep(t,.88,1);
    group.visible=ready&&p>.64&&p<.70;material.uniforms.alpha.value=enter*(1-exit);material.uniforms.spread.value=reduced?0:(1-enter)*.35+exit*2.2;material.uniforms.pixelRatio.value=pixelRatio;
    // Fixed physical size: perspective, not compensating scale, drives the flyby.
    const approach=THREE.MathUtils.smoothstep(t,0,.28);
    const flyby=THREE.MathUtils.smoothstep(t,.78,1);
    const orbitDepth=Math.max(16, 13 / (2*Math.tan(fov*Math.PI/360)*Math.min(1,aspect)*.78));
    const depth=reduced?orbitDepth:THREE.MathUtils.lerp(THREE.MathUtils.lerp(72,orbitDepth,approach),3.2,flyby);
    const turn=THREE.MathUtils.smoothstep(t,.28,.78);
    const half=depth*Math.tan(fov*Math.PI/360);
    const side=aspect<1?.04:.20;
    group.position.set(half*aspect*side+ (reduced?0:THREE.MathUtils.smoothstep(t,.65,1)*2.6),0,-depth);
    group.scale.setScalar(aspect<1?1.15:1.45);
    group.rotation.set(reduced?0:.12-.16*t,reduced?-.55:-.55+Math.PI*2*turn,reduced?-.18:-.25+.14*t);
  }};
}

// Shared particle relay: the same point IDs travel between sampled hull and suit.
function createParticleRelay(compact) {
  const count = compact ? 9000 : 24000;
  const geometry = new THREE.BufferGeometry();
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, depthTest:false, vertexColors:true,
    uniforms:{phase:{value:0},alpha:{value:0},pixelRatio:{value:1}},
    vertexShader:`
      attribute vec3 target; attribute vec3 targetColor; attribute float seed;
      uniform float phase, pixelRatio; varying vec3 tint; varying float opacity;
      void main(){
        float t=smoothstep(0.,1.,phase);
        float arc=sin(t*3.14159265);
        vec3 q=mix(position,target,t);
        float angle=seed*6.2831853+t*6.2831853;
        q.xy+=arc*vec2(cos(angle),sin(angle))*(.5+seed*3.5);
        q.z+=arc*sin(angle*2.)*3.;
        tint=mix(color,targetColor,t);
        opacity=.35+.65*seed;
        vec4 mv=modelViewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(24./max(1.,-mv.z),1.,2.4)*pixelRatio;
      }`,
    fragmentShader:`
      uniform float alpha; varying vec3 tint; varying float opacity;
      void main(){
        float d=length(gl_PointCoord-.5);
        if(d>.5)discard;
        gl_FragColor=vec4(tint,alpha*opacity*(1.-smoothstep(.15,.5,d)));
        #include <colorspace_fragment>
      }`
  });
  const points=new THREE.Points(geometry,material);
  points.frustumCulled=false; points.visible=false;
  let prepared=false;
  function prepare(source,destination){
    if(!source?.attributes.position || !destination?.attributes.position)return false;
    const from=source.attributes.position, to=destination.attributes.position;
    const a=source.attributes.color,b=destination.attributes.color;
    if(!a||!b||!from.count||!to.count)return false;
    const xyz=[],end=[],rgb=[],endRgb=[],seeds=[];
    const v=new THREE.Vector3();
    const normalize=(attr)=>{const box=new THREE.Box3().setFromBufferAttribute(attr);return {center:box.getCenter(new THREE.Vector3()),scale:5/Math.max(...box.getSize(new THREE.Vector3()).toArray(),.001)};};
    const A=normalize(from),B=normalize(to);
    for(let i=0;i<count;i++){
      const j=Math.floor(i*from.count/count),k=Math.floor(i*to.count/count);
      v.fromBufferAttribute(from,j).sub(A.center).multiplyScalar(A.scale);xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(to,k).sub(B.center).multiplyScalar(B.scale);end.push(v.x,v.y,v.z);
      rgb.push(a.getX(j),a.getY(j),a.getZ(j));endRgb.push(b.getX(k),b.getY(k),b.getZ(k));
      seeds.push(((i*16807)%65521)/65521);
    }
    for(const [name,data,size] of [['position',xyz,3],['target',end,3],['color',rgb,3],['targetColor',endRgb,3],['seed',seeds,1]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    return true;
  }
  return {points,update(p,aspect,reduced,pixelRatio,source,destination){
    points.visible=false;
    if(reduced||p<=.56||p>=.64)return;
    if(!prepared)prepared=prepare(source,destination);
    if(!prepared)return;
    const t=(p-.56)/.08;
    // Keep the intervening planet dominant: the relay is a peripheral dust stream.
    const envelope=THREE.MathUtils.smoothstep(t,0,.12)*(1-THREE.MathUtils.smoothstep(t,.86,1));
    const mid=Math.sin(Math.PI*t);
    points.position.set(aspect<1?0:5.5,aspect<1?-3.2:-2.2,-26);
    points.scale.setScalar((aspect<1?.48:.72)*(1-.35*mid));
    material.uniforms.phase.value=t;
    material.uniforms.alpha.value=envelope*(.65-.40*mid);
    material.uniforms.pixelRatio.value=pixelRatio;
    points.visible=true;
  }};
}

export function createJourneyScene(canvas, onAssetError = () => {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.6));
  renderer.setClearColor(0x030406, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090e, 0.012);
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 140);
  camera.position.set(0, 0, 10);



  scene.add(new THREE.HemisphereLight(0xbddcff, 0x15151c, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffe7d4, 2.1);
  keyLight.position.set(-3, 5, 6);
  scene.add(keyLight);

  const starfield = createStars(window.innerWidth < 720 ? 1500 : 3000);
  scene.add(starfield.points);

  // Camera-relative dotted depth gates: scroll moves the viewer through
  // concentric rings without changing the world camera or encounters.
  const loopGroup = new THREE.Group();
  const loopCount = 7;
  const loopSpacing = 5.5;
  const loopDots = 104;
  const loopPositions = new Float32Array(loopDots * 3);
  for (let i = 0; i < loopDots; i++) {
    const angle = i / loopDots * Math.PI * 2;
    loopPositions.set([Math.cos(angle) * 4.5, Math.sin(angle) * 4.5, 0], i * 3);
  }
  const loopGeometry = new THREE.BufferGeometry();
  loopGeometry.setAttribute("position", new THREE.BufferAttribute(loopPositions, 3));
  for (let i = 0; i < loopCount; i++) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        alpha: { value: 0 },
        pixelRatio: { value: renderer.getPixelRatio() },
        tint: { value: new THREE.Color(0xff5034) },
      },
      vertexShader: `
        uniform float pixelRatio;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(3.0 + 12.0 / max(1.0, -mv.z), 3.0, 5.5) * pixelRatio;
        }
      `,
      fragmentShader: `
        uniform float alpha;
        uniform vec3 tint;
        void main() {
          float dotMask = 1.0 - smoothstep(0.34, 0.5, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, alpha * dotMask);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    const ring = new THREE.Points(loopGeometry, material);
    ring.frustumCulled = false;
    loopGroup.add(ring);
  }
  camera.add(loopGroup);
  const debris = new THREE.Group();
  let rockSeed = 813;
  const rockRandom = () => { rockSeed = rockSeed * 16807 % 2147483647; return (rockSeed-1)/2147483646; };
  const cold = new THREE.Color('#487cc1'), hot = new THREE.Color('#e69a42');
  for (let i=0;i<18;i++) {
    const giant = i >= 12 && i < 15;
    const xyz=[], rgb=[];
    const shape = new THREE.IcosahedronGeometry(1,giant ? 2 : 1);
    const v=shape.attributes.position;
    const tint=new THREE.Color();
    const deform=(x,y,z)=> {
      const r=0.85+0.23*Math.sin(x*4+y*3+i)+0.14*Math.cos(z*6-y*4+i)+(giant?0.065*Math.sin(x*13+y*9-z*11+i):0);
      return [x*r,y*r*(0.62+i%3*0.12),z*r*0.83];
    };
    for(let k=0;k<v.count;k+=3){
      const a=deform(v.getX(k),v.getY(k),v.getZ(k));
      const b=deform(v.getX(k+1),v.getY(k+1),v.getZ(k+1));
      const c=deform(v.getX(k+2),v.getY(k+2),v.getZ(k+2));
      for(let n=0;n<(giant ? (window.innerWidth < 720 ? 26 : 58) : (window.innerWidth < 720 ? 28 : 48));n++){
        const u=Math.sqrt(rockRandom()), w=rockRandom();
        const x=a[0]*(1-u)+b[0]*u*(1-w)+c[0]*u*w;
        const y=a[1]*(1-u)+b[1]*u*(1-w)+c[1]*u*w;
        const z=a[2]*(1-u)+b[2]*u*(1-w)+c[2]*u*w;
        xyz.push(x,y,z);
        tint.copy(cold).lerp(hot,THREE.MathUtils.smoothstep(x+y*0.5,-0.1,0.65)).multiplyScalar(0.55+rockRandom()*0.45);
        rgb.push(tint.r,tint.g,tint.b);
      }
    }
    shape.dispose();
    const rock=makePointCloud(xyz,rgb,giant ? 0.012 : 0.018);
    rock.scale.setScalar(giant ? [3.1, 3.8, 2.8][i-12] : 0.48+(i%5)*0.23);
    rock.userData.giant = giant;
    debris.add(rock);
  }
  camera.add(debris);

  const worldSpecs = [
    { x: 2.7, y: 0.15, z: -12.5, size: 1.0, blue: 0x78bfff, ember: 0xff6347, ring: 0xff6748, start: 0.06, end: 0.34 },
    { x: -2.65, y: 0.35, z: -25.5, size: 0.82, blue: 0x8ad8ff, ember: 0xff8b53, ring: 0x88d7ff, start: 0.27, end: 0.52 },
    { x: 1.9, y: -0.25, z: -36.7, size: 1.1, blue: 0x728fff, ember: 0xff6848, ring: 0xff7152, start: 0.45, end: 0.70 },
    { x: -1.95, y: 0.45, z: -47.8, size: 0.76, blue: 0x75d4cc, ember: 0xffb35e, ring: 0x83d7cf, start: 0.62, end: 0.89 },
    { x: 2.35, y: 0.1, z: -57.8, size: 1.04, blue: 0x9ab7ff, ember: 0xff6848, ring: 0xff7352, start: 0.78, end: 1.04 },
  ];
  const worlds = worldSpecs.map((spec, index) => {
    const group = createTravelPlanet(spec.size, spec.blue, spec.ember, spec.ring);
    group.position.set(spec.x, spec.y, spec.z);
    group.rotation.set(0.12 * (index % 2), 0, 0.1 * index);
    scene.add(group);
    return { group, spec };
  });

  // Four short, scroll-scrubbed appearances keep the ship in the active camera view.
  const travelWindows = [
    { start: 0.25, end: 0.34 },
    { start: 0.43, end: 0.52 },
    { start: 0.61, end: 0.70 },
    { start: 0.78, end: 0.88 },
  ];

  const ship = createParticleSpacecraft(window.innerWidth < 720);
  camera.add(ship.group);
  const astronaut=createParticleAstronaut(window.innerWidth<720);
  camera.add(astronaut.group);
  const relay=createParticleRelay(window.innerWidth<720);
  camera.add(relay.points);
  const destinations = createSpaceDestinations(window.innerWidth < 720);
  camera.add(destinations.group);
  scene.add(camera);

  const avatarStage = new THREE.Group();
  avatarStage.position.set(0, -1.8, -55.4);
  avatarStage.visible = true;
  scene.add(avatarStage);

  const gltfLoader = new GLTFLoader();
  let mixer = null;
  let avatarAction = null;
  let previousAnimationTime = 0;
  gltfLoader.load(
    "/models/avatar_walking_final.glb",
    (gltf) => {
      const avatar = gltf.scene;
      avatar.traverse((item) => {
        if (item.isMesh) {
          item.castShadow = true;
          item.receiveShadow = true;
          if (item.material) {
            item.material.transparent = true;
            item.material.depthWrite = false;
          }
        }
      });
      const bounds = new THREE.Box3().setFromObject(avatar);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      avatar.scale.setScalar(3.8 / height);
      bounds.setFromObject(avatar);
      avatar.position.y -= bounds.min.y;
      avatarStage.add(avatar);
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(avatar);
        avatarAction = mixer.clipAction(gltf.animations[0]);
        avatarAction.play();
      }
    },
    undefined,
    () => {},
  );

  const uniforms = {
    sidePhoto: { value: null },
    threeQuarterPhoto: { value: null },
    frontPhoto: { value: null },
    progress: { value: 0 },
    aspect: { value: 1 },
    time: { value: 0 },
    pointer: { value: new THREE.Vector2() },
    imageAspects: { value: new THREE.Vector3(1, 1, 1) },
  };
  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), portraitMaterial);
  portraitPlane.frustumCulled = false;
  portraitPlane.renderOrder = 10;
  scene.add(portraitPlane);

  let disposed = false;
  const textureLoader = new THREE.TextureLoader();
  Promise.all([
    textureLoader.loadAsync("/images/portrait-side.png"),
    textureLoader.loadAsync("/images/portrait-three-quarter.png"),
    textureLoader.loadAsync("/images/portrait-front.png"),
  ]).then((loaded) => {
    if (disposed) {
      loaded.forEach((texture) => texture.dispose());
      return;
    }
    loaded.forEach((texture) => { texture.colorSpace = THREE.SRGBColorSpace; });
    uniforms.imageAspects.value.set(...loaded.map((texture) => texture.image.width / texture.image.height));
    uniforms.sidePhoto.value = loaded[0];
    uniforms.threeQuarterPhoto.value = loaded[1];
    uniforms.frontPhoto.value = loaded[2];
  }).catch(onAssetError);

  const resize = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    uniforms.aspect.value = width / Math.max(height, 1);
  };

  let lastFrame = [0, { x: 0, y: 0 }, 0, false];
  const draw = (progress, pointer = { x: 0, y: 0 }, time = 0, reducedMotion = false) => {
    lastFrame = [progress, { ...pointer }, time, reducedMotion];
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    uniforms.progress.value = p;
    uniforms.pointer.value.set(pointer.x, pointer.y);
    uniforms.time.value = time;

    const pose = cameraAt(p);
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * 0.18;
    camera.position.y += pointer.y * 0.12;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.rotation.z = -p * 0.28;
    // Opening arrival only: finish fading before the About beat (1/22).
    const openingEnd = 1 / 22;
    const openingAlpha = 1 - THREE.MathUtils.smoothstep(p, openingEnd * 0.65, openingEnd);
    loopGroup.visible = openingAlpha > 0;
    const darkTheme = document.documentElement.dataset.theme === 'dark';
    const loopTravel = reducedMotion ? 0 : Math.min(p / openingEnd, 1) * 16;
    const loopSpan = loopCount * loopSpacing;
    loopGroup.children.forEach((ring, i) => {
      const depth = 1 + ((i * loopSpacing + 9 - loopTravel) % loopSpan + loopSpan) % loopSpan;
      ring.position.z = -depth;
      const near = THREE.MathUtils.smoothstep(depth, 2.5, 6);
      const far = 1 - THREE.MathUtils.smoothstep(depth, 25, 36);
      ring.material.uniforms.tint.value.setHex(darkTheme ? 0xff795e : 0x9b382b);
      ring.material.uniforms.alpha.value = 0.92 * near * far * openingAlpha;
      ring.material.uniforms.pixelRatio.value = renderer.getPixelRatio();
    });
    worlds.forEach(({ group, spec }, index) => {
      group.rotation.y = p * (index % 2 === 0 ? 0.34 : -0.3) + time * 0.012;
      group.rotation.x = 0.08 * Math.sin(time * 0.12 + index);
      group.position.y = spec.y + Math.sin(p * Math.PI * 4 + index * 1.3) * 0.12;
      const windows = [[0.09,0.20],[0.42,0.49],[0.57,0.63],[0.77,0.83],[0.83,0.89]];
      const [start,end] = windows[index];
      const alpha = smoothWindow(p,start,end,0.018);
      group.visible = alpha > 0;
      setSceneOpacity(group, alpha);
    });

    // Preserve the original background camera push during travel transitions.
    const activeLeg = travelWindows.find(({ start, end }) => p >= start && p <= end);
    if (activeLeg) {
      const local = THREE.MathUtils.clamp((p - activeLeg.start) / (activeLeg.end - activeLeg.start), 0, 1);
      const approach = THREE.MathUtils.smoothstep(local, 0.02, 0.58);
      const recede = THREE.MathUtils.smoothstep(local, 0.58, 0.92);
      camera.updateMatrixWorld(true);
      const forward = camera.getWorldDirection(new THREE.Vector3()).normalize();
      camera.position.addScaledVector(forward, approach * (1 - recede * 0.45) * 0.72);
      camera.updateMatrixWorld(true);
    }

    const compact = camera.aspect < 1;
    const shipWindows = [[0.24,0.34,0.015,0.30],[0.50,0.56,0.335,0.605]];
    const leg = shipWindows.find(([a,b]) => p > a && p < b);
    const shipPose = spacecraftPose(leg ? THREE.MathUtils.lerp(leg[2],leg[3],(p-leg[0])/(leg[1]-leg[0])) : 1, compact, reducedMotion);
    if (!leg) shipPose.opacity = 0;
    else if (reducedMotion) shipPose.opacity = smoothWindow(p,leg[0],leg[1],0.01);
    // The ship owns its projection, dolly and depth focus. The world camera and
    // its background choreography remain untouched.
    ship.update(shipPose, camera.aspect, renderer.getPixelRatio());
    astronaut.update(p,camera.aspect,reducedMotion,camera.fov,renderer.getPixelRatio());
    destinations.update(p, camera.aspect, reducedMotion);
    relay.update(p,camera.aspect,reducedMotion,renderer.getPixelRatio(),ship.group.children[1]?.geometry,astronaut.group.children[0]?.geometry);
    const dust = smoothWindow(p,0.20,0.24,0.004);
    const belt = THREE.MathUtils.clamp((p-0.20)/0.04,0,1);
    debris.visible = dust > 0;
    debris.children.forEach((rock,i) => {
      const giant = rock.userData.giant;
      const angle = i * 2.39996;
      const wave = giant ? [0.24,0.51,0.79][i-12] : 0.08+(i%9)*0.105;
      const depth = 9 + (wave-belt)*42;
      const side = giant ? (i%2===0?-1:1) : Math.cos(angle);
      const x = giant ? side*(compact?3.1:5.0) : side*(2.5+i%5);
      const y = giant ? (i===13?1.6:-1.0) : Math.sin(angle)*(2+i%4);
      const proximity = 1-THREE.MathUtils.smoothstep(depth,7,30);
      const drift = giant && !reducedMotion ? proximity * (compact ? 0.22 : 0.55) : 0;
      rock.position.set(x + side*drift - (reducedMotion?0:pointer.x*proximity*0.45),y + (reducedMotion?0:pointer.y*proximity*0.28),-depth);
      rock.rotation.set(i+(reducedMotion?0:belt*(giant?2.4:1.8)), i*0.7+(reducedMotion?0:belt*(giant?3.6:2.5)), i+(reducedMotion?0:belt*0.9));
      rock.material.opacity = dust * 0.95 * THREE.MathUtils.smoothstep(depth,3.5,8) * (1-THREE.MathUtils.smoothstep(depth,30,40));
      rock.visible = rock.material.opacity > 0;
    });
    starfield.points.material.opacity = 0.9 * THREE.MathUtils.smoothstep(p,0.005,0.065);

    avatarStage.rotation.y = -0.12 + Math.sin(p * 4) * 0.1;
    setSceneOpacity(avatarStage, smoothWindow(p, 0.91, 1.05, 0.05));
    const delta = previousAnimationTime ? Math.min(0.05, Math.max(0, time - previousAnimationTime)) : 0;
    previousAnimationTime = time;
    if (mixer && avatarAction) mixer.update(delta);
    renderer.render(scene, camera);
  };

  ship.ready.then(() => { if (!disposed) draw(...lastFrame); });

  return {
    resize,
    draw,
    dispose() {
      disposed = true;
      ship.cancelLoading();
      astronaut.cancel();
      scene.traverse((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) {
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
