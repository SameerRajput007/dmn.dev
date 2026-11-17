import { installCinematicIntelligence } from "./instruments/CinematicIntelligence.js";
import "./instruments/cinematic-intelligence.css";

import { installSpacecraftDiagnostics } from "./instruments/SpacecraftDiagnostics.js";
import "./instruments/spacecraft-diagnostics.css";


// DMN_LAZY_OBSERVATION_V1
let dmnObservationRuntime;

function dmnLoadObservation(){
  if(!dmnObservationRuntime){
    dmnObservationRuntime=Promise.all([
      import("react"),
      import("react-dom/client"),
      import("./PlanetObservation.jsx")
    ]).then(([react,dom,observation])=>({
      React:react.default,
      createRoot:dom.createRoot,
      PlanetObservation:observation.default
    })).catch(error=>{
      dmnObservationRuntime=null;
      throw error;
    });
  }

  return dmnObservationRuntime;
}

import {
  createInkfall,
  createPandora,
  createBloodmoon,
  createArcadia,
  createEquinox
} from "../src/scene/createJourneyScene.js";

import * as THREE from "three";
import {
  CSS3DRenderer,
  CSS3DObject
} from "three/addons/renderers/CSS3DRenderer.js";

const room=document.querySelector("#room");
const scene=new THREE.Scene();
const holograms=new THREE.Scene();

const camera=new THREE.PerspectiveCamera(
  48,innerWidth/innerHeight,1,10000
);
camera.position.set(0,160,1250);

const renderer=new THREE.WebGLRenderer({
  antialias:true,alpha:true
});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
room.appendChild(renderer.domElement);

const css=new CSS3DRenderer();
css.setSize(innerWidth,innerHeight);
css.domElement.style.position="absolute";
css.domElement.style.inset="0";
room.appendChild(css.domElement);

const reduced=matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const core=new THREE.Group();
scene.add(core);

// Living particle intelligence.

const positions=new Float32Array(6000*3);

for(let i=0;i<6000;i++){
  const y=1-2*(i+.5)/6000;
  const a=i*2.399963;
  const r=Math.sqrt(1-y*y);
  const radius=105+20*Math.sin(i*7.13);

  positions.set([
    Math.cos(a)*r*radius,
    y*radius,
    Math.sin(a)*r*radius
  ],i*3);
}

const geometry=new THREE.BufferGeometry();
geometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions,3)
);

core.add(new THREE.Points(
  geometry,
  new THREE.PointsMaterial({
    color:0x65dfff,
    size:2,
    transparent:true,
    opacity:.8,
    blending:THREE.AdditiveBlending
  })
));

for(let i=0;i<5;i++){
  const ring=new THREE.Mesh(
    new THREE.TorusGeometry(
      145+i*13,1,6,128
    ),
    new THREE.MeshBasicMaterial({
      color:i%3===0?0xff4969:0x65dfff,
      transparent:true,
      opacity:.65
    })
  );
  ring.rotation.set(i*.7,i*.5,i*.3);
  core.add(ring);
}

// Virtual room floor.

const grid=new THREE.GridHelper(
  2400,40,0x287d9c,0x103346
);
grid.position.y=-330;
scene.add(grid);

// Floating holographic interfaces.

const definitions=[
  ["Transmission","AI communication",-440,100,100],
  ["Voice activity","Audio analysis",-400,-170,-100],
  ["AI latency","Request timing",0,320,-170],
  ["GitHub telemetry","Repository intelligence",440,100,100],
  ["AI signal","Connection status",400,-170,-100],
  ["Orbital navigation","World selection",0,-310,100]
];

let selected=null;
const panels=[];

definitions.forEach(([title,subtitle,x,y,z],i)=>{
  const element=document.createElement("section");
  element.className="screen";

  element.innerHTML=`
    <header>
      <span>DMN / 0${i+1}</span>
      <button type="button">FOCUS</button>
    </header>
    <h2>${title}</h2>
    <div class="readings">
      <div class="dial">0${i+1}</div>
      <div>
        <p>${subtitle}</p>
        <p>SPATIAL PROTOTYPE</p>
      </div>
    </div>
  `;

  const object=new CSS3DObject(element);
  object.position.set(x,y,z);
  object.rotation.y=-x*.00065;
  holograms.add(object);

  const home=object.position.clone();

  const panel={
    object,element,home,
    rotation:object.rotation.y,
    target:home.clone()
  };

  panels.push(panel);

  element.addEventListener("click",event=>{
    if (event.target.closest(
      'input, textarea, a, button:not(.focus-trigger)'
    )) return;
    if(!activeScreens.has(panel)||event.target.closest('.focus-trigger'))focus(panel);
  });
});


const activeScreens = new Set();

function focus(panel){
  if(exploring)leaveExploration();

  if(!panel){
    activeScreens.clear();
  }else if(activeScreens.has(panel)){
    activeScreens.delete(panel);
  }else{
    if(activeScreens.size >= 3){
      const oldest = activeScreens.values().next().value;
      activeScreens.delete(oldest);
    }
    activeScreens.add(panel);
  }

  selected = activeScreens.values().next().value || null;

  arrangeScreens();
}


// DMN_VERTICAL_WORKSPACE

function arrangeScreens(){
  const active = [...activeScreens];
  const count = active.length;

  const distance = Math.max(
    1350,1350/(camera.aspect/1.5)
  )*cameraZoom;

  const depth = 400;

  const height = 2*Math.tan(
    THREE.MathUtils.degToRad(camera.fov/2)
  )*(distance-depth);

  const width = height*camera.aspect;

  const available = height*.76;
  const gap = available*.035;

  const slot = (
    available-gap*(count-1)
  )/Math.max(1,count);

  const remaining = panels.filter(
    p=>!activeScreens.has(p)
  );

  panels.forEach(p=>{
    const index = active.indexOf(p);
    const isActive = index!==-1;

    p.element.classList.toggle(
      "active",isActive
    );

    const button =
      p.element.querySelector(".focus-trigger");

    if(button){
      button.textContent =
        isActive?"RELEASE":"FOCUS";

      button.setAttribute(
        "aria-pressed",String(isActive)
      );
    }

    if(!count){
      p.target.copy(p.home);
      p.workspaceScale=p.homeScale||1;
      return;
    }

    const w=Math.max(1,p.element.offsetWidth);
    const h=Math.max(1,p.element.offsetHeight);

    if(isActive){
      p.target.set(
        0,
        -35+((count-1)/2-index)*(slot+gap),
        depth
      );

      p.workspaceScale=Math.min(
        1.6,slot/h,width*.40/w
      );

    }else{
      const n=remaining.indexOf(p);
      const side=n%2===0?-1:1;
      const row=Math.floor(n/2);

      const total=side===-1
        ?Math.ceil(remaining.length/2)
        :Math.floor(remaining.length/2);

      const spacing=available/Math.max(1,total);

      p.target.set(
        side*width*.35,
        -35+((total-1)/2-row)*spacing,
        depth-70
      );

      p.workspaceScale=Math.min(
        1,width*.25/w,spacing*.82/h
      );
    }
  });
}

document.querySelector("#restore")
  .addEventListener("click",()=>focus(null));

window.addEventListener("keydown",e=>{
  if(e.key==="Escape")focus(null);
});

// Illuminated spatial data pathways.

const connections=panels.map(()=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",
    new THREE.BufferAttribute(
      new Float32Array(12),3
    )
  );

  const line=new THREE.Line(
    g,
    new THREE.LineBasicMaterial({
      color:0x65dfff,
      transparent:true,
      opacity:.35
    })
  );

  line.frustumCulled=false;
  scene.add(line);
  return line;
});

let mx=0,my=0;

window.addEventListener("pointermove",e=>{
  mx=e.clientX/innerWidth*2-1;
  my=e.clientY/Math.max(1,room.clientHeight)*2-1;
});

function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  css.setSize(innerWidth,innerHeight);
  arrangeScreens();
}

window.addEventListener("resize",resize);

// DMN_CPU_OPTIMIZATION_V2

const dmnCoreScale = new THREE.Vector3(1.15,1.15,1.15);
const dmnPacketOrigin = new THREE.Vector3();
const dmnPacketBend = new THREE.Vector3();
const dmnPacketEnd = new THREE.Vector3();
const dmnOpticalDirection = new THREE.Vector3();
const dmnOpticalNormal = new THREE.Vector3();

function dmnSetText(element, value) {
  const text = String(value);
  if (element.textContent !== text) {
    element.textContent = text;
  }
}

const clock=new THREE.Clock();

function animate(){
  requestAnimationFrame(animate);

  if(document.hidden)return;

  const dt=Math.min(clock.getDelta(),.05);
  const blend=reduced?1:1-Math.exp(-dt*5);

  if(!reduced){
    core.rotation.y+=dt*.18;
    core.rotation.z+=dt*.05;
  }

  core.scale.lerp(dmnCoreScale,blend);

  panels.forEach((p,i)=>{
    p.object.position.lerp(livingPanelPosition(p),blend);

    const angle=activeScreens.has(p)
      ? 0 : p.rotation;

    p.object.rotation.y+=
      (angle-p.object.rotation.y)*blend;

    const size = p.workspaceScale ?? (p.homeScale || 1);

    p.object.scale.lerp(
      livingPanelScale(p,size),
      blend
    );

    const v=p.object.position;
    const a=connections[i]
      .geometry.attributes.position;

    a.array.set([
      0,0,0,
      v.x*.45,0,v.z*.45,
      v.x*.45,v.y,v.z,
      v.x,v.y,v.z
    ]);
    a.needsUpdate=true;
  });


  if(exploring){
    updatePlayer(dt);
  }else{
  const distance=Math.max(
    1350,1350/(camera.aspect/1.5)
  )*cameraZoom;

  camera.position.x+=
    ((selected?0:cameraOrbit*420)
      +(reduced||selected?0:mx*55)
      -camera.position.x)*blend;

  camera.position.y+=
    ((selected?-35:230+cameraElevation)
      +(reduced||selected?0:-my*35)
      -camera.position.y)*blend;

  camera.position.z+=
    (distance-camera.position.z)*blend;

  camera.lookAt(0,-35,0);


  }

  updateLivingWorkspace(dt);
  updateImmersiveRoom(dt);
  updateCinematicRoom(dt);
  renderer.render(scene,camera);
  css.render(holograms,camera);
}


// DMN_ARCHITECTURAL_ROOM

scene.background = new THREE.Color(0x03080e);
scene.fog = new THREE.FogExp2(0x03080e, .00024);

grid.visible = false;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

scene.add(new THREE.AmbientLight(0x83b6d5, 1.4));

const keyLight = new THREE.PointLight(
  0x65dfff, 1800000, 3000
);
keyLight.position.set(0, 450, 450);
scene.add(keyLight);

const redLight = new THREE.PointLight(
  0xff315c, 650000, 1600
);
redLight.position.set(-650, 100, 250);
scene.add(redLight);

const roomMaterial = new THREE.MeshStandardMaterial({
  color: 0x101820,
  metalness: .72,
  roughness: .32
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x03080d,
  metalness: .85,
  roughness: .23
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x72ddff,
  metalness: .15,
  roughness: .08,
  transparent: true,
  opacity: .14,
  depthWrite: false
});

const luminousMaterial = new THREE.MeshBasicMaterial({
  color: 0x6eeaff,
  transparent: true,
  opacity: .9
});

// DMN_SHARED_GEOMETRY_V3

const dmnBoxGeometries = new Map();

function dmnBoxGeometry(w,h,d){
  const key = `${w}:${h}:${d}`;

  let geometry = dmnBoxGeometries.get(key);

  if (!geometry) {
    geometry = new THREE.BoxGeometry(w,h,d);
    dmnBoxGeometries.set(key,geometry);
  }

  return geometry;
}

function box(w,h,d,x,y,z,material,parent=scene){
  const mesh = new THREE.Mesh(
    dmnBoxGeometry(w,h,d),
    material
  );
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function edge(mesh,color=0x65dfff,opacity=.4){
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry),
    new THREE.LineBasicMaterial({
      color,transparent:true,opacity
    })
  );
  mesh.add(lines);
  return lines;
}

// Physical architecture.

box(2600,35,2200,0,-390,0,darkMaterial);
box(2600,35,2200,0,720,0,darkMaterial);

// Rear wall replaced by solar observation window.

for(const side of [-1,1]){
  for(let z=-700;z<=600;z+=260){
    for(let y=-240;y<=590;y+=165){
      box(
        24,158,253,
        side*1180,y,z,
        roomMaterial
      );
    }
  }
}

// Architectural light channels.

for(const y of [-280,40,390]){
  box(
    2300,3,5,
    0,y,-830,luminousMaterial
  );

  for(const side of [-1,1]){
    box(
      5,3,1400,
      side*1160,y,-130,
      luminousMaterial
    );
  }
}

for(let x=-900;x<=900;x+=450){
  box(
    4,3,1700,
    x,-370,0,luminousMaterial
  );
}

for(let x=-750;x<=750;x+=500){
  box(
    180,4,850,
    x,697,-200,
    luminousMaterial
  );
}

// Projection platforms.

function platform(x,z,w,d){
  const group = new THREE.Group();
  group.position.set(x,-370,z);
  scene.add(group);

  box(w,85,d,0,42,0,darkMaterial,group);

  const top = box(
    w*.92,16,d*.92,
    0,92,0,
    glassMaterial,group
  );
  edge(top,0x80eaff,.95);

  const layer = box(
    w*.83,5,d*.83,
    0,108,0,
    glassMaterial,group
  );
  edge(layer,0x65dfff,.75);

  for(let i=0;i<6;i++){
    box(
      w*.68,2,2,
      0,113,
      -d*.3+i*d*.12,
      luminousMaterial,group
    );
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(
      w*.22,w*.225,80
    ),
    new THREE.MeshBasicMaterial({
      color:0x65dfff,
      side:THREE.DoubleSide,
      transparent:true,
      opacity:.75
    })
  );

  ring.rotation.x=-Math.PI/2;
  ring.position.y=116;
  group.add(ring);

  return group;
}

platform(-520,180,360,260);
platform(520,180,360,260);
platform(0,-180,340,260);
platform(0,580,420,230);

// More varied spatial composition.

const arrangement = [
  [-520,155,80,1.18,-.22],
  [-380,-100,160,.78,-.28],
  [-130,380,-180,.72,.12],
  [510,210,-30,1.12,.25],
  [420,-90,120,.84,.28],
  [30,-265,300,1.15,-.08]
];

const panelSizes = [
  [390,270],
  [260,180],
  [300,155],
  [365,250],
  [270,185],
  [430,145]
];

panels.forEach((p,i)=>{
  const [x,y,z,scale,angle]=arrangement[i];
  const [w,h]=panelSizes[i];

  p.home.set(x,y,z);
  p.target.copy(p.home);
  p.object.position.copy(p.home);
  p.rotation=angle;
  p.object.rotation.y=angle;
  p.homeScale=scale;
  p.object.scale.setScalar(scale);

  p.element.style.width=w+"px";
  p.element.style.height=h+"px";
  p.element.dataset.kind=String(i);

  const title=p.element.querySelector("h2");

  const details=document.createElement("div");
  details.className="holo-detail";

  if(i===0){
    details.innerHTML=`
      <div class="holo-caption">INTELLIGENCE CHANNEL</div>
      <div class="holo-lines">
        <i></i><i></i><i></i><i></i>
      </div>
      <div class="holo-input">Awaiting transmission</div>
    `;
  }else if(i===3){
    details.innerHTML=`
      <div class="holo-caption">REPOSITORY ANALYSIS</div>
      <div class="holo-bars">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
    `;
  }else if(i===5){
    details.innerHTML=`
      <div class="holo-worlds">
        <i></i><i></i><i></i>
        <i></i><i></i><i></i>
      </div>
    `;
    p.element.querySelector(".readings").remove();
  }else{
    details.innerHTML=`
      <div class="holo-wave">
        ${Array.from({length:28},(_,n)=>
          `<i style="--n:${n}"></i>`
        ).join("")}
      </div>
    `;
  }

  p.element.appendChild(details);
  title.style.letterSpacing=".06em";
});

// Central projection source.

const baseRing = new THREE.Mesh(
  new THREE.TorusGeometry(175,2,8,120),
  luminousMaterial
);

baseRing.rotation.x=Math.PI/2;
baseRing.position.y=-245;
scene.add(baseRing);

for(let i=0;i<3;i++){
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(
      105+i*34,1,5,100
    ),
    new THREE.MeshBasicMaterial({
      color:0x65dfff,
      transparent:true,
      opacity:.32
    })
  );
  ring.rotation.x=Math.PI/2;
  ring.position.y=-240+i*8;
  scene.add(ring);
}

// Holographic projection rays.

const rayMaterial = new THREE.LineBasicMaterial({
  color:0x65dfff,
  transparent:true,
  opacity:.13,
  blending:THREE.AdditiveBlending
});

const rays=[];

panels.forEach((p,i)=>{
  const rayGeometry=new THREE.BufferGeometry();

  rayGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array(24),3
    )
  );

  const ray=new THREE.LineSegments(
    rayGeometry,rayMaterial
  );

  ray.frustumCulled=false;
  scene.add(ray);
  rays.push(ray);

  connections[i].material.opacity=.7;
  connections[i].material.color.set(
    i===4?0xff4268:0x65dfff
  );
});

// Update projection paths using actual screen positions.

function updateArchitecture(){
  requestAnimationFrame(updateArchitecture);

  if(document.hidden)return;

  panels.forEach((p,i)=>{
    const v=p.object.position;
    const a=rays[i].geometry.attributes.position;

    const x=v.x*.92;
    const z=v.z+100;
    const w=panelSizes[i][0]*.36;

    a.array.set([
      x-w,-255,z,v.x-w,v.y-55,v.z,
      x+w,-255,z,v.x+w,v.y-55,v.z,
      x-w,-255,z,v.x+w,v.y-55,v.z,
      x+w,-255,z,v.x-w,v.y-55,v.z
    ]);

    a.needsUpdate=true;
  });
}

updateArchitecture();



// DMN_CINEMATIC_ROOM

let cameraOrbit=.65;
let cameraElevation=40;
let cameraZoom=1;
let roomTime=0;

scene.fog.density=.00017;
renderer.toneMappingExposure=1.65;

const cinematic=new THREE.Group();
scene.add(cinematic);

// Soft light textures for holographic projection sources.

const lightCanvas=document.createElement("canvas");
lightCanvas.width=lightCanvas.height=256;

const lightCtx=lightCanvas.getContext("2d");
const gradient=lightCtx.createRadialGradient(
  128,128,0,128,128,128
);

gradient.addColorStop(0,"rgba(190,250,255,1)");
gradient.addColorStop(.12,"rgba(101,223,255,.7)");
gradient.addColorStop(.4,"rgba(30,160,255,.2)");
gradient.addColorStop(1,"rgba(0,80,255,0)");

lightCtx.fillStyle=gradient;
lightCtx.fillRect(0,0,256,256);

const lightTexture=new THREE.CanvasTexture(lightCanvas);

function halo(x,y,z,size,opacity=.7){
  const sprite=new THREE.Sprite(
    new THREE.SpriteMaterial({
      map:lightTexture,
      color:0x65dfff,
      transparent:true,
      opacity,
      depthWrite:false,
      blending:THREE.AdditiveBlending
    })
  );

  sprite.position.set(x,y,z);
  sprite.scale.set(size,size,1);
  cinematic.add(sprite);
  return sprite;
}

halo(0,-220,-180,500,.55);
halo(-520,-245,180,330,.45);
halo(520,-245,180,330,.45);
halo(0,-245,580,380,.45);

const coreHalo=halo(0,0,-50,550,.24);

// Atmospheric dust.

const dustPositions=new Float32Array(1100*3);

for(let i=0;i<1100;i++){
  dustPositions[i*3]=Math.sin(i*73.13)*1050;
  dustPositions[i*3+1]=Math.cos(i*19.17)*500+100;
  dustPositions[i*3+2]=Math.sin(i*31.37)*850;
}

const dustGeometry=new THREE.BufferGeometry();

dustGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(dustPositions,3)
);

const atmosphere=new THREE.Points(
  dustGeometry,
  new THREE.PointsMaterial({
    color:0x65dfff,
    size:1.6,
    transparent:true,
    opacity:.35,
    depthWrite:false,
    blending:THREE.AdditiveBlending
  })
);

cinematic.add(atmosphere);

// Architectural vertical pillars.

for(const side of [-1,1]){
  for(const z of [-760,-220,320]){
    const pillar=box(
      55,1050,65,
      side*1080,160,z,
      darkMaterial,cinematic
    );

    edge(pillar,0x326d84,.35);

    box(
      5,980,6,
      side*1048,160,z+34,
      luminousMaterial,cinematic
    );
  }
}

// Moving packets along spatial data connections.

const packets=[];

for(let i=0;i<panels.length;i++){
  const group=[];

  for(let j=0;j<5;j++){
    const packet=halo(
      0,0,0,32,
      j===0?1:.55
    );

    if(i===4){
      packet.material.color.set(0xff4268);
    }

    group.push(packet);
  }

  packets.push(group);
}

// Additional translucent technical surfaces.

const ambientScreens=[];

function technicalScreen(x,y,z,w,h,angle){
  const canvas=document.createElement("canvas");
  canvas.width=768;
  canvas.height=384;

  const ctx=canvas.getContext("2d");

  ctx.fillStyle="rgba(8,37,54,.42)";
  ctx.fillRect(0,0,768,384);

  ctx.strokeStyle="#8deaff";
  ctx.lineWidth=3;
  ctx.strokeRect(4,4,760,376);

  ctx.strokeStyle="rgba(101,223,255,.12)";
  ctx.lineWidth=1;

  for(let i=0;i<768;i+=24){
    ctx.beginPath();
    ctx.moveTo(i,0);
    ctx.lineTo(i,384);
    ctx.stroke();
  }

  for(let i=0;i<384;i+=24){
    ctx.beginPath();
    ctx.moveTo(0,i);
    ctx.lineTo(768,i);
    ctx.stroke();
  }

  ctx.fillStyle="#a9eaff";
  ctx.font="20px monospace";
  ctx.fillText("DMN / SPATIAL SYSTEM",28,38);

  ctx.font="13px monospace";
  ctx.fillText("VISUAL SIMULATION",28,355);

  for(let r=30;r<=110;r+=20){
    ctx.beginPath();
    ctx.arc(195,190,r,0,Math.PI*2);
    ctx.strokeStyle="rgba(101,223,255,.65)";
    ctx.stroke();
  }

  ctx.strokeStyle="#65dfff";
  ctx.lineWidth=2;

  ctx.beginPath();

  for(let i=0;i<310;i++){
    const yy=180+
      Math.sin(i*.07)*30+
      Math.sin(i*.23)*12;

    if(i===0)ctx.moveTo(400+i,yy);
    else ctx.lineTo(400+i,yy);
  }

  ctx.stroke();

  for(let i=0;i<7;i++){
    ctx.fillStyle="rgba(101,223,255,.45)";
    ctx.fillRect(
      400,240+i*12,
      110+Math.sin(i*7)*75,3
    );
  }

  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;

  const mesh=new THREE.Mesh(
    new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({
      map:texture,
      transparent:true,
      opacity:.6,
      side:THREE.DoubleSide,
      depthWrite:false
    })
  );

  mesh.position.set(x,y,z);
  mesh.rotation.y=angle;
  cinematic.add(mesh);

  ambientScreens.push(mesh);
}

technicalScreen(-790,365,-430,320,160,.35);
technicalScreen(780,400,-470,360,180,-.3);
technicalScreen(-800,-80,-350,280,140,.4);
technicalScreen(820,-120,-330,300,150,-.35);
technicalScreen(240,470,-620,260,130,-.12);

// Horizontal projection surfaces.

technicalScreen(-520,-245,180,300,180,0);
ambientScreens.at(-1).rotation.x=-Math.PI/2;

technicalScreen(520,-245,180,300,180,0);
ambientScreens.at(-1).rotation.x=-Math.PI/2;

technicalScreen(0,-245,580,350,160,0);
ambientScreens.at(-1).rotation.x=-Math.PI/2;


// Functional back-wall displays.

for(let i=0;i<5;i++){
  technicalScreen(
    -720+i*360,450,-800,
    240,120,0
  );
}

// Camera controls.

const controls=document.createElement("div");
controls.id="camera-controls";

controls.innerHTML=`
  <button data-camera="left">←</button>
  <button data-camera="right">→</button>
  <button data-camera="up">↑</button>
  <button data-camera="down">↓</button>
  <button data-camera="near">+</button>
  <button data-camera="far">−</button>
  <button data-camera="reset">CAMERA RESET</button>
`;

document.body.appendChild(controls);

const actions={
  left:()=>cameraOrbit=Math.max(-1.5,cameraOrbit-.3),
  right:()=>cameraOrbit=Math.min(1.5,cameraOrbit+.3),
  up:()=>cameraElevation=Math.min(250,cameraElevation+50),
  down:()=>cameraElevation=Math.max(-140,cameraElevation-50),
  near:()=>cameraZoom=Math.max(.85,cameraZoom-.1),
  far:()=>cameraZoom=Math.min(1.6,cameraZoom+.1),
  reset:()=>{
    cameraOrbit=.65;
    cameraElevation=40;
    cameraZoom=1;
  }
};

controls.querySelectorAll("button").forEach(button=>{
  button.addEventListener("click",()=>{
    actions[button.dataset.camera]();
    arrangeScreens();
  });
});

// Sequential holographic activation.

panels.forEach((p,i)=>{
  p.element.style.setProperty("--delay",i*.16+"s");
  p.element.classList.add("holo-activate");
});

function updateCinematicRoom(dt){
  if(!reduced)roomTime+=dt;

  coreHalo.material.opacity=
    .22+Math.sin(roomTime*.9)*.04;

  atmosphere.rotation.y=roomTime*.012;

  packets.forEach((group,i)=>{
    const v=panels[i].object.position;

    const points=[
      dmnPacketOrigin,
      dmnPacketBend.set(v.x*.45,0,v.z*.45),
      dmnPacketEnd.set(v.x*.45,v.y,v.z),
      v
    ];

    group.forEach((packet,j)=>{
      const t=(roomTime*.28+j*.2+i*.13)%1;
      const segment=Math.min(2,Math.floor(t*3));
      const progress=t*3-segment;

      packet.position.lerpVectors(
        points[segment],
        points[segment+1],
        progress
      );
    });
  });

  ambientScreens.forEach((mesh,i)=>{
    mesh.material.opacity=
      .52+Math.sin(roomTime*.7+i)*.07;
  });
}



// DMN_IMMERSIVE_ROOM

let exploring=false;
let yaw=0;
let pitch=0;
let walkTime=0;
let immersionTime=0;
let nearestPanel=null;

const keys=new Set();
const velocity=new THREE.Vector3();
const player=new THREE.Vector3(0,-65,900);
const direction=new THREE.Vector3();
const movement=new THREE.Vector3();

const immersive=new THREE.Group();
scene.add(immersive);

// Architectural floor tiles.

const tileMaterial=new THREE.MeshStandardMaterial({
  color:0x101b24,
  metalness:.85,
  roughness:.26
});

for(let x=-1000;x<=1000;x+=250){
  for(let z=-750;z<=1000;z+=250){
    box(
      246,5,246,
      x,-368,z,
      tileMaterial,immersive
    );
  }
}

// Illuminated walkways.

for(const side of [-1,1]){
  box(
    5,3,1450,
    side*230,-363,80,
    luminousMaterial,immersive
  );

  for(let z=-650;z<850;z+=120){
    box(
      35,3,5,
      side*255,-363,z,
      luminousMaterial,immersive
    );
  }
}

// Physical projection platform boundaries.

const obstacles=[
  {x:-520,z:180,w:360,d:260},
  {x:520,z:180,w:360,d:260},
  {x:0,z:-180,w:340,d:260},
  {x:0,z:580,w:420,d:230}
];

function validPosition(x,z){
  if(Math.abs(x)>1030)return false;
  if(z < -730 || z > 1020)return false;

  return !obstacles.some(o=>
    Math.abs(x-o.x)<o.w/2+45 &&
    Math.abs(z-o.z)<o.d/2+45
  );
}

// Translucent projection light cones.

const beams=[];

function projectionBeam(x,z,height,radius){
  const material=new THREE.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,
    uniforms:{
      uTime:{value:0}
    },
    vertexShader:`
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*
          modelViewMatrix*vec4(position,1.0);
      }
    `,
    fragmentShader:`
      varying vec2 vUv;
      uniform float uTime;

      void main(){
        float fade=sin(vUv.y*3.14159);
        float scan=.7+.3*sin(
          vUv.y*45.0-uTime*2.0
        );

        gl_FragColor=vec4(
          .18,.72,1.0,
          fade*scan*.065
        );
      }
    `
  });

  const mesh=new THREE.Mesh(
    new THREE.CylinderGeometry(
      radius*.4,radius,height,
      48,1,true
    ),
    material
  );

  mesh.position.set(x,-255+height/2,z);
  immersive.add(mesh);
  beams.push(mesh);
}

projectionBeam(-520,180,450,155);
projectionBeam(520,180,450,155);
projectionBeam(0,-180,480,145);
projectionBeam(0,580,280,175);

// Central intelligence containment structure.

const chamber=new THREE.Group();
chamber.position.set(0,-235,-180);
immersive.add(chamber);

for(let i=0;i<3;i++){
  const ring=new THREE.Mesh(
    new THREE.TorusGeometry(
      150+i*35,2,8,128
    ),
    new THREE.MeshBasicMaterial({
      color:i===2?0xff4268:0x65dfff,
      transparent:true,
      opacity:.65
    })
  );

  ring.rotation.x=Math.PI/2;
  ring.position.y=i*12;
  chamber.add(ring);
}

for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;

  const marker=box(
    15,5,42,
    Math.cos(angle)*230,
    0,
    Math.sin(angle)*230,
    luminousMaterial,chamber
  );

  marker.rotation.y=-angle;
}

// Floating spatial identification markers.

function spatialLabel(text,x,y,z){
  const canvas=document.createElement("canvas");
  canvas.width=512;
  canvas.height=96;

  const ctx=canvas.getContext("2d");

  ctx.font="24px monospace";
  ctx.textAlign="center";
  ctx.fillStyle="#a7efff";
  ctx.fillText(text,256,50);

  ctx.strokeStyle="#65dfff";
  ctx.lineWidth=2;

  ctx.beginPath();
  ctx.moveTo(80,70);
  ctx.lineTo(432,70);
  ctx.stroke();

  const texture=new THREE.CanvasTexture(canvas);

  const sprite=new THREE.Sprite(
    new THREE.SpriteMaterial({
      map:texture,
      transparent:true,
      depthWrite:false,
      opacity:.8
    })
  );

  sprite.position.set(x,y,z);
  sprite.scale.set(260,49,1);
  immersive.add(sprite);
}

spatialLabel(
  "INTELLIGENCE CHAMBER",
  0,510,-780
);

spatialLabel(
  "PROJECTION TERMINAL / 01",
  -520,-200,180
);

spatialLabel(
  "PROJECTION TERMINAL / 02",
  520,-200,180
);

// First-person interface.

const gameHUD=document.createElement("div");
gameHUD.id="immersion-hud";

gameHUD.innerHTML=`
  <div class="immersion-top">
    <span>DMN / EXPLORATION SYSTEM</span>
    <span>SECTOR 01 — INTELLIGENCE</span>
  </div>

  <div id="immersion-crosshair"></div>

  <div id="immersion-interaction"></div>

  <div class="immersion-bottom">
    <span>W A S D / MOVE</span>
    <span>MOUSE / LOOK</span>
    <span>E / INTERACT</span>
    <span>ESC / EXIT</span>
  </div>
`;

document.body.appendChild(gameHUD);

const modeControls=document.createElement("div");
modeControls.id="immersion-controls";

modeControls.innerHTML=`
  <button id="enter-room">
    ◈ ENTER CHAMBER
  </button>
  <button id="room-audio" aria-pressed="false">
    SOUND OFF
  </button>
`;

document.body.appendChild(modeControls);

// Procedural ambient sound.
// No external audio files or music.

let audioContext=null;
let audioMaster=null;
let audioEnabled=false;

function createAudio(){
  if(audioContext)return;

  const Audio=window.AudioContext||
    window.webkitAudioContext;

  if(!Audio)return;

  audioContext=new Audio();
  audioMaster=audioContext.createGain();
  audioMaster.gain.value=0;

  audioMaster.connect(
    audioContext.destination
  );

  for(const frequency of [43,57,86]){
    const oscillator=
      audioContext.createOscillator();

    const gain=audioContext.createGain();
    oscillator.type="sine";
    oscillator.frequency.value=frequency;
    gain.gain.value=.045;

    oscillator.connect(gain);
    gain.connect(audioMaster);
    oscillator.start();
  }
}

function playSignal(frequency=480){
  if(!audioEnabled||!audioContext)return;

  const oscillator=
    audioContext.createOscillator();

  const gain=audioContext.createGain();
  const now=audioContext.currentTime;

  oscillator.type="sine";
  oscillator.frequency.setValueAtTime(
    frequency,now
  );

  oscillator.frequency.exponentialRampToValueAtTime(
    frequency*1.4,now+.15
  );

  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(
    .08,now+.025
  );

  gain.gain.exponentialRampToValueAtTime(
    .0001,now+.25
  );

  oscillator.connect(gain);
  gain.connect(audioMaster);

  oscillator.start(now);
  oscillator.stop(now+.26);
}

document.querySelector("#room-audio")
  .addEventListener("click",async e=>{
    createAudio();
    if(!audioContext)return;

    await audioContext.resume();

    audioEnabled=!audioEnabled;

    audioMaster.gain.setTargetAtTime(
      audioEnabled?.6:0,
      audioContext.currentTime,.15
    );

    e.target.textContent=
      audioEnabled?"SOUND ON":"SOUND OFF";

    e.target.setAttribute(
      "aria-pressed",String(audioEnabled)
    );

    playSignal();
  });

// Enter first-person mode.

function enterExploration(){
  focus(null);

  player.set(0,-65,900);
  velocity.set(0,0,0);

  yaw=0;
  pitch=0;

  try{
    const result=renderer.domElement
      .requestPointerLock();

    if(result?.catch){
      result.catch(()=>{
        document.querySelector("#hint")
          .textContent="POINTER LOCK UNAVAILABLE";
      });
    }
  }catch{
    document.querySelector("#hint")
      .textContent="POINTER LOCK UNAVAILABLE";
  }
}

function leaveExploration(){
  exploring=false;
  keys.clear();

  document.body.classList.remove("exploring");

  if(document.pointerLockElement){
    document.exitPointerLock();
  }
}

document.querySelector("#enter-room")
  .addEventListener("click",enterExploration);

document.addEventListener(
  "pointerlockchange",()=>{
    exploring=document.pointerLockElement===
      renderer.domElement;

    document.body.classList.toggle(
      "exploring",exploring
    );

    if(exploring){
      playSignal(380);
    }else{
      keys.clear();
      velocity.set(0,0,0);
    }
  }
);

document.addEventListener("mousemove",e=>{
  if(!exploring)return;

  yaw-=e.movementX*.002;
  pitch-=e.movementY*.002;

  pitch=THREE.MathUtils.clamp(
    pitch,-1.15,1.15
  );
});

document.addEventListener("keydown",e=>{
  if(!exploring)return;

  const key=e.code;

  if([
    "KeyW","KeyA","KeyS","KeyD",
    "ArrowUp","ArrowDown",
    "ArrowLeft","ArrowRight","KeyE"
  ].includes(key)){
    e.preventDefault();
  }

  keys.add(key);

  if(key==="KeyE"&&!e.repeat&&nearestPanel){
    const panel=nearestPanel;
    playSignal(650);
    leaveExploration();
    focus(panel);
  }
});

document.addEventListener("keyup",e=>{
  keys.delete(e.code);
});

window.addEventListener("blur",()=>{
  keys.clear();
});

function updatePlayer(dt){
  const forward=
    Number(keys.has("KeyW")||keys.has("ArrowUp"))-
    Number(keys.has("KeyS")||keys.has("ArrowDown"));

  const sideways=
    Number(keys.has("KeyD")||keys.has("ArrowRight"))-
    Number(keys.has("KeyA")||keys.has("ArrowLeft"));

  movement.set(
    -Math.sin(yaw)*forward+
      Math.cos(yaw)*sideways,
    0,
    -Math.cos(yaw)*forward-
      Math.sin(yaw)*sideways
  );

  if(movement.lengthSq()>0){
    movement.normalize().multiplyScalar(250);
  }

  velocity.lerp(
    movement,1-Math.exp(-dt*9)
  );

  const nx=player.x+velocity.x*dt;
  const nz=player.z+velocity.z*dt;

  if(validPosition(nx,player.z)){
    player.x=nx;
  }

  if(validPosition(player.x,nz)){
    player.z=nz;
  }

  const walking=velocity.length()>10;

  if(walking&&!reduced){
    walkTime+=dt*9;
  }

  const bob=walking&&!reduced
    ? Math.sin(walkTime)*2.5
    : 0;

  camera.position.set(
    player.x,player.y+bob,player.z
  );

  camera.rotation.order="YXZ";
  camera.rotation.set(pitch,yaw,0);

  camera.getWorldDirection(direction);

  nearestPanel=null;
  let best=.92;

  panels.forEach(p=>{
    const toPanel=p.object.position.clone()
      .sub(camera.position);

    const distance=toPanel.length();

    if(distance>800)return;

    const alignment=toPanel
      .normalize().dot(direction);

    if(alignment>best){
      best=alignment;
      nearestPanel=p;
    }
  });

  const interaction=document.querySelector(
    "#immersion-interaction"
  );

  interaction.textContent=nearestPanel
    ? "[ E ] ACCESS "+
      nearestPanel.element.querySelector("h2")
        .textContent.toUpperCase()
    : "";
}

// Atmospheric animation.

function updateImmersiveRoom(dt){
  if(!reduced)immersionTime+=dt;

  beams.forEach(beam=>{
    beam.material.uniforms.uTime.value=
      immersionTime;
  });

  chamber.rotation.y=immersionTime*.035;
}



// DMN_INTELLIGENCE_CHAMBER

const chamberState = {
  phase: "STANDBY",
  latency: null,
  level: 0,
  busy: false
};

document.querySelector("#enter-room").hidden = true;
document.querySelector("#heading h1").textContent =
  "INTELLIGENCE CHAMBER";

panels.forEach(p => {
  p.element.querySelector("header button")
    .classList.add("focus-trigger");
});

// Enhanced particle intelligence.

const particleCloud = core.children.find(o => o.isPoints);

const chamberUniforms = {
  uTime: { value: 0 },
  uEnergy: { value: 0 }
};

particleCloud.material.dispose();

particleCloud.material = new THREE.ShaderMaterial({
  uniforms: chamberUniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,

  vertexShader: `
    uniform float uTime;
    uniform float uEnergy;
    varying float vPulse;

    void main(){
      vec3 p = position;

      float pulse = sin(
        length(p)*.07-uTime*2.4
      );

      p *= 1.0 + pulse*.045 +
        uEnergy*.16;

      vec4 mv = modelViewMatrix *
        vec4(p,1.0);

      gl_Position = projectionMatrix * mv;

      gl_PointSize = clamp(
        (3.0+uEnergy*2.0) *
        1100.0 / -mv.z,
        1.0,7.0
      );

      vPulse = pulse;
    }
  `,

  fragmentShader: `
    varying float vPulse;

    void main(){
      float d = length(
        gl_PointCoord-.5
      );

      float glow = 1.0-smoothstep(
        .05,.5,d
      );

      vec3 color = mix(
        vec3(.05,.45,.85),
        vec3(.65,.95,1.0),
        vPulse*.5+.5
      );

      gl_FragColor =
        vec4(color,glow*.85);
    }
  `
});

// Additional precision orbital instruments.

for(let i=0;i<4;i++){
  const orbit = new THREE.Group();

  orbit.rotation.set(
    .45+i*.6,
    .3+i*.75,
    i*.4
  );

  const points=[];

  for(let j=0;j<120;j++){
    const a=j*Math.PI/60;
    const r=205+i*13;
    const length=j%10===0?12:4;

    points.push(
      Math.cos(a)*r,
      Math.sin(a)*r,0,
      Math.cos(a)*(r+length),
      Math.sin(a)*(r+length),0
    );
  }

  const geo=new THREE.BufferGeometry();

  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(points,3)
  );

  orbit.add(new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({
      color:i===2?0xff4268:0x65dfff,
      transparent:true,
      opacity:.65
    })
  ));

  core.add(orbit);
}

// Functional transmission interface.

const transmission = panels[0].element;

transmission.querySelector(".holo-detail")?.remove();
transmission.querySelector(".readings")?.remove();

const terminal = document.createElement("div");
terminal.className = "chamber-terminal";

terminal.innerHTML = `
  <div id="chamber-status">NEURAL LINK / STANDBY</div>
  <div id="chamber-response" aria-live="polite" tabindex="0" role="region" aria-label="Mission intelligence response">
    Intelligence ready. Awaiting your transmission.
  </div>
  <form id="chamber-form">
    <button type="button" id="chamber-mic"
      aria-label="Start microphone">MIC</button>
    <input id="chamber-question"
      aria-label="Ask mission intelligence"
      placeholder="Transmit a question..."
      maxlength="600" required>
    <button type="submit" aria-label="Send mission command">SEND</button>
  </form>
`;

transmission.appendChild(terminal);

const responseBox =
  terminal.querySelector("#chamber-response");

function setChamberPhase(phase){
  chamberState.phase=phase;

  terminal.querySelector("#chamber-status")
    .textContent="NEURAL LINK / "+phase;

  panels[4].element.querySelector(".dial")
    ?.replaceChildren(phase==="STANDBY"?"IDLE":phase);

  panels[2].element.querySelector(".dial")
    ?.replaceChildren(
      chamberState.latency===null
        ?"—"
        :chamberState.latency+"ms"
    );
}

let speechContext;

async function transmitChamber(question){
  if(!question.trim()||chamberState.busy)return;


  const localCommand=executeSpatialCommand(question);

  if(localCommand){
    responseBox.textContent=localCommand;
    setChamberPhase("STANDBY");
    return;
  }

  chamberState.busy=true;
  setChamberPhase("PROCESSING");

  const start=performance.now();

  responseBox.textContent="Receiving transmission...";

  try{
    const result=await fetch("/api/mission-control",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({question:question.trim()}),
      signal:AbortSignal.timeout(15000)
    });

    if(!result.ok)throw new Error("Signal unavailable");

    const data=await result.json();

    chamberState.latency=Math.round(
      performance.now()-start
    );

    responseBox.textContent=data.reply;

    setChamberPhase(
      data.offline?"OFFLINE":"RECEIVED"
    );

    if(!data.offline && speechContext && chamberVoiceEnabled){
      const speech=await fetch("/api/mission-speech",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          text:data.reply.slice(0,180)
        }),
        signal:AbortSignal.timeout(15000)
      });

      if(speech.ok){
        const buffer=await speechContext.decodeAudioData(
          await speech.arrayBuffer()
        );

        const node=speechContext.createBufferSource();
        const analyser=speechContext.createAnalyser();

        analyser.fftSize=256;

        node.buffer=buffer;
        node.connect(analyser);
        analyser.connect(speechContext.destination);

        const samples=new Uint8Array(analyser.fftSize);

        let speaking=true;

        setChamberPhase("SPEAKING");

        function meter(){
          if(!speaking)return;

          analyser.getByteTimeDomainData(samples);

          let sum=0;

          for(const v of samples){
            sum+=((v-128)/128)**2;
          }

          chamberState.level=Math.min(
            1,Math.sqrt(sum/samples.length)*4
          );

          requestAnimationFrame(meter);
        }

        await new Promise(resolve=>{
          node.onended=()=>{
            speaking=false;
            chamberState.level=0;
            node.disconnect();
            analyser.disconnect();
            resolve();
          };

          node.start();
          meter();
        });
      }
    }

    setChamberPhase(
      data.offline?"OFFLINE":"STANDBY"
    );

  }catch{
    if(responseBox.textContent==="Receiving transmission..."){
      responseBox.textContent=
        "Intelligence connection unavailable.";
    }

    setChamberPhase("ERROR");
  }finally{
    chamberState.busy=false;
    chamberState.level=0;
  }
}

async function unlockChamberAudio(){
  try{
    const Engine=window.AudioContext||
      window.webkitAudioContext;

    if(!Engine)return;

    speechContext ||= new Engine();
    await speechContext.resume();
  }catch{
    speechContext=null;
  }
}

terminal.querySelector("form")
  .addEventListener("submit",async e=>{
    e.preventDefault();

    const input=terminal.querySelector("input");
    const question=input.value;

    if(chamberState.busy)return;

    input.value="";

    await unlockChamberAudio();
    transmitChamber(question);
  });

terminal.querySelector("#chamber-mic")
  .addEventListener("click",async ()=>{
    if(chamberState.busy)return;

    const Speech=window.SpeechRecognition||
      window.webkitSpeechRecognition;

    if(!Speech){
      responseBox.textContent=
        "Speech recognition unavailable.";
      return;
    }

    await unlockChamberAudio();

    const recognition=new Speech();
    recognition.lang="en-US";

    recognition.onstart=()=>
      setChamberPhase("LISTENING");

    recognition.onresult=e=>
      transmitChamber(e.results[0][0].transcript);

    recognition.onerror=e=>{
      responseBox.textContent=
        "Microphone: "+e.error;

      setChamberPhase("ERROR");
    };

    recognition.onend=()=>{
      if(chamberState.phase==="LISTENING"){
        setChamberPhase("STANDBY");
      }
    };

    try{
      recognition.start();
    }catch{
      setChamberPhase("ERROR");
    }
  });

// Real GitHub telemetry.

const telemetryPanel=panels[3].element;

telemetryPanel.querySelector(".holo-detail")?.remove();
telemetryPanel.querySelector(".readings")?.remove();

const telemetryContent=document.createElement("div");

telemetryContent.className="chamber-repositories";
telemetryContent.textContent="Acquiring GitHub signal...";

telemetryPanel.appendChild(telemetryContent);

fetch("/api/telemetry")
  .then(r=>{
    if(!r.ok)throw new Error();
    return r.json();
  })
  .then(data=>{
    telemetryContent.replaceChildren();

    const count=document.createElement("strong");

    count.textContent=
      data.publicRepos+" PUBLIC REPOSITORIES";

    telemetryContent.appendChild(count);

    for(const repo of data.repositories||[]){
      const link=document.createElement("a");

      link.href=repo.url;
      link.target="_blank";
      link.rel="noopener noreferrer";

      link.textContent=
        repo.name+" / "+(repo.language||"—");

      telemetryContent.appendChild(link);
    }
  })
  .catch(()=>{
    telemetryContent.textContent=
      "GitHub telemetry unavailable.";
  });

// Synchronize the intelligence visualization
// with actual neural speech amplitude.

const chamberClock=new THREE.Clock();

function updateChamber(){
  requestAnimationFrame(updateChamber);

  if(document.hidden){
    chamberClock.getDelta();
    return;
  }

  const dt=Math.min(chamberClock.getDelta(),.05);

  if(!reduced){
    chamberUniforms.uTime.value+=dt;
  }

  chamberUniforms.uEnergy.value+=
    (chamberState.level-
      chamberUniforms.uEnergy.value)*.15;

  const dial=panels[1].element.querySelector(".dial");

  if(dial){
    const value=Math.round(chamberState.level*100)+"%";
    if(dial.textContent!==value)dial.textContent=value;
  }
}

setChamberPhase("STANDBY");
updateChamber();



// DMN_SPATIAL_WORKSPACE

document.querySelector("#hint").textContent =
  "VERTICAL WORKSPACE / SELECT UP TO THREE SCREENS";

// Original portfolio planetary models.

const orbitalPanel = panels[5].element;

orbitalPanel.querySelector(".holo-detail")?.remove();
orbitalPanel.querySelector(".readings")?.remove();

const planetaryDock = document.createElement("div");
planetaryDock.className = "spatial-planets";

orbitalPanel.appendChild(planetaryDock);

const worldFactories = [
  ["Inkfall",createInkfall],
  ["Aetheris",createPandora],
  ["Moonfall",createBloodmoon],
  ["Horizon",null],
  ["Arcadia",createArcadia],
  ["Equinox",createEquinox]
];

let planetRenderer;

const planetaryScenes = [];

try{
  planetRenderer = new THREE.WebGLRenderer({
    alpha:true,
    antialias:true,
    preserveDrawingBuffer:true
  });

  planetRenderer.setSize(112,112,false);
  planetRenderer.setClearColor(0,0);

  for(const [name,factory] of worldFactories){
    const button = document.createElement("button");
    button.className = "spatial-planet";
    button.type = "button";

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 112;

    const label = document.createElement("span");
    label.textContent = name;

    button.append(canvas,label);
    planetaryDock.appendChild(button);

    const worldScene = new THREE.Scene();

    let world;

    if(factory){
      world = factory(1);
    }else{
      // Three-dimensional black hole visualization.
      world = new THREE.Group();

      world.add(new THREE.Mesh(
        new THREE.SphereGeometry(.65,48,32),
        new THREE.MeshBasicMaterial({
          color:0x010103
        })
      ));

      for(let i=0;i<14;i++){
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(
            .8+i*.055,.018,8,96
          ),
          new THREE.MeshBasicMaterial({
            color:new THREE.Color().setHSL(
              .025+i*.005,.95,.55
            ),
            transparent:true,
            opacity:1-i*.045
          })
        );

        ring.rotation.x = Math.PI/2;
        world.add(ring);
      }
    }

    world.rotation.set(.18,.45,-.18);

    worldScene.add(world);

    worldScene.add(
      new THREE.AmbientLight(0xffffff,1.3)
    );

    const light = new THREE.DirectionalLight(
      0xffffff,2.5
    );

    light.position.set(3,4,5);
    worldScene.add(light);

    const bounds = new THREE.Box3().setFromObject(world);
    const size = bounds.getSize(new THREE.Vector3()).length();

    const worldCamera = new THREE.PerspectiveCamera(
      35,1,.1,100
    );

    worldCamera.position.z = Math.max(4,size*1.65);

    planetaryScenes.push({
      canvas,world,worldScene,worldCamera
    });

    button.addEventListener("click",()=>{
      planetaryDock.querySelectorAll("button")
        .forEach(b=>b.classList.toggle(
          "planet-selected",b===button
        ));

      destinationLabel.textContent =
        name.toUpperCase()+" / DESTINATION SELECTED";
    });
  }

}catch(error){
  console.warn("Planet renderer unavailable",error);
}

const destinationLabel = document.createElement("div");
destinationLabel.className = "spatial-destination";
destinationLabel.textContent = "SELECT ORBITAL DESTINATION";

orbitalPanel.appendChild(destinationLabel);

// Revolving precision instruments.

const instrumentPanels = [
  [1,"VOICE AMPLITUDE"],
  [2,"REQUEST LATENCY"],
  [4,"NEURAL SIGNAL"]
];

const instrumentValues = [];

for(const [index,label] of instrumentPanels){
  const panel = panels[index].element;

  panel.querySelector(".holo-detail")?.remove();
  panel.querySelector(".readings")?.remove();

  const instrument = document.createElement("div");

  instrument.className = "spatial-instrument";

  instrument.innerHTML = `
    <div class="instrument-orbit">
      <div class="instrument-ring"></div>
      <div class="instrument-ring secondary"></div>
      <div class="instrument-ticks"></div>
      <strong class="instrument-value">—</strong>
    </div>
    <small>${label}</small>
  `;

  panel.appendChild(instrument);

  instrumentValues.push(
    instrument.querySelector(".instrument-value")
  );
}

// Transmission: original-style communication dock.

const transmissionHeader =
  transmission.querySelector("header");

const voiceSwitch = document.createElement("button");

voiceSwitch.type = "button";
voiceSwitch.textContent = "VOICE ON";
voiceSwitch.setAttribute("aria-pressed","true");

let chamberVoiceEnabled = true;

voiceSwitch.addEventListener("click",()=>{
  chamberVoiceEnabled = !chamberVoiceEnabled;

  voiceSwitch.textContent =
    chamberVoiceEnabled?"VOICE ON":"VOICE OFF";

  voiceSwitch.setAttribute(
    "aria-pressed",String(chamberVoiceEnabled)
  );

  // Voice preference applies to the next response.
});

transmissionHeader.appendChild(voiceSwitch);

const micButton = terminal.querySelector("#chamber-mic");

micButton.innerHTML = `
<svg viewBox="0 0 24 24" width="18" height="18"
  fill="none" stroke="currentColor" stroke-width="1.5">
  <rect x="9" y="2" width="6" height="13" rx="3"/>
  <path d="M5 10v2a7 7 0 0014 0v-2M12 19v3M8 22h8"/>
</svg>`;

terminal.querySelector('button[type="submit"]').innerHTML = `
<svg viewBox="0 0 24 24" width="18" height="18"
  fill="none" stroke="currentColor" stroke-width="1.5">
  <path d="M3 3l18 9-18 9 4-9zM7 12h14"/>
</svg>`;

let lastPlanetFrame = 0;

function updateSpatialWorkspace(now){
  requestAnimationFrame(updateSpatialWorkspace);

  if(document.hidden)return;
  if(now-lastPlanetFrame<40)return;

  const dt = lastPlanetFrame
    ? Math.min((now-lastPlanetFrame)/1000,.1)
    : 0;

  lastPlanetFrame = now;

  if(planetRenderer){
    for(const item of planetaryScenes){
      if(!reduced)item.world.rotation.y+=dt*.42;

      planetRenderer.render(
        item.worldScene,item.worldCamera
      );

      const ctx = item.canvas.getContext("2d");

      ctx.clearRect(0,0,112,112);

      ctx.drawImage(
        planetRenderer.domElement,0,0
      );
    }
  }

  dmnSetText(instrumentValues[0],
    Math.round(chamberState.level*100)+"%");

  dmnSetText(instrumentValues[1],
    chamberState.latency===null
      ?"—"
      :chamberState.latency+"ms");

  dmnSetText(instrumentValues[2],
    chamberState.phase==="STANDBY"
      ?"IDLE"
      :chamberState.phase);

  document.body.style.setProperty(
    "--voice-energy",
    chamberState.level
  );
}

requestAnimationFrame(updateSpatialWorkspace);



// DMN_LIVING_WORKSPACE

const spatialControls = document.createElement("div");

spatialControls.className = "living-controls";

spatialControls.innerHTML = `
  <span>SPATIAL OS</span>
  <label>
    GLASS
    <input type="range" min="15" max="85"
      value="42" aria-label="Glass opacity">
  </label>
  <button type="button" id="living-reset">
    RESET WORKSPACE
  </button>
`;

document.body.appendChild(spatialControls);

spatialControls.querySelector("input")
  .addEventListener("input",event=>{
    document.documentElement.style.setProperty(
      "--living-glass",
      Number(event.target.value)/100
    );
  });

const minimizedDock = document.createElement("div");

minimizedDock.className = "living-dock";

document.body.appendChild(minimizedDock);

const windowStates = new Map();

function resetLivingWorkspace(){
  for(const [panel,state] of windowStates){
    state.offset.set(0,0,0);
    state.zoom=1;
    state.pinned=false;
    state.minimized=false;

    panel.element.classList.remove(
      "living-pinned","living-minimized"
    );

    panel.object.visible=true;

    state.pin.textContent="◇";
    state.pin.setAttribute("aria-pressed","false");
  }

  minimizedDock.replaceChildren();
  focus(null);
}

spatialControls.querySelector("#living-reset")
  .addEventListener("click",resetLivingWorkspace);

function restoreLivingPanel(panel,state){
  state.minimized=false;
  panel.object.visible=true;

  panel.element.classList.remove(
    "living-minimized"
  );

  state.dockButton?.remove();

  if(!activeScreens.has(panel))focus(panel);
}

function minimizeLivingPanel(panel,state){
  state.minimized=true;
  state.pinned=false;

  panel.element.classList.remove("living-pinned");

  state.pin.textContent="◇";
  state.pin.setAttribute("aria-pressed","false");

  if(activeScreens.has(panel))focus(panel);

  panel.object.visible=false;

  panel.element.classList.add("living-minimized");

  const button=document.createElement("button");

  button.type="button";

  button.textContent=
    panel.element.querySelector("h2").textContent;

  button.addEventListener("click",()=>{
    restoreLivingPanel(panel,state);
  });

  state.dockButton=button;

  minimizedDock.appendChild(button);
}

function registerLivingWindow(panel){
  const header=panel.element.querySelector("header");

  const tools=document.createElement("div");

  tools.className="living-window-tools";

  tools.innerHTML=`
    <button type="button" data-action="smaller"
      title="Reduce screen size"
      aria-label="Reduce screen size">−</button>
    <button type="button" data-action="larger"
      title="Increase screen size"
      aria-label="Increase screen size">+</button>
    <button type="button" data-action="pin"
      title="Lock manual position"
      aria-label="Pin screen"
      aria-pressed="false">◇</button>
    <button type="button" data-action="minimize"
      title="Minimize screen"
      aria-label="Minimize screen">_</button>
  `;

  header.appendChild(tools);

  const state={
    offset:new THREE.Vector3(),
    zoom:1,
    pinned:false,
    minimized:false,
    pin:tools.querySelector('[data-action="pin"]')
  };

  windowStates.set(panel,state);

  tools.addEventListener("click",event=>{
    event.stopPropagation();

    const action=event.target.dataset.action;

    if(action==="larger"){
      state.zoom=Math.min(1.4,state.zoom+.1);
    }

    if(action==="smaller"){
      state.zoom=Math.max(.65,state.zoom-.1);
    }

    if(action==="pin"){
      state.pinned=!state.pinned;

      panel.element.classList.toggle(
        "living-pinned",state.pinned
      );

      state.pin.textContent=state.pinned?"◆":"◇";

      state.pin.setAttribute(
        "aria-pressed",String(state.pinned)
      );
    }

    if(action==="minimize"){
      minimizeLivingPanel(panel,state);
    }
  });

  // Move the screen by dragging its header.
  let drag=null;

  header.addEventListener("pointerdown",event=>{
    if(event.button!==0 ||
       event.target.closest("button,input,a") ||
       state.pinned)return;

    event.preventDefault();
    event.stopPropagation();

    header.setPointerCapture(event.pointerId);

    drag={
      x:event.clientX,
      y:event.clientY,
      origin:state.offset.clone()
    };

    panel.element.classList.add("living-dragging");
  });

  header.addEventListener("pointermove",event=>{
    if(!drag)return;

    const distance=camera.position.distanceTo(
      panel.object.position
    );

    const units=2*Math.tan(
      THREE.MathUtils.degToRad(camera.fov/2)
    )*distance/Math.max(1,room.clientHeight);

    state.offset.x=THREE.MathUtils.clamp(
      drag.origin.x+(event.clientX-drag.x)*units,
      -450,450
    );

    state.offset.y=THREE.MathUtils.clamp(
      drag.origin.y-(event.clientY-drag.y)*units,
      -330,330
    );
  });

  function finishDrag(){
    if(!drag)return;

    drag=null;

    state.offset.x=Math.round(state.offset.x/15)*15;
    state.offset.y=Math.round(state.offset.y/15)*15;

    panel.element.classList.remove("living-dragging");
  }

  header.addEventListener("pointerup",finishDrag);
  header.addEventListener("pointercancel",finishDrag);
  header.addEventListener("lostpointercapture",finishDrag);

  header.addEventListener("click",event=>{
    if(!event.target.closest(".focus-trigger")){
      event.stopPropagation();
    }
  });
}

for(const panel of panels){
  registerLivingWindow(panel);
}

// Preserve the approved automatic arrangement.
// Manual movement is applied as a separate offset.

const livingPosition=new THREE.Vector3();
const livingScale=new THREE.Vector3();

function livingPanelPosition(panel){
  const state=windowStates.get(panel);

  livingPosition.copy(panel.target);

  if(state)livingPosition.add(state.offset);

  return livingPosition;
}

function livingPanelScale(panel,size){
  const state=windowStates.get(panel);

  return livingScale.setScalar(
    size*(state?.zoom||1)
  );
}

// Neural energy packets between core and screens.

const neuralPackets=[];

const packetGeometry=new THREE.SphereGeometry(
  2.4,8,8
);

for(let i=0;i<panels.length;i++){
  for(let j=0;j<5;j++){
    const packet=new THREE.Mesh(
      packetGeometry,
      new THREE.MeshBasicMaterial({
        color:0x83edff,
        transparent:true,
        opacity:0,
        depthWrite:false,
        blending:THREE.AdditiveBlending
      })
    );

    scene.add(packet);

    neuralPackets.push({
      mesh:packet,
      panel:panels[i],
      progress:j/5
    });
  }
}

// A second, finer neural particle layer.

const neuralCount=1600;

const neuralPositions=new Float32Array(
  neuralCount*3
);

const neuralSeeds=new Float32Array(neuralCount);

for(let i=0;i<neuralCount;i++){
  const y=1-2*(i+.5)/neuralCount;
  const a=i*2.399963;
  const r=Math.sqrt(1-y*y);
  const radius=128+12*Math.sin(i*3.17);

  neuralPositions.set([
    Math.cos(a)*r*radius,
    y*radius,
    Math.sin(a)*r*radius
  ],i*3);

  neuralSeeds[i]=(i*.61803398875)%1;
}

const neuralGeometry=new THREE.BufferGeometry();

neuralGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(neuralPositions,3)
);

neuralGeometry.setAttribute(
  "aSeed",
  new THREE.BufferAttribute(neuralSeeds,1)
);

const neuralMaterial=new THREE.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  blending:THREE.AdditiveBlending,

  uniforms:{
    uTime:{value:0},
    uActivity:{value:0},
    uMode:{value:0},
    uPixelRatio:{value:renderer.getPixelRatio()}
  },

  vertexShader:`
    uniform float uTime;
    uniform float uActivity;
    uniform float uMode;
    uniform float uPixelRatio;

    attribute float aSeed;

    varying float vGlow;
    varying float vSeed;

    void main(){
      vec3 p=position;

      float wave=sin(
        length(p)*.06-uTime*3.+aSeed*6.28
      );

      float breathing=1.+.018*sin(uTime*1.2);

      float listening=1.+wave*.11*uActivity;
      float thinking=.87+.06*sin(uTime*4.+aSeed*6.28);
      float speaking=1.+wave*.18*uActivity;

      float expansion=breathing;

      if(uMode>.5 && uMode<1.5)
        expansion=listening;

      if(uMode>1.5 && uMode<2.5)
        expansion=thinking;

      if(uMode>2.5 && uMode<3.5)
        expansion=speaking;

      p*=expansion;

      vec4 mv=modelViewMatrix*vec4(p,1.);

      gl_Position=projectionMatrix*mv;

      gl_PointSize=clamp(
        (2.+uActivity*3.)*
        uPixelRatio*900./max(1.,-mv.z),
        1.,7.
      );

      vGlow=.4+.6*wave*wave;
      vSeed=aSeed;
    }
  `,

  fragmentShader:`
    uniform float uMode;
    varying float vGlow;
    varying float vSeed;

    void main(){
      float d=length(gl_PointCoord-.5);

      if(d>.5)discard;

      vec3 cyan=vec3(.2,.8,1.);
      vec3 red=vec3(1.,.12,.28);

      vec3 color=mix(
        cyan,red,
        step(.92,vSeed)
      );

      if(uMode>3.5)color=red;

      gl_FragColor=vec4(
        color,
        (1.-smoothstep(.05,.5,d))*vGlow*.75
      );
    }
  `
});

const neuralLayer=new THREE.Points(
  neuralGeometry,neuralMaterial
);

core.add(neuralLayer);

// Environmental intelligence lighting.

const livingLight=new THREE.PointLight(
  0x65dfff,0,1100,2
);

livingLight.position.set(0,-100,150);

scene.add(livingLight);

let livingTime=0;
let livingEnergy=0;

const livingTargetColor=new THREE.Color();

function updateLivingWorkspace(dt){
  const phase=String(
    chamberState.phase||"STANDBY"
  ).toUpperCase();

  const mode=
    phase.includes("LISTEN")?1:
    /THINK|LINK|PROCESS/.test(phase)?2:
    phase.includes("SPEAK")?3:
    /ERROR|OFFLINE/.test(phase)?4:0;

  const level=THREE.MathUtils.clamp(
    Number(chamberState.level)||0,0,1
  );

  const targetEnergy=Math.max(
    level,mode===2?.65:mode===1?.22:.05
  );

  livingEnergy+=(targetEnergy-livingEnergy)*
    (1-Math.exp(-dt*6));

  if(!reduced){
    livingTime+=dt;

    neuralLayer.rotation.y+=dt*(
      mode===2?.9:.12+livingEnergy*.35
    );
  }

  neuralMaterial.uniforms.uTime.value=livingTime;

  neuralMaterial.uniforms.uMode.value=mode;

  neuralMaterial.uniforms.uActivity.value=
    reduced?0:livingEnergy;

  livingTargetColor.setHex(
    mode===4?0xff3659:0x65dfff
  );

  livingLight.color.lerp(
    livingTargetColor,Math.min(1,dt*4)
  );

  livingLight.intensity=18000+
    livingEnergy*95000;

  for(const item of neuralPackets){
    const state=windowStates.get(item.panel);

    const active=activeScreens.has(item.panel);

    item.mesh.visible=
      !reduced && !state.minimized &&
      (active||mode>0);

    if(!item.mesh.visible)continue;

    item.progress=(
      item.progress+dt*(.25+livingEnergy*.7)
    )%1;

    const t=item.progress;
    const p=item.panel.object.position;

    item.mesh.position.set(
      p.x*t,
      p.y*t+Math.sin(t*Math.PI)*35,
      p.z*t
    );

    item.mesh.material.opacity=
      Math.sin(t*Math.PI)*
      (active?.85:.25);

    item.mesh.material.color.copy(
      livingTargetColor
    );
  }
}




// DMN_SPATIAL_RECONSTRUCTION

const opticalRoot = new THREE.Group();

scene.add(opticalRoot);

const opticalUniforms = {
  uTime:{value:0},
  uScan:{value:-1400},
  uActivation:{value:0}
};

// Environmental reconstruction grid.

const reconstructionMaterial =
  new THREE.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,

    uniforms:opticalUniforms,

    vertexShader:`
      varying vec3 vWorld;

      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        vWorld=world.xyz;
        gl_Position=projectionMatrix*
          viewMatrix*world;
      }
    `,

    fragmentShader:`
      uniform float uTime;
      uniform float uScan;
      uniform float uActivation;

      varying vec3 vWorld;

      void main(){
        vec2 p=vWorld.xz;

        vec2 cell=abs(fract(p/38.-.5)-.5);

        float grid=1.-smoothstep(
          .008,.035,min(cell.x,cell.y)
        );

        float radius=length(p);

        float scan=exp(
          -abs(radius-uScan)*.022
        );

        float revealed=1.-smoothstep(
          uScan-100.,uScan+30.,radius
        );

        float rings=1.-smoothstep(
          .01,.045,
          abs(fract(radius/100.)-.5)
        );

        float opacity=(
          grid*.12+
          rings*.065+
          scan*.7
        )*revealed*uActivation;

        gl_FragColor=vec4(
          .12,.65,.92,opacity
        );
      }
    `
  });

const reconstructionFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(3000,3000),
  reconstructionMaterial
);

reconstructionFloor.rotation.x=-Math.PI/2;
reconstructionFloor.position.y=-239;

opticalRoot.add(reconstructionFloor);

// Volumetric scan particles.

const opticalCount=2200;

const opticalPositions=new Float32Array(
  opticalCount*3
);

for(let i=0;i<opticalCount;i++){
  opticalPositions[i*3]=
    (Math.random()-.5)*2200;

  opticalPositions[i*3+1]=
    -230+Math.random()*850;

  opticalPositions[i*3+2]=
    (Math.random()-.5)*1800;
}

const opticalGeometry=new THREE.BufferGeometry();

opticalGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(opticalPositions,3)
);

const opticalParticleMaterial=
  new THREE.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    blending:THREE.AdditiveBlending,

    uniforms:opticalUniforms,

    vertexShader:`
      uniform float uTime;
      uniform float uScan;

      varying float vAlpha;

      void main(){
        vec3 p=position;

        p.y+=sin(uTime*.4+p.x*.01)*7.;

        float radius=length(p.xz);

        float scan=exp(
          -abs(radius-uScan)*.012
        );

        vAlpha=.045+scan*.65;

        vec4 mv=modelViewMatrix*vec4(p,1.);

        gl_Position=projectionMatrix*mv;

        gl_PointSize=clamp(
          1500./max(1.,-mv.z),
          1.,3.
        );
      }
    `,

    fragmentShader:`
      varying float vAlpha;

      void main(){
        float d=length(gl_PointCoord-.5);

        if(d>.5)discard;

        gl_FragColor=vec4(
          .32,.76,1.,
          (1.-d*2.)*vAlpha
        );
      }
    `
  });

const opticalDust=new THREE.Points(
  opticalGeometry,opticalParticleMaterial
);

opticalRoot.add(opticalDust);

// Physical holographic projection volumes.

const projectorUniforms={
  uTime:opticalUniforms.uTime,
  uActivation:opticalUniforms.uActivation
};

const projectorMaterial=
  new THREE.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,

    uniforms:projectorUniforms,

    vertexShader:`
      varying vec2 vUv;

      void main(){
        vUv=uv;

        gl_Position=projectionMatrix*
          modelViewMatrix*vec4(position,1.);
      }
    `,

    fragmentShader:`
      uniform float uTime;
      uniform float uActivation;

      varying vec2 vUv;

      void main(){
        float vertical=pow(vUv.y,2.);

        float rays=.5+.5*sin(
          vUv.x*180.+uTime*.6
        );

        float alpha=vertical*
          (.015+rays*.025)*uActivation;

        gl_FragColor=vec4(
          .1,.55,.9,alpha
        );
      }
    `
  });

for(const x of [-440,0,440]){
  const beam=new THREE.Mesh(
    new THREE.CylinderGeometry(
      160,75,460,48,1,true
    ),
    projectorMaterial
  );

  beam.position.set(x,-10,50);

  opticalRoot.add(beam);
}

// Architectural light propagation.

const reconstructionLight=new THREE.PointLight(
  0x349ed9,0,1800,2
);

reconstructionLight.position.set(0,80,300);

scene.add(reconstructionLight);

// Spatial interface controls.

const activation=document.createElement("button");

activation.type="button";
activation.className="spatial-activate";
activation.textContent="RECONSTRUCT ENVIRONMENT";

document.body.appendChild(activation);

const scanOverlay=document.createElement("div");

scanOverlay.className="spatial-scan-overlay";

document.body.appendChild(scanOverlay);

let reconstructionStart=performance.now();

function reconstructEnvironment(){
  reconstructionStart=performance.now();

  document.body.classList.remove(
    "spatial-reconstructing"
  );

  void document.body.offsetWidth;

  document.body.classList.add(
    "spatial-reconstructing"
  );
}

activation.addEventListener(
  "click",reconstructEnvironment
);

for(const panel of panels){
  panel.element.classList.add(
    "optical-hologram"
  );

  const highlight=document.createElement("div");

  highlight.className="optical-reflection";

  panel.element.appendChild(highlight);

  panel.element.addEventListener(
    "pointermove",event=>{
      const rect=
        panel.element.getBoundingClientRect();

      const x=(event.clientX-rect.left)/
        Math.max(1,rect.width);

      panel.element.style.setProperty(
        "--optical-highlight",
        `${x*100}%`
      );
    }
  );
}

// Content-aware compact instruments.

for(const index of [1,2,4]){
  panels[index].element.classList.add(
    "optical-instrument"
  );
}

panels[0].element.classList.add(
  "optical-transmission"
);

panels[3].element.classList.add(
  "optical-telemetry"
);

panels[5].element.classList.add(
  "optical-navigation"
);

function updateOpticalEnvironment(now){
  requestAnimationFrame(
    updateOpticalEnvironment
  );

  if(document.hidden)return;

  const elapsed=(now-reconstructionStart)/1000;

  const progress=reduced?1:
    Math.min(1,elapsed/2.8);

  opticalUniforms.uTime.value=
    reduced?0:now*.001;

  opticalUniforms.uScan.value=
    progress*2200;

  opticalUniforms.uActivation.value=
    Math.min(1,progress*4);

  reconstructionLight.intensity=
    22000+
    Math.sin(progress*Math.PI)*140000;

  if(progress===1){
    document.body.classList.remove(
      "spatial-reconstructing"
    );
  }

  // Angle-sensitive optical highlights.

  for(const panel of panels){
    const direction=dmnOpticalDirection
      .copy(camera.position)
      .sub(panel.object.position).normalize();

    const normal=dmnOpticalNormal.set(0,0,1)
      .applyQuaternion(panel.object.quaternion);

    const fresnel=Math.pow(
      1-Math.abs(direction.dot(normal)),2
    );

    panel.element.style.setProperty(
      "--optical-fresnel",
      (.08+fresnel*.5).toFixed(3)
    );
  }
}

reconstructEnvironment();

requestAnimationFrame(
  updateOpticalEnvironment
);



// DMN_LIVE_ENVIRONMENT

const environmentStarted=performance.now();

const liveMetrics={
  fps:0,
  frameTime:0,
  frames:0,
  frameSamples:[],
  latencySamples:[],
  voiceSamples:[],
  workspaceSamples:[],
  drawSamples:[],
  lastLatency:null
};

function recordMetric(list,value){
  if(!Number.isFinite(value))return;

  list.push(value);

  if(list.length>80)list.shift();
}

const liveDisplayDefinitions=[
  {
    title:"RENDERING / LIVE",
    unit:"FPS",
    value:()=>liveMetrics.fps.toFixed(0),
    history:()=>liveMetrics.frameSamples,
    detail:()=>liveMetrics.frameTime.toFixed(1)+" MS / FRAME"
  },
  {
    title:"NEURAL RESPONSE",
    unit:"MS",
    value:()=>chamberState.latency==null
      ?"—":String(chamberState.latency),
    history:()=>liveMetrics.latencySamples,
    detail:()=>"MEASURED AI REQUEST LATENCY"
  },
  {
    title:"VOICE SPECTRUM",
    unit:"%",
    value:()=>Math.round(
      (chamberState.level||0)*100
    ).toString(),
    history:()=>liveMetrics.voiceSamples,
    detail:()=>"MEASURED AUDIO AMPLITUDE"
  },
  {
    title:"SPATIAL WORKSPACE",
    unit:"ACTIVE",
    value:()=>String(activeScreens.size),
    history:()=>liveMetrics.workspaceSamples,
    detail:()=>panels.length+" PRIMARY HOLOGRAMS"
  },
  {
    title:"NETWORK LINK",
    unit:"",
    value:()=>navigator.onLine
      ?"ONLINE":"OFFLINE",
    history:()=>[],
    detail:()=>"BROWSER CONNECTION STATUS"
  },
  {
    title:"SESSION / UPTIME",
    unit:"SEC",
    value:()=>Math.floor(
      (performance.now()-environmentStarted)/1000
    ).toString(),
    history:()=>[],
    detail:()=>"CURRENT LOCAL SESSION"
  },
  {
    title:"GRAPHICS PIPELINE",
    unit:"DRAWS",
    value:()=>String(renderer.info.render.calls),
    history:()=>liveMetrics.drawSamples,
    detail:()=>"WEBGL DRAW CALLS"
  },
  {
    title:"INTELLIGENCE STATE",
    unit:"",
    value:()=>String(
      chamberState.phase||"STANDBY"
    ),
    history:()=>[],
    detail:()=>"CURRENT NEURAL LINK STATE"
  }
];

const wallDefinitions=[
  liveDisplayDefinitions[0],
  liveDisplayDefinitions[1],
  liveDisplayDefinitions[7],
  liveDisplayDefinitions[2],
  liveDisplayDefinitions[4]
];

const functionalDisplays=ambientScreens.map(
  (mesh,index)=>{
    const texture=mesh.material.map;
    const canvas=texture.image;

    const definition=index<8
      ?liveDisplayDefinitions[index]
      :wallDefinitions[(index-8)%5];

    return {
      mesh,
      texture,
      canvas,
      ctx:canvas.getContext("2d"),
      definition
    };
  }
);

function drawLiveDisplay(display){
  const {
    canvas,ctx,texture,definition
  }=display;

  const w=canvas.width;
  const h=canvas.height;

  ctx.clearRect(0,0,w,h);

  const glass=ctx.createLinearGradient(
    0,0,w,h
  );

  glass.addColorStop(
    0,"rgba(20,85,116,.32)"
  );

  glass.addColorStop(
    .5,"rgba(3,18,30,.88)"
  );

  glass.addColorStop(
    1,"rgba(12,52,73,.32)"
  );

  ctx.fillStyle=glass;
  ctx.fillRect(0,0,w,h);

  // Subtle technical grid.

  ctx.strokeStyle="rgba(90,200,235,.09)";
  ctx.lineWidth=1;

  for(let x=0;x<w;x+=32){
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,h);
    ctx.stroke();
  }

  for(let y=0;y<h;y+=32){
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(w,y);
    ctx.stroke();
  }

  // Minimal optical frame.

  ctx.strokeStyle="#69bfdc";
  ctx.lineWidth=2;

  ctx.strokeRect(4,4,w-8,h-8);

  ctx.fillStyle="#d5f4ff";
  ctx.fillRect(4,4,48,5);
  ctx.fillRect(4,4,5,28);

  ctx.fillStyle="#ed4560";
  ctx.fillRect(w-52,h-9,48,5);

  // Technical heading.

  ctx.fillStyle="#a5ddeb";
  ctx.font="500 24px monospace";

  ctx.fillText(
    definition.title,28,42
  );

  ctx.fillStyle="#65dfff";
  ctx.font="18px monospace";

  ctx.fillText("LIVE",w-85,42);

  ctx.strokeStyle="#69bfdc66";
  ctx.beginPath();
  ctx.moveTo(28,58);
  ctx.lineTo(w-28,58);
  ctx.stroke();

  // Actual measured value.

  ctx.fillStyle="#effbff";
  ctx.font="500 68px monospace";

  const value=definition.value();

  ctx.fillText(value,28,142);

  ctx.fillStyle="#83c9e4";
  ctx.font="20px monospace";

  ctx.fillText(
    definition.unit,28,172
  );

  // Historical data visualization.

  const samples=definition.history();

  const left=30;
  const right=w-30;
  const top=200;
  const bottom=h-58;

  if(samples.length>1){
    const max=Math.max(1,...samples);

    ctx.strokeStyle="#65dfff22";

    for(let i=0;i<4;i++){
      const y=top+(bottom-top)*i/3;

      ctx.beginPath();
      ctx.moveTo(left,y);
      ctx.lineTo(right,y);
      ctx.stroke();
    }

    ctx.beginPath();

    samples.forEach((sample,index)=>{
      const x=left+
        index/(samples.length-1)*
        (right-left);

      const y=bottom-
        Math.max(0,sample)/max*
        (bottom-top);

      if(index===0)ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    });

    ctx.strokeStyle="#8ceaff";
    ctx.lineWidth=3;
    ctx.stroke();

  }else{
    ctx.fillStyle="#9acddd";
    ctx.font="18px monospace";

    ctx.fillText(
      definition===liveDisplayDefinitions[1]
        ?"AWAITING MEASUREMENT"
        :"STATUS MONITOR",
      left,244
    );
  }

  ctx.fillStyle="#a7d5e5";
  ctx.font="17px monospace";

  ctx.fillText(
    definition.detail(),28,h-22
  );

  texture.needsUpdate=true;
}

// Sample actual frame timing.

let metricLastFrame=0;
let metricLastUpdate=0;
let metricFrameCount=0;
let metricFrameTotal=0;

function updateEnvironmentMetrics(now){
  requestAnimationFrame(
    updateEnvironmentMetrics
  );

  if(document.hidden){
    metricLastFrame=0;
    metricLastUpdate=0;
    metricFrameCount=0;
    metricFrameTotal=0;
    return;
  }

  if(metricLastFrame){
    metricFrameTotal+=now-metricLastFrame;
    metricFrameCount++;
  }

  metricLastFrame=now;

  if(!metricLastUpdate){
    metricLastUpdate=now;
    return;
  }

  if(now-metricLastUpdate<500)return;

  if(metricFrameCount){
    liveMetrics.frameTime=
      metricFrameTotal/metricFrameCount;

    liveMetrics.fps=
      1000/liveMetrics.frameTime;
  }

  metricFrameCount=0;
  metricFrameTotal=0;
  metricLastUpdate=now;

  recordMetric(
    liveMetrics.frameSamples,
    liveMetrics.fps
  );

  recordMetric(
    liveMetrics.voiceSamples,
    Number(chamberState.level)||0
  );

  recordMetric(
    liveMetrics.workspaceSamples,
    activeScreens.size
  );

  recordMetric(
    liveMetrics.drawSamples,
    renderer.info.render.calls
  );

  if(chamberState.latency!=null &&
     chamberState.latency!==liveMetrics.lastLatency){

    liveMetrics.lastLatency=
      chamberState.latency;

    recordMetric(
      liveMetrics.latencySamples,
      Number(chamberState.latency)
    );
  }

  for(const display of functionalDisplays){
    drawLiveDisplay(display);
  }
}

for(const display of functionalDisplays){
  drawLiveDisplay(display);
}

requestAnimationFrame(
  updateEnvironmentMetrics
);

// Borderless celestial navigation.

for(const button of planetaryDock.querySelectorAll(
  ".spatial-planet"
)){
  button.setAttribute(
    "aria-pressed","false"
  );

  button.addEventListener("click",()=>{
    for(const other of planetaryDock.querySelectorAll(
      ".spatial-planet"
    )){
      other.setAttribute(
        "aria-pressed",
        String(other===button)
      );
    }
  });
}



// DMN_INTERACTIVE_ENVIRONMENT

const secondaryWindows=[];

const secondaryRaycaster=new THREE.Raycaster();

const secondaryPointer=new THREE.Vector2();

const displayLookup=new Map();

const secondaryPosition=new THREE.Vector3();

const secondaryScale=new THREE.Vector3();

const secondaryRotation=new THREE.Quaternion();

const frontRotation=new THREE.Quaternion();

const secondaryTitles=[
  "Rendering performance",
  "Neural response history",
  "Voice activity history",
  "Workspace activity",
  "Network connection",
  "Session uptime",
  "Graphics pipeline",
  "Intelligence state",
  "Frame-rate monitor",
  "AI response monitor",
  "Neural status monitor",
  "Audio signal monitor",
  "Network status monitor"
];

functionalDisplays.forEach((display,index)=>{
  const element=document.createElement("section");

  element.className=
    "screen optical-hologram secondary-hologram";

  element.setAttribute(
    "aria-label",
    secondaryTitles[index]||
      display.definition.title
  );

  const header=document.createElement("header");

  const identifier=document.createElement("span");

  identifier.textContent=
    "DMN / "+String(index+7).padStart(2,"0");

  const focusButton=document.createElement("button");

  focusButton.type="button";

  focusButton.className="focus-trigger";

  focusButton.textContent="RELEASE";

  header.append(identifier,focusButton);

  const heading=document.createElement("h2");

  heading.textContent=
    secondaryTitles[index]||
    display.definition.title;

  const canvas=document.createElement("canvas");

  canvas.className="secondary-live-graph";

  canvas.width=display.canvas.width;
  canvas.height=display.canvas.height;

  canvas.setAttribute(
    "aria-label",
    display.definition.title+" live visualization"
  );

  const reading=document.createElement("div");

  reading.className="secondary-reading";

  const value=document.createElement("strong");

  const unit=document.createElement("span");

  unit.textContent=display.definition.unit;

  reading.append(value,unit);

  const detail=document.createElement("p");

  detail.className="secondary-detail";

  element.append(
    header,heading,reading,canvas,detail
  );

  const object=new CSS3DObject(element);

  holograms.add(object);

  const home=display.mesh.getWorldPosition(
    new THREE.Vector3()
  );

  display.mesh.getWorldQuaternion(
    secondaryRotation
  );

  object.position.copy(home);

  object.quaternion.copy(secondaryRotation);

  object.visible=false;

  const panel={
    object,
    element,
    home:home.clone(),
    target:home.clone(),
    rotation:object.rotation.clone(),
    homeScale:1,
    workspaceScale:1,
    secondary:true,
    display,
    canvas,
    value,
    detail
  };

  secondaryWindows.push(panel);

  displayLookup.set(display.mesh,panel);

  registerLivingWindow(panel);

  focusButton.addEventListener("click",event=>{
    event.stopPropagation();

    focus(panel);
  });

  // Clicking the active screen itself does not
  // close it while reading or using its controls.

  element.addEventListener("click",event=>{
    event.stopPropagation();
  });
});

// Use the existing vertical workspace for
// both primary and environmental displays.

const arrangePrimaryWorkspace=arrangeScreens;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
arrangeScreens=function(){
  arrangePrimaryWorkspace();

  const active=[...activeScreens];

  const count=active.length;

  const distance=Math.max(
    1350,1350/(camera.aspect/1.5)
  )*cameraZoom;

  const depth=400;

  const height=2*Math.tan(
    THREE.MathUtils.degToRad(camera.fov/2)
  )*(distance-depth);

  const width=height*camera.aspect;

  const available=height*.76;

  const gap=available*.035;

  const slot=(
    available-gap*(count-1)
  )/Math.max(1,count);

  for(const panel of secondaryWindows){
    const index=active.indexOf(panel);

    const isActive=index!==-1;

    const state=windowStates.get(panel);

    panel.element.classList.toggle(
      "active",isActive
    );

    panel.object.visible=
      isActive&&!state.minimized;

    panel.display.mesh.visible=
      !isActive&&!state.minimized;

    if(!isActive){
      panel.target.copy(panel.home);

      panel.object.position.copy(panel.home);

      continue;
    }

    panel.target.set(
      0,
      -35+((count-1)/2-index)*(slot+gap),
      depth
    );

    const w=Math.max(
      1,panel.element.offsetWidth
    );

    const h=Math.max(
      1,panel.element.offsetHeight
    );

    panel.workspaceScale=Math.min(
      1.5,slot/h,width*.40/w
    );
  }
};

// Make every physical display selectable.

function findEnvironmentalDisplay(event){
  if(event.target.closest?.(
    ".screen,button,input,a,.living-controls,.living-dock"
  )){
    return null;
  }

  secondaryPointer.set(
    event.clientX/innerWidth*2-1,
    -(event.clientY/Math.max(1,room.clientHeight))*2+1
  );

  secondaryRaycaster.setFromCamera(
    secondaryPointer,camera
  );

  const visibleMeshes=functionalDisplays
    .map(display=>display.mesh)
    .filter(mesh=>mesh.visible);

  const hits=secondaryRaycaster.intersectObjects(
    visibleMeshes,false
  );

  return hits.length
    ?displayLookup.get(hits[0].object)
    :null;
}

const environmentalHint=document.createElement("div");

environmentalHint.className="environmental-hint";

environmentalHint.hidden=true;

document.body.appendChild(environmentalHint);

window.addEventListener("pointermove",event=>{
  const panel=findEnvironmentalDisplay(event);

  environmentalHint.hidden=!panel;

  if(!panel){
    document.body.classList.remove(
      "environmental-hover"
    );

    return;
  }

  document.body.classList.add(
    "environmental-hover"
  );

  environmentalHint.textContent=
    "OPEN / "+
    panel.element.querySelector("h2").textContent;

  environmentalHint.style.left=
    Math.min(event.clientX+15,innerWidth-250)+"px";

  environmentalHint.style.top=
    Math.min(event.clientY+15,innerHeight-45)+"px";
});

window.addEventListener("click",event=>{
  const panel=findEnvironmentalDisplay(event);

  if(!panel)return;

  environmentalHint.hidden=true;

  focus(panel);
});

// Keyboard-accessible directory for all
// environmental displays.

const directory=document.createElement("div");

directory.className="environment-directory";

const directoryToggle=document.createElement("button");

directoryToggle.type="button";

directoryToggle.textContent="SYSTEM DISPLAYS";

directoryToggle.setAttribute(
  "aria-expanded","false"
);

const directoryList=document.createElement("div");

directoryList.className="environment-directory-list";

directoryList.hidden=true;

directoryToggle.addEventListener("click",()=>{
  directoryList.hidden=!directoryList.hidden;

  directoryToggle.setAttribute(
    "aria-expanded",
    String(!directoryList.hidden)
  );
});

for(const panel of secondaryWindows){
  const button=document.createElement("button");

  button.type="button";

  button.textContent=
    panel.element.querySelector("h2").textContent;

  button.addEventListener("click",()=>{
    const state=windowStates.get(panel);

    if(state.minimized){
      restoreLivingPanel(panel,state);
    }else if(!activeScreens.has(panel)){
      focus(panel);
    }

    directoryList.hidden=true;

    directoryToggle.setAttribute(
      "aria-expanded","false"
    );
  });

  directoryList.appendChild(button);
}

directory.append(directoryToggle,directoryList);

document.body.appendChild(directory);

// Animate secondary windows independently.
// The original six retain their existing loop.

let secondaryLastFrame=performance.now();

let secondaryLastData=0;

function updateSecondaryWindows(now){
  requestAnimationFrame(
    updateSecondaryWindows
  );

  const dt=Math.min(
    .05,(now-secondaryLastFrame)/1000
  );

  secondaryLastFrame=now;

  if(document.hidden)return;

  const blend=reduced
    ?1:1-Math.exp(-dt*5);

  const refresh=now-secondaryLastData>500;

  if(refresh)secondaryLastData=now;

  for(const panel of secondaryWindows){
    const state=windowStates.get(panel);

    const active=activeScreens.has(panel);

    panel.object.visible=
      active&&!state.minimized;

    panel.display.mesh.visible=
      !active&&!state.minimized;

    if(!panel.object.visible)continue;

    secondaryPosition.copy(panel.target)
      .add(state.offset);

    panel.object.position.lerp(
      secondaryPosition,blend
    );

    panel.object.quaternion.slerp(
      frontRotation,blend
    );

    secondaryScale.setScalar(
      panel.workspaceScale*state.zoom
    );

    panel.object.scale.lerp(
      secondaryScale,blend
    );

    if(refresh){
      const ctx=panel.canvas.getContext("2d");

      ctx.clearRect(
        0,0,panel.canvas.width,
        panel.canvas.height
      );

      ctx.drawImage(
        panel.display.canvas,0,0
      );

      panel.value.textContent=
        panel.display.definition.value();

      panel.detail.textContent=
        panel.display.definition.detail();
    }
  }
}

arrangeScreens();

requestAnimationFrame(
  updateSecondaryWindows
);



// DMN_PLANETARY_OBSERVATION

const observationWindows=new Map();

function createObservationWindow(planet){
  const element=document.createElement("section");

  element.className=
    "screen optical-hologram observation-window";

  const header=document.createElement("header");

  const identifier=document.createElement("span");

  identifier.textContent="DMN / OPTICAL";

  const release=document.createElement("button");

  release.type="button";
  release.className="focus-trigger";
  release.textContent="RELEASE";

  header.append(identifier,release);

  const heading=document.createElement("h2");

  heading.textContent=
    planet.toUpperCase()+" / OBSERVATION";

  const host=document.createElement("div");

  host.className="observation-react-host";

  element.append(header,heading,host);

  const object=new CSS3DObject(element);

  holograms.add(object);

  const home=panels[5].home.clone();

  object.position.copy(home);

  object.visible=false;

  const panel={
    object,
    element,
    home,
    target:home.clone(),
    rotation:new THREE.Euler(),
    homeScale:1,
    workspaceScale:1,
    observation:true,
    planet,
    host,
    reactRoot:null
  };

  registerLivingWindow(panel);

  release.addEventListener("click",event=>{
    event.stopPropagation();
    focus(panel);
  });

  element.addEventListener("click",event=>{
    event.stopPropagation();
  });

  // Keep camera gestures inside the viewer.

  host.addEventListener("wheel",event=>{
    event.stopPropagation();
  });

  host.addEventListener("pointerdown",event=>{
    event.stopPropagation();
  });

  host.addEventListener("pointermove",event=>{
    event.stopPropagation();
  });

  observationWindows.set(planet,panel);

  return panel;
}

function openPlanetObservation(planet){
  if(planet==="horizon"){
    const url=new URL("/",location.origin);

    url.searchParams.set("world","horizon");

    window.open(
      url.href,"_blank","noopener,noreferrer"
    );

    return;
  }

  if(![
    "inkfall","aetheris","moonfall",
    "arcadia","equinox"
  ].includes(planet))return;

  const panel=observationWindows.get(planet)||
    createObservationWindow(planet);

  const state=windowStates.get(panel);

  if(state.minimized){
    restoreLivingPanel(panel,state);
  }else if(!activeScreens.has(panel)){
    focus(panel);
  }
}

for(const button of planetaryDock.querySelectorAll(
  ".spatial-planet"
)){
  const planet=button.textContent.trim()
    .toLowerCase();

  button.addEventListener("click",event=>{
    event.stopPropagation();

    openPlanetObservation(planet);
  });
}

// Extend the existing vertical workspace.

const arrangeBeforeObservation=arrangeScreens;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
arrangeScreens=function(){
  arrangeBeforeObservation();

  const active=[...activeScreens];

  const count=active.length;

  const distance=Math.max(
    1350,1350/(camera.aspect/1.5)
  )*cameraZoom;

  const depth=400;

  const height=2*Math.tan(
    THREE.MathUtils.degToRad(camera.fov/2)
  )*(distance-depth);

  const width=height*camera.aspect;

  const available=height*.76;

  const gap=available*.035;

  const slot=(
    available-gap*(count-1)
  )/Math.max(1,count);

  for(const panel of observationWindows.values()){
    const index=active.indexOf(panel);

    const state=windowStates.get(panel);

    const visible=index!==-1&&!state.minimized;

    panel.object.visible=visible;

    panel.element.classList.toggle(
      "active",visible
    );

    if(!visible)continue;

    panel.target.set(
      0,
      -35+((count-1)/2-index)*(slot+gap),
      depth
    );

    const w=Math.max(
      1,panel.element.offsetWidth
    );

    const h=Math.max(
      1,panel.element.offsetHeight
    );

    panel.workspaceScale=Math.min(
      1.4,
      slot/h,
      width*.48/w
    );
  }
};

const observationPosition=new THREE.Vector3();

const observationScale=new THREE.Vector3();

const observationRotation=new THREE.Quaternion();

let observationLastFrame=performance.now();

function updateObservationWindows(now){
  requestAnimationFrame(
    updateObservationWindows
  );

  const dt=Math.min(
    .05,(now-observationLastFrame)/1000
  );

  observationLastFrame=now;

  const blend=reduced
    ?1:1-Math.exp(-dt*5);

  for(const panel of observationWindows.values()){
    const state=windowStates.get(panel);

    const visible=
      activeScreens.has(panel)&&
      !state.minimized;

    panel.object.visible=visible;

    // Mount only visible cameras to conserve GPU
    // resources and stop closed camera rendering.

    if(visible&&!panel.reactRoot&&!panel.dmnObservationLoading&&!panel.dmnObservationFailed){
      panel.dmnObservationLoading=true;
      panel.host.setAttribute("aria-busy","true");

      dmnLoadObservation().then(runtime=>{
        const current=windowStates.get(panel);

        if(!activeScreens.has(panel)||
           current?.minimized||
           panel.reactRoot||
           !panel.host.isConnected)return;

        panel.host.replaceChildren();

        panel.reactRoot=runtime.createRoot(panel.host);

        panel.reactRoot.render(
          runtime.React.createElement(
            runtime.PlanetObservation,
            {
              planet:panel.planet,
              motionOn:!reduced
            }
          )
        );
      }).catch(error=>{
        console.error("Observation loading failed",error);

        if(activeScreens.has(panel)){
          panel.host.textContent=
            "Optical link unavailable. Close and reopen to retry.";
        }

        panel.dmnObservationFailed=true;
      }).finally(()=>{
        panel.dmnObservationLoading=false;
        panel.host.removeAttribute("aria-busy");
      });
    }

    if(!visible&&panel.reactRoot){
      panel.reactRoot.unmount();
      panel.reactRoot=null;
    }

    if(!visible){
      panel.dmnObservationFailed=false;
      continue;
    }

    observationPosition.copy(
      panel.target
    ).add(state.offset);

    panel.object.position.lerp(
      observationPosition,blend
    );

    observationScale.setScalar(
      panel.workspaceScale*state.zoom
    );

    panel.object.scale.lerp(
      observationScale,blend
    );

    panel.object.quaternion.slerp(
      observationRotation,blend
    );
  }
}

requestAnimationFrame(
  updateObservationWindows
);



// DMN_UNIVERSAL_RESIZE

const universalResizeStates=new Map();

let maximizedPanel=null;







function allResizablePanels(){
  return [
    ...panels,
    ...secondaryWindows,
    ...observationWindows.values()
  ];
}

function resizeState(panel){
  if(!universalResizeStates.has(panel)){
    universalResizeStates.set(panel,{
      factor:1,
      previous:1,
      installed:false
    });
  }

  return universalResizeStates.get(panel);
}

function changePanelSize(panel,factor){
  const state=resizeState(panel);

  if(maximizedPanel===panel){
    maximizedPanel=null;
  }

  state.factor=THREE.MathUtils.clamp(
    factor,.35,4
  );

  updateResizeLabel(panel);
}

function updateResizeLabel(panel){
  const state=resizeState(panel);

  const label=panel.element.querySelector(
    ".universal-size-label"
  );

  if(label){
    label.textContent=maximizedPanel===panel
      ?"MAX"
      :Math.round(state.factor*100)+"%";
  }
}

function maximizePanel(panel){
  const state=resizeState(panel);

  if(maximizedPanel===panel){
    maximizedPanel=null;

    state.factor=state.previous;
  }else{
    if(maximizedPanel){
      const previous=maximizedPanel;

      maximizedPanel=null;

      updateResizeLabel(previous);
    }

    state.previous=state.factor;

    if(!activeScreens.has(panel)){
      focus(panel);
    }

    maximizedPanel=panel;
  }

  updateResizeLabel(panel);
}

function installUniversalResize(panel){
  const state=resizeState(panel);

  if(state.installed)return;

  const element=panel.element;

  const header=element.querySelector("header");

  if(!header)return;

  state.installed=true;

  // Dedicated universal controls.

  const tools=document.createElement("div");

  tools.className="universal-resize-tools";

  function control(text,title,action){
    const button=document.createElement("button");

    button.type="button";

    button.textContent=text;

    button.title=title;

    button.setAttribute("aria-label",title);

    button.addEventListener("pointerdown",e=>{
      e.stopPropagation();
    });

    button.addEventListener("click",e=>{
      e.preventDefault();
      e.stopPropagation();

      action();
    });

    return button;
  }

  const label=document.createElement("span");

  label.className="universal-size-label";

  label.textContent="100%";

  tools.append(
    control("−","Shrink panel",()=>{
      changePanelSize(panel,state.factor/1.2);
    }),

    label,

    control("+","Enlarge panel",()=>{
      changePanelSize(panel,state.factor*1.2);
    }),

    control("⛶","Maximize or restore panel",()=>{
      maximizePanel(panel);
    }),

    control("↺","Reset panel size",()=>{
      if(maximizedPanel===panel){
        maximizedPanel=null;
      }

      changePanelSize(panel,1);
    })
  );

  header.appendChild(tools);

  // Continuous corner resizing.

  const handle=document.createElement("button");

  handle.type="button";

  handle.className="universal-resize-handle";

  handle.title="Drag to resize panel";

  handle.setAttribute(
    "aria-label","Drag to resize panel"
  );

  element.appendChild(handle);

  let gesture=null;

  handle.addEventListener("pointerdown",e=>{
    e.preventDefault();
    e.stopPropagation();

    if(maximizedPanel===panel){
      maximizePanel(panel);
    }

    const rect=element.getBoundingClientRect();

    gesture={
      x:e.clientX,
      y:e.clientY,
      width:Math.max(80,rect.width),
      height:Math.max(80,rect.height),
      factor:state.factor
    };

    handle.setPointerCapture(e.pointerId);
  });

  handle.addEventListener("pointermove",e=>{
    if(!gesture)return;

    e.preventDefault();
    e.stopPropagation();

    const dx=e.clientX-gesture.x;
    const dy=e.clientY-gesture.y;

    const ratio=1+(
      dx/gesture.width+
      dy/gesture.height
    )*.5;

    changePanelSize(
      panel,
      gesture.factor*ratio
    );
  });

  function endResize(e){
    gesture=null;
    e.stopPropagation();
  }

  handle.addEventListener("pointerup",endResize);

  handle.addEventListener(
    "pointercancel",endResize
  );

  handle.addEventListener("click",e=>{
    e.stopPropagation();
  });

  handle.addEventListener("keydown",e=>{
    if(!["ArrowUp","ArrowDown",
         "ArrowLeft","ArrowRight"].includes(e.key)){
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    changePanelSize(
      panel,
      state.factor*(
        ["ArrowUp","ArrowRight"].includes(e.key)
        ?1.1:.9
      )
    );
  });
}


// DMN_SPATIAL_ENGINE

const originalHologramRender=css.render.bind(css);

const spatialMotion=new Map();

const spatialForward=new THREE.Vector3();
const spatialRight=new THREE.Vector3();
const spatialUp=new THREE.Vector3();

const spatialPosition=new THREE.Vector3();

let spatialLastTime=performance.now();

const spatialClamp=THREE.MathUtils.clamp;

function spatialLayout(active,width,height){

  const result=new Map();

  const count=active.length;

  if(!count)return result;

  const weight=p=>resizeState(p).factor;

  const W=width*.72;
  const H=height*.76;
  const gap=width*.025;

  if(count===1){

    const p=active[0];
    const f=weight(p);

    result.set(p,{
      x:-width*.025,
      y:height*.025,
      width:Math.min(W,width*.49*f),
      height:Math.min(H,height*.62*f),
      depth:760
    });

    return result;
  }

  // Stable identities: resizing never swaps
  // the positions of existing windows.

  const first=active[0];
  const rest=active.slice(1);

  const remainingWeight=rest.reduce(
    (sum,p)=>sum+weight(p),0
  );

  const ratio=spatialClamp(
    weight(first)/
    (weight(first)+remainingWeight),
    .24,.76
  );

  const leftWidth=(W-gap)*ratio;
  const rightWidth=W-gap-leftWidth;

  const leftX=-W/2+leftWidth/2;
  const rightX=W/2-rightWidth/2;

  result.set(first,{
    x:leftX,
    y:height*.035,
    width:leftWidth,
    height:H*.94,
    depth:760
  });

  if(count===2){

    result.set(rest[0],{
      x:rightX,
      y:-height*.045,
      width:rightWidth,
      height:H*.88,
      depth:840
    });

    return result;
  }

  const verticalGap=height*.035;

  const availableHeight=H-verticalGap;

  const split=spatialClamp(
    weight(rest[0])/
    (weight(rest[0])+weight(rest[1])),
    .22,.78
  );

  const upperHeight=availableHeight*split;
  const lowerHeight=availableHeight-upperHeight;

  result.set(rest[0],{
    x:rightX,
    y:H/2-upperHeight/2,
    width:rightWidth,
    height:upperHeight,
    depth:820
  });

  result.set(rest[1],{
    x:rightX,
    y:-H/2+lowerHeight/2,
    width:rightWidth,
    height:lowerHeight,
    depth:880
  });

  return result;
}

function spatialPlace(panel,slot,cam,blend){

  const object=panel.object;

  const w=Math.max(1,panel.element.offsetWidth);
  const h=Math.max(1,panel.element.offsetHeight);

  const targetScale=Math.min(
    slot.width/w,
    slot.height/h
  );

  const target={
    x:slot.x,
    y:slot.y,
    scale:targetScale,
    depth:slot.depth||850
  };

  let current=spatialMotion.get(panel);

  if(!current){
    current={...target};
    spatialMotion.set(panel,current);
  }

  // Smooth movement and resizing.
  // Interpolate in projected space.

  for(const key of ["x","y","scale","depth"]){
    current[key]+=
      (target[key]-current[key])*blend;
  }

  const perspective=current.depth/850;

  spatialPosition.copy(cam.position)
    .addScaledVector(
      spatialForward,current.depth
    )
    .addScaledVector(
      spatialRight,current.x*perspective
    )
    .addScaledVector(
      spatialUp,current.y*perspective
    );

  object.position.copy(spatialPosition);

  object.quaternion.copy(cam.quaternion);

  object.scale.setScalar(
    current.scale*perspective
  );
}

function spatialActivate(panel){

  if(!panel)return;

  const state=windowStates.get(panel);

  if(state?.minimized){
    restoreLivingPanel(panel,state);
  }else if(!activeScreens.has(panel)){
    focus(panel);
  }
}

function spatialTitle(panel){
  return panel.element.querySelector("h2")
    ?.textContent.trim()||"System display";
}

const spatialOriginalFocus=focus;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
focus=function(panel){

  const wasActive=activeScreens.has(panel);

  if(maximizedPanel!==panel){
    maximizedPanel=null;
  }

  spatialOriginalFocus(panel);

  if(panel&&!wasActive&&activeScreens.has(panel)){

    panel.element.classList.remove(
      "spatial-materializing"
    );

    if(!reduced){

      requestAnimationFrame(()=>{
        panel.element.classList.add(
          "spatial-materializing"
        );
      });
    }
  }

  for(const p of allResizablePanels()){
    updateResizeLabel(p);
  }
};

css.render=function(renderScene,cam){

  const now=performance.now();

  const dt=Math.min(
    .05,(now-spatialLastTime)/1000
  );

  spatialLastTime=now;

  const blend=reduced
    ?1:1-Math.exp(-dt*14);

  const registered=allResizablePanels();

  for(const p of registered){
    installUniversalResize(p);
  }

  const active=[...activeScreens].filter(
    p=>p.object.visible&&
      !windowStates.get(p)?.minimized
  );

  if(maximizedPanel&&
     !active.includes(maximizedPanel)){
    maximizedPanel=null;
  }

  const height=2*Math.tan(
    THREE.MathUtils.degToRad(cam.fov/2)
  )*850;

  const width=height*cam.aspect;

  cam.getWorldDirection(spatialForward);

  spatialRight.set(1,0,0)
    .applyQuaternion(cam.quaternion);

  spatialUp.set(0,1,0)
    .applyQuaternion(cam.quaternion);

  const layout=spatialLayout(
    active,width,height
  );

  const foreground=maximizedPanel
    ?[maximizedPanel]:active;

  const parked=registered.filter(
    p=>p.object.visible&&
    !foreground.includes(p)
  );

  const saved=[];

  for(const panel of registered){

    const object=panel.object;

    if(!object.visible){
      spatialMotion.delete(panel);
      continue;
    }

    saved.push({
      object,
      position:object.position.clone(),
      scale:object.scale.clone(),
      quaternion:object.quaternion.clone()
    });

    let slot;

    if(panel===maximizedPanel){

      slot={
        x:0,y:0,
        width:width*.76,
        height:height*.82,
        depth:720
      };

    }else if(
      foreground.includes(panel)
    ){

      slot=layout.get(panel);

    }else{

      const index=parked.indexOf(panel);

      const side=index%2===0?-1:1;

      const row=Math.floor(index/2);

      const rows=Math.max(
        1,Math.ceil(parked.length/2)
      );

      const spacing=height*.60/rows;

      slot={
        x:side*width*.435,
        y:height*.18-(row+.5)*spacing,
        width:width*.135,
        height:spacing*.72,
        depth:1080+row*65
      };
    }

    spatialPlace(
      panel,slot,cam,blend
    );

    panel.element.classList.toggle(
      "smart-foreground",
      foreground.includes(panel)
    );

    panel.element.classList.toggle(
      "smart-maximized",
      panel===maximizedPanel
    );

    panel.element.classList.toggle(
      "spatial-peripheral",
      !foreground.includes(panel)
    );
  }

  try{
    originalHologramRender(
      renderScene,cam
    );
  }finally{

    for(const item of saved){

      item.object.position.copy(
        item.position
      );

      item.object.scale.copy(
        item.scale
      );

      item.object.quaternion.copy(
        item.quaternion
      );
    }
  }
};

// Unified workspace command interface.
// Only explicit, recognized local commands.

function executeSpatialCommand(input){

  const text=input.toLowerCase()
    .trim().replace(/[.!?]+$/,"");

  const planets=[
    "inkfall","aetheris","moonfall",
    "arcadia","equinox"
  ];

  const open=text.match(
    /^(?:open|show|show me|focus|display)\s+(.+)$/
  );

  if(open){

    const name=open[1];

    if(planets.includes(name)){
      openPlanetObservation(name);
      return "Opening "+name+" observation.";
    }

    const panel=allResizablePanels().find(
      p=>spatialTitle(p).toLowerCase()===name
    );

    if(panel){
      spatialActivate(panel);
      return "Opening "+spatialTitle(panel)+".";
    }
  }

  if(/^(clear workspace|restore view|close all)$/.test(text)){
    focus(null);
    return "Workspace cleared.";
  }

  const resize=text.match(
    /^(enlarge|shrink|maximize|reset size of)\s+(.+)$/
  );

  if(resize){

    const panel=allResizablePanels().find(
      p=>spatialTitle(p).toLowerCase()===resize[2]
    );

    if(!panel)return null;

    spatialActivate(panel);

    if(resize[1]==="maximize"){

      if(maximizedPanel!==panel){
        maximizePanel(panel);
      }

    }else{

      const factor=resizeState(panel).factor;

      changePanelSize(panel,
        resize[1]==="enlarge"?factor*1.5:
        resize[1]==="shrink"?factor/1.5:1
      );
    }

    return "Adjusted "+spatialTitle(panel)+".";
  }

  return null;
}


const readableDisplayLabels=new Map();

const labelLayer=document.createElement("div");

labelLayer.className="readable-display-layer";

document.body.appendChild(labelLayer);

function readableTitle(panel){
  return panel.element.querySelector("h2")
    ?.textContent.trim()||
    panel.element.getAttribute("aria-label")||
    "SYSTEM DISPLAY";
}

function updateReadableDisplayLabels(){
  requestAnimationFrame(
    updateReadableDisplayLabels
  );

  for(const panel of allResizablePanels()){
    let label=readableDisplayLabels.get(panel);

    if(!label){
      label=document.createElement("button");

      label.type="button";

      label.className="readable-display-label";

      label.textContent=readableTitle(panel);

      label.addEventListener("click",event=>{
        event.stopPropagation();

        if(!activeScreens.has(panel)){
          focus(panel);
        }
      });

      labelLayer.appendChild(label);

      readableDisplayLabels.set(panel,label);
    }

    const rect=panel.element.getBoundingClientRect();

    const visible=panel.object.visible&&
      !activeScreens.has(panel)&&
      rect.width>10&&rect.height>10&&
      rect.right>0&&rect.left<innerWidth&&
      rect.bottom>0&&rect.top<innerHeight;

    label.hidden=!visible;

    if(!visible)continue;

    label.style.left=THREE.MathUtils.clamp(
      rect.left+rect.width/2,
      90,innerWidth-90
    )+"px";

    label.style.top=Math.min(
      room.clientHeight-32,
      rect.bottom+5
    )+"px";
  }
}

requestAnimationFrame(
  updateReadableDisplayLabels
);



// DMN_GESTURE_RESIZE

const gesturePanels=new WeakSet();

let _gestureActive=null;

function fingerSpread(touches){
  const points=Array.from(touches);

  if(points.length<2)return 0;

  const center=points.reduce(
    (sum,p)=>({
      x:sum.x+p.clientX/points.length,
      y:sum.y+p.clientY/points.length
    }),
    {x:0,y:0}
  );

  return Math.sqrt(
    points.reduce(
      (sum,p)=>sum+
        (p.clientX-center.x)**2+
        (p.clientY-center.y)**2,
      0
    )/points.length
  );
}

function prepareGesturePanel(panel){
  if(!activeScreens.has(panel)){
    focus(panel);
  }

  if(maximizedPanel===panel){
    maximizedPanel=null;
  }
}

function applyGestureSize(panel,factor){
  const state=resizeState(panel);

  state.factor=THREE.MathUtils.clamp(
    factor,.35,4
  );

  updateResizeLabel(panel);

  panel.element.classList.add(
    "gesture-resizing"
  );
}

function finishGesture(panel){
  panel.element.classList.remove(
    "gesture-resizing"
  );

  _gestureActive=null;
}

function installPanelGestures(panel){
  const element=panel.element;

  if(gesturePanels.has(element))return;

  gesturePanels.add(element);

  let touchGesture=null;
  let nativeGesture=null;
  let wheelTimer=null;

  // Two, three or four finger pinch.

  element.addEventListener(
    "touchstart",event=>{

      if(event.touches.length<2)return;

      event.preventDefault();
      event.stopPropagation();

      prepareGesturePanel(panel);

      touchGesture={
        count:event.touches.length,
        spread:Math.max(
          10,fingerSpread(event.touches)
        ),
        factor:resizeState(panel).factor
      };

      _gestureActive=panel;

    },{passive:false,capture:true}
  );

  element.addEventListener(
    "touchmove",event=>{

      if(event.touches.length<2||
         !touchGesture)return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const spread=Math.max(
        10,fingerSpread(event.touches)
      );

      // Rebase when fingers are added or removed.

      if(touchGesture.count!==
         event.touches.length){

        touchGesture={
          count:event.touches.length,
          spread,
          factor:resizeState(panel).factor
        };
      }

      const ratio=spread/touchGesture.spread;

      applyGestureSize(
        panel,
        touchGesture.factor*
          Math.pow(ratio,1.35)
      );

    },{passive:false,capture:true}
  );

  function endTouch(event){
    if(event.touches.length>=2)return;

    touchGesture=null;

    finishGesture(panel);
  }

  element.addEventListener(
    "touchend",endTouch
  );

  element.addEventListener(
    "touchcancel",()=>{
      touchGesture=null;
      finishGesture(panel);
    }
  );

  // Chrome trackpad pinch and Ctrl + mouse wheel.

  element.addEventListener(
    "wheel",event=>{

      if(!event.ctrlKey&&!event.metaKey)return;

      event.preventDefault();
      event.stopImmediatePropagation();

      prepareGesturePanel(panel);

      const delta=event.deltaY*
        (event.deltaMode===1?16:
         event.deltaMode===2?innerHeight:1);

      const multiplier=Math.exp(
        -delta*.012
      );

      applyGestureSize(
        panel,
        resizeState(panel).factor*
          multiplier
      );

      clearTimeout(wheelTimer);

      wheelTimer=setTimeout(
        ()=>finishGesture(panel),180
      );

    },{passive:false,capture:true}
  );

  // Native Safari trackpad gesture support.

  element.addEventListener(
    "gesturestart",event=>{

      event.preventDefault();
      event.stopPropagation();

      prepareGesturePanel(panel);

      nativeGesture={
        factor:resizeState(panel).factor
      };

    },{passive:false}
  );

  element.addEventListener(
    "gesturechange",event=>{

      if(!nativeGesture)return;

      event.preventDefault();
      event.stopPropagation();

      applyGestureSize(
        panel,
        nativeGesture.factor*
          Math.pow(event.scale,1.35)
      );

    },{passive:false}
  );

  element.addEventListener(
    "gestureend",event=>{

      event.preventDefault();

      nativeGesture=null;

      finishGesture(panel);

    },{passive:false}
  );

  // Double-click the heading to maximize or restore.

  const heading=element.querySelector("h2");

  heading?.addEventListener(
    "dblclick",event=>{

      event.preventDefault();
      event.stopPropagation();

      maximizePanel(panel);
    }
  );
}

// Automatically support all current and future
// registered holographic panels.

function updateGestureRegistration(){

  for(const panel of allResizablePanels()){
    installPanelGestures(panel);
  }

  requestAnimationFrame(
    updateGestureRegistration
  );
}

updateGestureRegistration();



// DMN_PERMANENT_TRANSMISSION

const commandDock=document.createElement("aside");

commandDock.id="permanent-transmission";

commandDock.setAttribute(
  "aria-label","Permanent intelligence console"
);

commandDock.innerHTML=`
  <div class="command-dock-header">

    <span class="command-dock-title">
      <i></i>
      DMN / TRANSMISSION
    </span>

    <div class="command-dock-actions">

      <button type="button"
        id="command-directory">
        SYSTEMS
      </button>

      <button type="button"
        id="command-expand"
        aria-expanded="false">
        EXPAND
      </button>

    </div>

  </div>

  <div class="command-dock-content"></div>

  <div class="command-suggestions">

    <button type="button"
      data-command="Open Inkfall">
      INKFALL
    </button>

    <button type="button"
      data-command="Show GitHub telemetry">
      TELEMETRY
    </button>

    <button type="button"
      data-command="Show AI latency">
      AI LATENCY
    </button>

    <button type="button"
      data-command="Clear workspace">
      CLEAR
    </button>

  </div>

  <div class="command-system-list" hidden></div>
`;

document.body.appendChild(commandDock);

// Move the original functional elements.
// Preserve their existing event listeners,
// AI connection and microphone behavior.

commandDock.querySelector(
  ".command-dock-content"
).appendChild(terminal);

commandDock.querySelector(
  ".command-dock-actions"
).prepend(voiceSwitch);

const dockInput=terminal.querySelector(
  "#chamber-question"
);

dockInput.placeholder=
  "Ask intelligence or locate a hologram...";

// Keep the original floating Transmission
// panel as a shortcut to the permanent dock.

const transmissionShortcut=
  document.createElement("div");

transmissionShortcut.className=
  "transmission-shortcut";

transmissionShortcut.innerHTML=`
  <p>NEURAL CHANNEL CONNECTED</p>
  <p>Transmission is permanently accessible
     from the command console.</p>

  <button type="button">
    ACCESS INTELLIGENCE
  </button>
`;

transmission.appendChild(
  transmissionShortcut
);

transmissionShortcut.querySelector("button")
  .addEventListener("click",event=>{

    event.stopPropagation();

    dockInput.focus();

    commandDock.classList.add(
      "command-dock-highlight"
    );

    setTimeout(()=>{
      commandDock.classList.remove(
        "command-dock-highlight"
      );
    },700);
  });

const expandCommand=commandDock.querySelector(
  "#command-expand"
);

expandCommand.addEventListener("click",()=>{

  const expanded=commandDock.classList.toggle(
    "command-dock-expanded"
  );

  expandCommand.textContent=
    expanded?"COLLAPSE":"EXPAND";

  expandCommand.setAttribute(
    "aria-expanded",String(expanded)
  );
});

// Direct shortcuts use the same existing
// transmission form as typed commands.

commandDock.querySelectorAll("[data-command]")
  .forEach(button=>{

    button.addEventListener("click",()=>{

      if(chamberState.busy)return;

      dockInput.value=button.dataset.command;

      terminal.querySelector("form")
        .requestSubmit();
    });
  });

// Accessible directory for all known panels.

const commandSystemList=commandDock.querySelector(
  ".command-system-list"
);

const directoryButton=commandDock.querySelector(
  "#command-directory"
);

directoryButton.setAttribute(
  "aria-expanded","false"
);

directoryButton.addEventListener("click",()=>{

  const opening=commandSystemList.hidden;

  commandSystemList.hidden=!opening;

  directoryButton.setAttribute(
    "aria-expanded",String(opening)
  );

  if(!opening)return;

  commandSystemList.replaceChildren();

  const registered=allResizablePanels();

  for(const panel of registered){

    const button=document.createElement("button");

    button.type="button";

    button.textContent=
      panel.element.querySelector("h2")
        ?.textContent||"System display";

    button.addEventListener("click",()=>{

      const state=windowStates.get(panel);

      if(state?.minimized){
        restoreLivingPanel(panel,state);
      }else if(!activeScreens.has(panel)){
        focus(panel);
      }

      commandSystemList.hidden=true;

      directoryButton.setAttribute(
        "aria-expanded","false"
      );
    });

    commandSystemList.appendChild(button);
  }

  for(const planet of [
    "inkfall","aetheris","moonfall",
    "arcadia","equinox"
  ]){

    const button=document.createElement("button");

    button.type="button";

    button.textContent=
      planet.toUpperCase()+" / OBSERVATION";

    button.addEventListener("click",()=>{

      openPlanetObservation(planet);

      commandSystemList.hidden=true;

      directoryButton.setAttribute(
        "aria-expanded","false"
      );
    });

    commandSystemList.appendChild(button);
  }
});

// Keep the dock immediately above
// the actual camera control position.

function positionCommandDock(){

  const cameraControls=document.querySelector(
    "#camera-controls"
  );

  if(!cameraControls)return;

  const bounds=cameraControls
    .getBoundingClientRect();

  commandDock.style.bottom=
    Math.max(16,innerHeight-bounds.top+12)+"px";
}

window.addEventListener(
  "resize",positionCommandDock
);

if(typeof ResizeObserver!=="undefined"){

  const dockObserver=new ResizeObserver(
    positionCommandDock
  );

  dockObserver.observe(
    document.querySelector("#camera-controls")
  );
}

positionCommandDock();

// Keyboard access from anywhere in the room.

document.addEventListener("keydown",event=>{

  if((event.metaKey||event.ctrlKey)&&
     event.key.toLowerCase()==="k"){

    event.preventDefault();

    dockInput.focus();
  }
});



// DMN_ADAPTIVE_COMMAND_BAR

let _usableWorkspaceHeight=innerHeight;

let previousWorkspaceWidth=0;
let previousWorkspaceHeight=0;

// Compact response area by default.

commandDock.classList.remove(
  "command-dock-expanded"
);

expandCommand.textContent="EXPAND";

expandCommand.setAttribute(
  "aria-expanded","false"
);

// The bottom console is the permanent
// Transmission interface. Do not waste
// a foreground slot on its duplicate.

const permanentTransmissionPanel=panels[0];

activeScreens.delete(
  permanentTransmissionPanel
);

if(maximizedPanel===permanentTransmissionPanel){
  maximizedPanel=null;
}

permanentTransmissionPanel.object.visible=false;

const adaptiveOriginalFocus=focus;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
focus=function(panel){

  if(panel===permanentTransmissionPanel){

    dockInput.focus();

    return;
  }

  adaptiveOriginalFocus(panel);
};

selected=activeScreens.values().next().value||null;

arrangeScreens();

// Calculate the real available rendering area.
// Both WebGL and CSS3D share the same dimensions.

function updateAdaptiveWorkspace(){

  const dockBounds=
    commandDock.getBoundingClientRect();

  const width=innerWidth;

  const height=Math.max(
    1,Math.floor(dockBounds.top-12)
  );

  _usableWorkspaceHeight=height;

  if(
    width===previousWorkspaceWidth&&
    height===previousWorkspaceHeight
  )return;

  previousWorkspaceWidth=width;
  previousWorkspaceHeight=height;

  room.style.width=width+"px";
  room.style.height=height+"px";

  room.style.bottom="auto";
  room.style.overflow="hidden";

  camera.aspect=width/height;

  camera.updateProjectionMatrix();

  renderer.setSize(width,height);

  css.setSize(width,height);

  labelLayer.style.height=height+"px";
  labelLayer.style.bottom="auto";
  labelLayer.style.overflow="hidden";

  arrangeScreens();
}

// Update only when dimensions actually change.

let adaptiveResizePending=false;

function scheduleAdaptiveResize(){

  if(adaptiveResizePending)return;

  adaptiveResizePending=true;

  requestAnimationFrame(()=>{

    adaptiveResizePending=false;

    positionCommandDock();

    updateAdaptiveWorkspace();
  });
}

window.addEventListener(
  "resize",scheduleAdaptiveResize
);

const adaptiveDockObserver=new ResizeObserver(
  scheduleAdaptiveResize
);

adaptiveDockObserver.observe(commandDock);

adaptiveDockObserver.observe(controls);

// Maintain the reserved viewport even when
// the existing room resize handler runs.

window.addEventListener("resize",()=>{

  previousWorkspaceWidth=0;

  scheduleAdaptiveResize();
});

expandCommand.addEventListener(
  "click",scheduleAdaptiveResize
);

// Make the permanent console discoverable
// from the existing workspace directory.

commandDock.addEventListener("click",event=>{

  const button=event.target.closest(
    ".command-system-list button"
  );

  if(!button)return;

  if(
    button.textContent.trim().toLowerCase()
    ==="transmission"
  ){
    dockInput.focus();
  }
});

// Expand or collapse using the response header.

terminal.querySelector("#chamber-status")
  .addEventListener("dblclick",()=>{

    expandCommand.click();
  });

// Keep the latest response visible.

const adaptiveResponseObserver=
  new MutationObserver(()=>{

    responseBox.scrollTop=
      responseBox.scrollHeight;

    scheduleAdaptiveResize();
  });

adaptiveResponseObserver.observe(
  responseBox,{
    childList:true,
    characterData:true,
    subtree:true
  }
);

document.querySelector("#hint").textContent=
  "SPATIAL WORKSPACE / TRANSMISSION ALWAYS AVAILABLE";

scheduleAdaptiveResize();



// DMN_ATTENTION_ENGINE

let attentionPanel=null;

const attentionClamp=THREE.MathUtils.clamp;

function attentionLayout(active,width,height){

  const result=new Map();

  if(!active.length)return result;

  if(!active.includes(attentionPanel)){
    attentionPanel=active.at(-1);
  }

  const primary=attentionPanel;

  const supporting=active.filter(
    p=>p!==primary
  );

  const factor=p=>resizeState(p).factor;

  const W=width*.70;
  const H=height*.76;

  if(!supporting.length){

    result.set(primary,{
      x:0,
      y:0,
      width:Math.min(W,width*.56*factor(primary)),
      height:Math.min(H,height*.72*factor(primary)),
      depth:760
    });

    return result;
  }

  const gap=width*.025;

  const supportingWeight=
    supporting.reduce(
      (sum,p)=>sum+factor(p),0
    )/supporting.length;

  const share=attentionClamp(
    .64+.16*Math.log2(
      factor(primary)/supportingWeight
    ),
    .48,.78
  );

  const mainWidth=(W-gap)*share;

  const sideWidth=W-gap-mainWidth;

  const mainX=-W/2+mainWidth/2;

  const sideX=W/2-sideWidth/2;

  result.set(primary,{
    x:mainX,
    y:0,
    width:mainWidth,
    height:H,
    depth:760
  });

  if(supporting.length===1){

    result.set(supporting[0],{
      x:sideX,
      y:0,
      width:sideWidth,
      height:H*.85,
      depth:850
    });

  }else{

    const verticalGap=height*.035;

    const available=H-verticalGap;

    const ratio=attentionClamp(
      factor(supporting[0])/
      (
        factor(supporting[0])+
        factor(supporting[1])
      ),
      .30,.70
    );

    const upper=available*ratio;

    const lower=available-upper;

    result.set(supporting[0],{
      x:sideX,
      y:H/2-upper/2,
      width:sideWidth,
      height:upper,
      depth:840
    });

    result.set(supporting[1],{
      x:sideX,
      y:-H/2+lower/2,
      width:sideWidth,
      height:lower,
      depth:880
    });
  }

  return result;
}

// Use the installed spatial workspace engine.
// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
spatialLayout = attentionLayout;

function prioritizeHologram(panel){

  if(!panel||!activeScreens.has(panel))return;

  if(attentionPanel===panel)return;

  attentionPanel=panel;

  if(maximizedPanel!==panel){
    maximizedPanel=null;
  }

  for(const p of allResizablePanels()){

    p.element.classList.toggle(
      "attention-primary",
      p===attentionPanel
    );
  }

  arrangeScreens();
}

// Newly opened holograms automatically
// become the primary working surface.

const attentionOriginalFocus=focus;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
focus=function(panel){

  attentionOriginalFocus(panel);

  if(panel&&activeScreens.has(panel)){

    prioritizeHologram(panel);

  }else if(
    !activeScreens.has(attentionPanel)
  ){

    attentionPanel=null;

    prioritizeHologram(
      [...activeScreens].at(-1)
    );
  }

  for(const p of allResizablePanels()){

    p.element.classList.toggle(
      "attention-primary",
      p===attentionPanel&&activeScreens.has(p)
    );
  }
};

// Capture panel interaction before legacy
// click handlers can accidentally release it.

document.addEventListener("click",event=>{

  const target=event.target;

  if(!(target instanceof Element))return;

  const element=target.closest(".screen");

  if(!element)return;

  const panel=allResizablePanels().find(
    p=>p.element===element
  );

  if(!panel||!activeScreens.has(panel))return;

  // Preserve explicit controls and all
  // existing camera/form interactions.

  if(target.closest(
    ".focus-trigger,button,input,select,"+
    "textarea,a,label,[contenteditable],"+
    ".living-controls,.universal-resize-tools,"+
    ".universal-resize-handle"
  ))return;

  const interactive=target.closest(
    ".observation-viewport,canvas"
  );

  prioritizeHologram(panel);

  // Camera interaction must still work.

  if(interactive)return;

  // Ordinary active-panel clicks should
  // prioritize rather than toggle release.

  event.stopPropagation();

},true);

// Keyboard navigation and form interaction
// also establish the current attention.

document.addEventListener("focusin",event=>{

  const element=event.target.closest?.(".screen");

  if(!element)return;

  const panel=allResizablePanels().find(
    p=>p.element===element
  );

  if(panel&&activeScreens.has(panel)){
    prioritizeHologram(panel);
  }

});

// Camera surfaces and other interactive
// controls retain their original handlers.

document.addEventListener("pointerdown",event=>{

  if(event.pointerType==="touch")return;

  const target=event.target;

  if(!(target instanceof Element))return;

  if(target.closest(
    ".focus-trigger,button,"+
    ".universal-resize-tools,"+
    ".universal-resize-handle"
  ))return;

  const element=target.closest(".screen");

  if(!element)return;

  const panel=allResizablePanels().find(
    p=>p.element===element
  );

  if(panel&&activeScreens.has(panel)){
    prioritizeHologram(panel);
  }

},true);

document.querySelector("#hint").textContent=
  "ATTENTION WORKSPACE / SELECT ANY HOLOGRAM";



// DMN_SPATIAL_DISCOVERY

const discoveryLayer=document.createElement("div");

discoveryLayer.id="spatial-discovery";

document.body.appendChild(discoveryLayer);

const discoveryLabels=[];

const discoveryPoint=new THREE.Vector3();

const discoveryCameraPoint=new THREE.Vector3();

function openDiscoveryPanel(panel){

  const state=windowStates.get(panel);

  if(state?.minimized){

    restoreLivingPanel(panel,state);

  }else if(!activeScreens.has(panel)){

    focus(panel);

  }else if(typeof prioritizeHologram==="function"){

    prioritizeHologram(panel);
  }
}

functionalDisplays.forEach((display,_index)=>{

  const panel=displayLookup.get(display.mesh);

  if(!panel)return;

  const title=panel.element.querySelector("h2")
    ?.textContent.trim()||display.definition.title;

  const label=document.createElement("button");

  label.type="button";

  label.className="discovery-label";

  label.setAttribute(
    "aria-label","Open "+title
  );

  const name=document.createElement("span");

  name.className="discovery-name";

  name.textContent=title;

  const reading=document.createElement("strong");

  reading.className="discovery-reading";

  label.append(name,reading);

  discoveryLayer.appendChild(label);

  label.addEventListener("click",()=>{

    openDiscoveryPanel(panel);
  });

  label.addEventListener("pointerenter",()=>{

    display.mesh.material.opacity=1;
  });

  discoveryLabels.push({
    display,panel,label,reading,title
  });
});

// Improve the actual physical displays.

const discoveryOriginalCinematic=
  updateCinematicRoom;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
updateCinematicRoom=function(dt){

  discoveryOriginalCinematic(dt);

  for(const display of functionalDisplays){

    display.mesh.material.opacity=.94;
  }
};

// Readable system directory.

const discoveryDirectory=document.createElement("aside");

discoveryDirectory.id="discovery-directory";

discoveryDirectory.hidden=true;

discoveryDirectory.innerHTML=`
  <header>
    <span>DMN / INSTRUMENT INDEX</span>
    <button type="button"
      aria-label="Close instrument index">×</button>
  </header>
  <div class="discovery-directory-content"></div>
`;

document.body.appendChild(discoveryDirectory);

const discoveryDirectoryContent=
  discoveryDirectory.querySelector(
    ".discovery-directory-content"
  );

const discoveryDirectoryRows=[];

for(const item of discoveryLabels){

  const button=document.createElement("button");

  button.type="button";

  const name=document.createElement("span");

  name.textContent=item.title;

  const value=document.createElement("strong");

  button.append(name,value);

  button.addEventListener("click",()=>{

    openDiscoveryPanel(item.panel);

    discoveryDirectory.hidden=true;

    discoveryToggle.setAttribute(
      "aria-expanded","false"
    );
  });

  discoveryDirectoryContent.appendChild(button);

  discoveryDirectoryRows.push({
    item,value
  });
}

const discoveryToggle=document.createElement("button");

discoveryToggle.id="discovery-toggle";

discoveryToggle.type="button";

discoveryToggle.textContent="INSTRUMENT INDEX";

discoveryToggle.setAttribute(
  "aria-expanded","false"
);

document.body.appendChild(discoveryToggle);

discoveryToggle.addEventListener("click",()=>{

  discoveryDirectory.hidden=
    !discoveryDirectory.hidden;

  discoveryToggle.setAttribute(
    "aria-expanded",
    String(!discoveryDirectory.hidden)
  );
});

discoveryDirectory.querySelector("header button")
  .addEventListener("click",()=>{

    discoveryDirectory.hidden=true;

    discoveryToggle.setAttribute(
      "aria-expanded","false"
    );
  });

// Live readings are updated at a modest rate.

function discoveryReadout(display){

  const value=display.definition.value();

  if(value==null)return "—";

  const text=typeof value==="number"
    ?Number(value.toFixed(1)).toString()
    :String(value);

  return text+" "+(display.definition.unit||"");
}

function updateDiscoveryReadings(){

  if(document.hidden)return;

  for(const item of discoveryLabels){

    dmnSetText(item.reading,
      discoveryReadout(item.display));
  }

  for(const row of discoveryDirectoryRows){

    dmnSetText(row.value,
      discoveryReadout(row.item.display));
  }
}

updateDiscoveryReadings();

setInterval(updateDiscoveryReadings,500);

// Project instrument labels from their
// actual 3D positions into the viewport.

let discoveryLastUpdate=0;

function updateSpatialDiscovery(now){

  requestAnimationFrame(
    updateSpatialDiscovery
  );

  if(document.hidden)return;

  if(now-discoveryLastUpdate<50)return;

  discoveryLastUpdate=now;

  const bounds=room.getBoundingClientRect();

  const width=bounds.width;
  const height=bounds.height;

  if(width<1||height<1)return;

  camera.updateMatrixWorld();

  const occupied=[{
      left:bounds.left+width*.39,
      right:bounds.left+width*.61,
      top:bounds.top+height*.27,
      bottom:bounds.top+height*.76
    }];

  // Protect existing foreground windows
  // and top-level controls.

  for(const panel of allResizablePanels()){

    if(!panel.object.visible)continue;

    const r=panel.element.getBoundingClientRect();

    if(r.width>0&&r.height>0){

      occupied.push({
        left:r.left-6,
        right:r.right+6,
        top:r.top-6,
        bottom:r.bottom+6
      });
    }
  }

  for(const selector of [
    "#heading","#restore",
    "#immersion-controls",
    "#discovery-toggle","#camera-controls","#permanent-transmission"
  ]){

    const element=document.querySelector(selector);

    if(!element)continue;

    const r=element.getBoundingClientRect();

    occupied.push({
      left:r.left-8,
      right:r.right+8,
      top:r.top-8,
      bottom:r.bottom+8
    });
  }

  const intersects=(a,b)=>
    a.left<b.right&&a.right>b.left&&
    a.top<b.bottom&&a.bottom>b.top;

  for(const item of discoveryLabels){

    const {display,label,panel}=item;

    label.hidden=true;

    if(!display.mesh.visible||
       activeScreens.has(panel))continue;

    display.mesh.getWorldPosition(discoveryPoint);

    discoveryCameraPoint.copy(discoveryPoint)
      .applyMatrix4(camera.matrixWorldInverse);

    if(discoveryCameraPoint.z>=0)continue;

    discoveryPoint.project(camera);

    if(discoveryPoint.z<-1||
       discoveryPoint.z>1)continue;

    const x=bounds.left+
      (discoveryPoint.x+1)*width/2;

    const y=bounds.top+
      (1-discoveryPoint.y)*height/2;

    if(x<bounds.left||x>bounds.right||
       y<bounds.top||y>bounds.bottom)continue;

    const labelWidth=180;
    const labelHeight=118;

    const candidates=[
      [0,-59],[-195,-59],[195,-59],
      [0,65],[0,-185],
      [-195,65],[195,65]
    ];

    for(const [dx,dy] of candidates){

      const left=THREE.MathUtils.clamp(
        x+dx-labelWidth/2,
        bounds.left+10,
        bounds.right-labelWidth-10
      );

      const top=THREE.MathUtils.clamp(
        y+dy,
        bounds.top+115,
        Math.max(bounds.top+115,
          bounds.bottom-labelHeight-12)
      );

      const rect={
        left,
        top,
        right:left+labelWidth,
        bottom:top+labelHeight
      };

      if(occupied.some(r=>intersects(rect,r))){
        continue;
      }

      label.style.left=left+"px";
      label.style.top=top+"px";

      label.hidden=false;

      occupied.push(rect);

      break;
    }
  }
}

requestAnimationFrame(updateSpatialDiscovery);



// DMN_UNIVERSAL_COMMAND_INTELLIGENCE

function normalizeCommand(text){

  return String(text||"")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g," ")
    .replace(/\s+/g," ")
    .trim();
}

const intelligenceAliases={

  "network status monitor":[
    "network status",
    "network monitor",
    "internet status",
    "network panel"
  ],

  "network connection":[
    "connection status",
    "network connection monitor",
    "internet connection"
  ],

  "rendering performance":[
    "rendering",
    "render performance",
    "performance monitor"
  ],

  "frame rate monitor":[
    "fps",
    "frame rate",
    "fps monitor"
  ],

  "github telemetry":[
    "github",
    "repositories",
    "repository monitor"
  ],

  "ai latency":[
    "latency",
    "response time",
    "ai latency monitor"
  ],

  "voice activity":[
    "voice",
    "voice monitor",
    "microphone activity"
  ],

  "orbital navigation":[
    "planets",
    "planetary navigation",
    "world selection"
  ],

  "transmission":[
    "chat",
    "intelligence console",
    "command console"
  ],

  "session uptime":[
    "uptime",
    "session duration"
  ],

  "graphics pipeline":[
    "graphics",
    "gpu monitor",
    "graphics monitor"
  ]
};

function intelligenceRegistry(){

  return allResizablePanels().map(panel=>{

    const title=panel.element
      .querySelector("h2")
      ?.textContent.trim()||
      panel.element.getAttribute("aria-label")||
      "System display";

    const name=normalizeCommand(title);

    const aliases=[
      name,
      normalizeCommand(
        panel.element.getAttribute("aria-label")
      ),
      ...(intelligenceAliases[name]||[])
    ].filter(Boolean);

    return {panel,title,name,aliases};
  });
}

function findIntelligencePanel(query){

  const text=normalizeCommand(query);

  const registry=intelligenceRegistry();

  // Prefer exact names over partial matches.

  const exact=registry.find(
    item=>item.name===text
  );

  if(exact)return exact;

  const alias=registry.find(
    item=>item.aliases.includes(text)
  );

  if(alias)return alias;

  const matches=[];

  for(const item of registry){

    for(const name of item.aliases){

      if((" "+text+" ").includes(
        " "+name+" "
      )){

        matches.push({
          item,
          score:name.length
        });
      }
    }
  }

  matches.sort((a,b)=>b.score-a.score);

  if(matches.length)return matches[0].item;

  const cleaned=text.replace(
    /\b(the|panel|file|display|window|hologram|please|for me)\b/g,
    " "
  ).replace(/\s+/g," ").trim();

  if(!cleaned)return null;

  const partial=registry.filter(item=>
    item.aliases.some(name=>
      name.includes(cleaned)
    )
  );

  return partial.length===1
    ?partial[0]:null;
}

function activateIntelligencePanel(panel){

  if(panel===panels[0]&&
     typeof dockInput!=="undefined"){

    dockInput.focus();

    return true;
  }

  const state=windowStates.get(panel);

  if(state?.minimized){

    restoreLivingPanel(panel,state);

  }else if(!activeScreens.has(panel)){

    focus(panel);
  }

  if(!activeScreens.has(panel))return false;

  if(typeof prioritizeHologram==="function"){

    prioritizeHologram(panel);
  }

  panel.element.classList.remove(
    "intelligence-located"
  );

  requestAnimationFrame(()=>{

    panel.element.classList.add(
      "intelligence-located"
    );

    setTimeout(()=>{

      panel.element.classList.remove(
        "intelligence-located"
      );

    },1100);
  });

  return true;
}

function executeUniversalIntelligence(input){

  const text=normalizeCommand(input);

  if(!text)return null;

  // Clear the active workspace.

  if(
    /\b(clear|reset|close|release)\b/.test(text)&&
    /\b(workspace|all panels|all windows|everything)\b/.test(text)
  ){

    focus(null);

    return "Workspace cleared.";
  }

  // Return the complete live panel inventory.

  if(
    /\b(list|available|what|show)\b/.test(text)&&
    /\b(all panels|available panels|all systems|panel names)\b/.test(text)
  ){

    return "Available systems:\n"+
      intelligenceRegistry()
        .map(item=>item.title)
        .join("\n");
  }

  const action=text.match(
    /\b(open|access|show|find|locate|bring|display|activate|focus|select|enlarge|maximize|expand|shrink|minimize|close|release|reset|navigate|switch)\b/
  );

  if(!action)return null;

  const verb=action[1];

  const target=text.slice(
    action.index+verb.length
  ).trim();

  const planets=[
    "inkfall","aetheris","moonfall",
    "arcadia","equinox"
  ];

  const planet=planets.find(name=>
    (" "+target+" ").includes(" "+name+" ")
  );

  if(planet){

    openPlanetObservation(planet);

    const panel=observationWindows.get(planet);

    if(!panel){
      return "Unable to open "+planet+".";
    }

    activateIntelligencePanel(panel);

    if(verb==="maximize"&&
       maximizedPanel!==panel){

      maximizePanel(panel);
    }

    return "Opening "+planet+
      " observation in your foreground.";
  }

  const entry=findIntelligencePanel(target);

  if(!entry){

    // Navigation requests must not produce
    // false claims of successful execution.

    if(
      /\b(panel|monitor|hologram|window|display)\b/.test(text)
    ){

      return "I could not identify that panel. "+
        "Ask me to list all panels, "+
        "or select Systems.";
    }

    return null;
  }

  const {panel,title}=entry;

  if(verb==="close"||verb==="release"){

    if(panel===panels[0]){
      return "Transmission remains permanently available.";
    }

    if(activeScreens.has(panel)){
      focus(panel);
    }

    return title+" released.";
  }

  if(verb==="minimize"){

    if(panel===panels[0]){
      return "Transmission remains permanently available.";
    }

    const state=windowStates.get(panel);

    if(state&&!state.minimized){
      minimizeLivingPanel(panel,state);
    }

    return title+" minimized.";
  }

  if(!activateIntelligencePanel(panel)){
    return "Unable to activate "+title+".";
  }

  if(panel!==panels[0]){

    if(verb==="maximize"){

      if(maximizedPanel!==panel){
        maximizePanel(panel);
      }

    }else if(
      verb==="enlarge"||verb==="expand"
    ){

      changePanelSize(
        panel,resizeState(panel).factor*1.5
      );

    }else if(verb==="shrink"){

      changePanelSize(
        panel,resizeState(panel).factor/1.5
      );

    }else if(verb==="reset"){

      changePanelSize(panel,1);
    }
  }

  return title+
    " is now available in your foreground.";
}

// Route both typed and spoken requests
// through the same command system.



const originalTransmission=
  transmitChamber;


// DMN_TRANSMISSION_DIRECT_CONTROL

const directAliases = {
  "network status monitor": [
    "network status", "network monitor",
    "network panel", "internet status",
    "network status monitoring"
  ],
  "network connection": [
    "network connection", "internet connection"
  ],
  "ai latency": [
    "a i latency", "latency", "ai latency monitor"
  ],
  "ai signal": [
    "a i signal", "signal panel", "ai signal monitor"
  ],
  "ai response monitor": [
    "a i response monitor", "response monitor"
  ],
  "github telemetry": [
    "github", "git hub", "telemetry",
    "repository panel"
  ],
  "frame rate monitor": [
    "fps", "frame rate", "framerate"
  ],
  "rendering performance": [
    "rendering", "render performance",
    "performance monitor"
  ],
  "voice activity": [
    "voice activity", "microphone activity"
  ],
  "orbital navigation": [
    "orbital", "planetary navigation",
    "planets", "planet selection"
  ],
  "session uptime": [
    "uptime", "session duration"
  ],
  "graphics pipeline": [
    "graphics", "gpu", "g p u"
  ],
  "workspace activity": [
    "workspace activity", "active windows"
  ],
  "intelligence state": [
    "intelligence status", "neural state"
  ]
};

function directPanelMatch(question){

  const text=normalizeCommand(question);

  const candidates=[];

  for(const panel of allResizablePanels()){

    const title=spatialTitle(panel);

    const name=normalizeCommand(title);

    const aliases=[
      name,
      ...(directAliases[name]||[])
    ];

    for(const alias of aliases){

      const normalized=normalizeCommand(alias);

      if((" "+text+" ").includes(
        " "+normalized+" "
      )){

        candidates.push({
          panel,title,
          score:normalized.length
        });
      }
    }
  }

  candidates.sort(
    (a,b)=>b.score-a.score
  );

  return candidates[0]||null;
}

async function confirmDirectAction(message){

  responseBox.textContent=message;

  setChamberPhase("STANDBY");

  if(!chamberVoiceEnabled)return;

  // Use the existing neural voice service.

  if(speechContext){

    chamberState.busy=true;

    try{

      await speechContext.resume();

      const response=await fetch(
        "/api/mission-speech",{
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            text:message.slice(0,180)
          }),
          signal:AbortSignal.timeout(15000)
        }
      );

      if(!response.ok){
        throw new Error("Voice unavailable");
      }

      const buffer=await speechContext
        .decodeAudioData(
          await response.arrayBuffer()
        );

      const node=speechContext
        .createBufferSource();

      node.buffer=buffer;

      node.connect(
        speechContext.destination
      );

      setChamberPhase("SPEAKING");

      await new Promise(resolve=>{

        node.onended=resolve;

        node.start();
      });

      node.disconnect();

      return;

    }catch(error){

      console.warn(
        "[DMN] Neural voice unavailable",
        error
      );

    }finally{

      chamberState.busy=false;

      setChamberPhase("STANDBY");
    }
  }

  // Browser voice fallback.

  if("speechSynthesis" in window){

    const speech=
      new SpeechSynthesisUtterance(message);

    speech.lang="en-US";

    window.speechSynthesis.cancel();

    window.speechSynthesis.speak(speech);
  }
}

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
transmitChamber=async function(question){

  question=String(question||"").trim();

  if(!question||chamberState.busy)return;

  const text=normalizeCommand(question);

  console.info(
    "[DMN Transmission] Received:",question
  );

  try{

    // Workspace-wide commands.

    if(
      /\b(clear|close|release|reset)\b/.test(text)&&
      /\b(workspace|all panels|all windows|everything)\b/.test(text)
    ){

      focus(null);

      await confirmDirectAction(
        "Workspace cleared."
      );

      return;
    }

    const navigation=
      /\b(open|access|show|find|locate|bring|display|activate|focus|select|launch|pull|retrieve|load|navigate|switch|enlarge|maximize|expand|shrink|minimize|close|release|reset|need|want)\b/.test(text);

    const match=directPanelMatch(text);

    // Also accept a panel name by itself.

    const nameOnly=match&&
      normalizeCommand(match.title)===text;

    if(match&&(navigation||nameOnly)){

      const {panel,title}=match;

      console.info(
        "[DMN Transmission] Matched:",title
      );

      if(panel===panels[0]){

        dockInput.focus();

        await confirmDirectAction(
          "Transmission is ready."
        );

        return;
      }

      if(/\b(close|release)\b/.test(text)){

        if(activeScreens.has(panel)){
          focus(panel);
        }

        await confirmDirectAction(
          title+" released."
        );

        return;
      }

      if(/\bminimize\b/.test(text)){

        const state=windowStates.get(panel);

        if(state&&!state.minimized){
          minimizeLivingPanel(panel,state);
        }

        await confirmDirectAction(
          title+" minimized."
        );

        return;
      }

      // Same activation path used by
      // the clickable holographic previews.

      openDiscoveryPanel(panel);

      if(!activeScreens.has(panel)){
        throw new Error(
          "Panel did not enter foreground"
        );
      }

      prioritizeHologram(panel);

      if(/\bmaximize\b/.test(text)){

        if(maximizedPanel!==panel){
          maximizePanel(panel);
        }

      }else if(/\b(enlarge|expand)\b/.test(text)){

        changePanelSize(
          panel,resizeState(panel).factor*1.5
        );

      }else if(/\bshrink\b/.test(text)){

        changePanelSize(
          panel,resizeState(panel).factor/1.5
        );

      }else if(/\breset\b/.test(text)){

        changePanelSize(panel,1);
      }

      arrangeScreens();

      panel.element.classList.remove(
        "intelligence-located"
      );

      requestAnimationFrame(()=>{

        panel.element.classList.add(
          "intelligence-located"
        );

        setTimeout(()=>{

          panel.element.classList.remove(
            "intelligence-located"
          );

        },1100);
      });

      console.info(
        "[DMN Transmission] Activated:",title
      );

      await confirmDirectAction(
        title+" is now in your foreground."
      );

      return;
    }

    // Preserve planetary navigation
    // and other existing local commands.

    const result=
      executeUniversalIntelligence(question);

    if(result!==null){

      await confirmDirectAction(result);

      return;
    }

    // Unrecognized navigation requests
    // must not become imaginary AI actions.

    if(navigation&&
      /\b(panel|monitor|window|hologram|display|file)\b/.test(text)
    ){

      await confirmDirectAction(
        "I could not identify that system. "+
        "Please use its name from the Systems directory."
      );

      return;
    }

    // Ordinary questions use the AI service.

    return await originalTransmission(question);

  }catch(error){

    console.error(
      "[DMN Transmission] Command failed:",
      error
    );

    responseBox.textContent=
      "Command failed: "+error.message;

    setChamberPhase("ERROR");

    chamberState.busy=false;
  }
};

console.info(
  "[DMN] Direct Transmission control ready.",
  allResizablePanels().map(spatialTitle)
);

const intelligenceCommandStyles=
  document.createElement("style");

intelligenceCommandStyles.textContent=`
  .screen.intelligence-located{
    animation:intelligence-located
      1s ease-out!important;
  }

  @keyframes intelligence-located{
    0%,30%{
      border-color:#fff;
      box-shadow:0 0 35px #65dfff99;
    }

    100%{
      border-color:#65dfff;
    }
  }

  @media(prefers-reduced-motion:reduce){
    .screen.intelligence-located{
      animation:none!important;
    }
  }
`;

document.head.appendChild(
  intelligenceCommandStyles
);



// DMN_HOLOGRAPHIC_PREVIEWS

// Move the instrument index away from
// the AI Latency panel.

commandDock.querySelector(
  ".command-dock-actions"
).prepend(discoveryToggle);

discoveryToggle.textContent="INSTRUMENTS";

// Replace detached labels with live
// miniature holographic instruments.

for(const item of discoveryLabels){

  const {label}=item;

  label.classList.add(
    "holographic-preview"
  );

  const previewCanvas=
    document.createElement("canvas");

  previewCanvas.width=384;
  previewCanvas.height=192;

  previewCanvas.className=
    "holographic-preview-graph";

  previewCanvas.setAttribute(
    "aria-hidden","true"
  );

  const footer=document.createElement("span");

  footer.className="preview-footer";

  footer.textContent="LIVE INSTRUMENT / OPEN ↗";

  label.append(previewCanvas,footer);

  item.previewCanvas=previewCanvas;

  item.previewContext=
    previewCanvas.getContext("2d");
}

// Copy the existing live visualizations.
// No additional WebGL contexts are needed.

function refreshHolographicPreviews(){

  if(document.hidden)return;

  for(const item of discoveryLabels){

    if(item.label.hidden)continue;

    if(dmnGetInstrumentCanvas(item.panel))continue;

    item.previewContext.clearRect(
      0,0,384,192
    );

    item.previewContext.drawImage(
      item.display.canvas,
      0,0,384,192
    );
  }
}

setInterval(
  refreshHolographicPreviews,500
);

// Position the instrument directory
// above the permanent command console.

function positionInstrumentDirectory(){

  const bounds=
    commandDock.getBoundingClientRect();

  discoveryDirectory.style.top="auto";

  discoveryDirectory.style.bottom=
    Math.max(16,innerHeight-bounds.top+10)
    +"px";

  discoveryDirectory.style.right=
    Math.max(12,innerWidth-bounds.right)
    +"px";

  discoveryDirectory.style.maxHeight=
    Math.max(80,bounds.top-35)+"px";
}

discoveryToggle.addEventListener(
  "click",positionInstrumentDirectory
);

window.addEventListener(
  "resize",positionInstrumentDirectory
);

new ResizeObserver(
  positionInstrumentDirectory
).observe(commandDock);

positionInstrumentDirectory();

// Keep miniature instruments readable
// without crowding the central core.



// DMN_FINAL_WORKSPACE_CLEANUP

// Remove unnecessary visible controls,
// while preserving their internal functions.

controls.hidden=true;
spatialControls.hidden=true;
directory.hidden=true;

document.querySelector("#hint")
  ?.setAttribute("hidden","");

// Keep the glass effect subtle.

document.documentElement.style.setProperty(
  "--living-glass","0.15"
);

// Anchor Transmission to the bottom edge.

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
positionCommandDock=function(){

  commandDock.style.bottom="0px";
};

positionCommandDock();

// Upgrade AI Latency and AI Signal
// using their existing live state.

const finalMiniatures=[
  {
    panel:panels[2],
    title:"AI LATENCY",
    description:"Neural response timing",
    value:()=>chamberState.latency===null
      ?"— ms":chamberState.latency+" ms",
    detail:()=>chamberState.latency===null
      ?"Awaiting request":"Response measured"
  },
  {
    panel:panels[4],
    title:"AI SIGNAL",
    description:"Intelligence connection",
    value:()=>chamberState.phase==="STANDBY"
      ?"IDLE":chamberState.phase,
    detail:()=>navigator.onLine
      ?"Network online":"Network offline"
  }
];

const finalPreviewLayer=
  document.createElement("div");

finalPreviewLayer.id="final-preview-layer";

document.body.appendChild(finalPreviewLayer);

for(const item of finalMiniatures){

  const button=document.createElement("button");

  button.type="button";

  button.className="final-miniature";

  button.setAttribute(
    "aria-label","Open "+item.title
  );

  button.innerHTML=`
    <span class="final-miniature-title">
      ${item.title}
    </span>

    <span class="final-miniature-body">

      <span class="final-miniature-dial">
        <strong></strong>
      </span>

      <span class="final-miniature-info">
        <span>${item.description}</span>
        <small></small>
      </span>

    </span>

    <span class="final-miniature-footer">
      LIVE SYSTEM / OPEN ↗
    </span>
  `;

  finalPreviewLayer.appendChild(button);

  item.button=button;

  item.reading=button.querySelector("strong");

  item.status=button.querySelector("small");

  button.addEventListener("click",()=>{

    const state=windowStates.get(item.panel);

    if(state?.minimized){

      restoreLivingPanel(item.panel,state);

    }else if(!activeScreens.has(item.panel)){

      focus(item.panel);
    }

    if(typeof prioritizeHologram==="function"){
      prioritizeHologram(item.panel);
    }
  });
}

// Synchronize the miniature and
// full-sized hologram states.

function updateFinalMiniatures(){

  const bounds=room.getBoundingClientRect();

  const top=bounds.top+
    Math.min(150,bounds.height*.25);

  const available=Math.max(
    0,bounds.bottom-top-16
  );

  const height=Math.min(
    118,(available-12)/2
  );

  finalMiniatures.forEach((item,index)=>{

    const active=activeScreens.has(item.panel);

    const minimized=
      windowStates.get(item.panel)?.minimized;

    const show=!active&&!minimized&&
      bounds.width>=900&&height>=80;

    item.button.hidden=!show;

    item.panel.element.classList.toggle(
      "final-preview-replaced",show
    );

    const oldLabel=
      readableDisplayLabels.get(item.panel);

    if(oldLabel){

      oldLabel.classList.toggle(
        "final-label-replaced",show
      );
    }

    if(!show)return;

    item.button.style.top=
      top+index*(height+12)+"px";

    item.button.style.height=height+"px";

    dmnSetText(item.reading,item.value());

    dmnSetText(item.status,item.detail());
  });
}

updateFinalMiniatures();

setInterval(updateFinalMiniatures,200);

window.addEventListener(
  "resize",updateFinalMiniatures
);

new ResizeObserver(()=>{
  scheduleAdaptiveResize();
  updateFinalMiniatures();
}).observe(commandDock);

scheduleAdaptiveResize();



// DMN_CONTEXTUAL_NAVIGATION

const contextualAliases = {

  "orbital navigation": [
    "orbital environment",
    "orbital system",
    "orbital panel",
    "orbital",
    "planetary environment",
    "planetary system",
    "planetary navigation",
    "planetary exploration",
    "solar system",
    "celestial navigation",
    "world selection",
    "worlds",
    "planets",
    "planet selection"
  ],

  "ai latency": [
    "latency",
    "a i latency",
    "request timing",
    "response time",
    "intelligence latency"
  ],

  "ai signal": [
    "a i signal",
    "ai connection",
    "signal panel",
    "intelligence connection"
  ],

  "voice activity": [
    "voice monitor",
    "microphone activity",
    "voice amplitude",
    "audio activity"
  ],

  "github telemetry": [
    "github",
    "git hub",
    "telemetry",
    "repositories",
    "repository intelligence",
    "repository status"
  ],

  "network status monitor": [
    "network status",
    "network monitor",
    "network panel",
    "internet status",
    "internet monitor"
  ],

  "network connection": [
    "connection status",
    "internet connection",
    "network connectivity"
  ],

  "rendering performance": [
    "rendering",
    "render performance",
    "performance monitor",
    "rendering speed"
  ],

  "frame rate monitor": [
    "fps",
    "frame rate",
    "framerate",
    "frames per second"
  ],

  "neural response history": [
    "response history",
    "latency history",
    "neural history"
  ],

  "voice activity history": [
    "voice history",
    "audio history",
    "microphone history"
  ],

  "workspace activity": [
    "workspace monitor",
    "active panels",
    "active windows",
    "workspace status"
  ],

  "session uptime": [
    "uptime",
    "session time",
    "session duration"
  ],

  "graphics pipeline": [
    "graphics",
    "gpu",
    "g p u",
    "draw calls",
    "graphics performance"
  ],

  "intelligence state": [
    "intelligence status",
    "ai state",
    "neural state"
  ],

  "ai response monitor": [
    "a i response monitor",
    "response monitor",
    "ai response"
  ],

  "neural status monitor": [
    "neural status",
    "neural monitor",
    "neural connection"
  ],

  "audio signal monitor": [
    "audio signal",
    "audio monitor",
    "sound monitor"
  ],

  "transmission": [
    "chat",
    "command console",
    "intelligence console"
  ]
};

function contextualNormalize(value){

  return normalizeCommand(value)
    .replace(/\ba i\b/g,"ai")
    .replace(/\bg p u\b/g,"gpu")
    .replace(/\bgit hub\b/g,"github");
}

function contextualRegistry(){

  const entries=allResizablePanels().map(panel=>{

    const title=spatialTitle(panel);

    const name=contextualNormalize(title);

    return {
      panel,
      title,
      name,
      aliases:[...new Set([
        name,
        ...(directAliases[name]||[]),
        ...(intelligenceAliases[name]||[]),
        ...(contextualAliases[name]||[])
      ].map(contextualNormalize))]
    };
  });

  for(const planet of [
    "inkfall","aetheris","moonfall",
    "arcadia","equinox","horizon"
  ]){

    const panel=observationWindows.get(planet);

    if(panel)continue;

    entries.push({
      planet,
      title:planet+" observation",
      name:planet,
      aliases:[
        planet,
        planet+" observation",
        planet+" environment",
        planet+" camera"
      ]
    });
  }

  return entries;
}

function contextualMatches(question){

  const text=" "+contextualNormalize(question)+" ";

  const matches=[];

  for(const entry of contextualRegistry()){

    for(const alias of entry.aliases){

      if(!alias)continue;

      const phrase=" "+alias+" ";

      let index=text.indexOf(phrase);

      while(index!==-1){

        matches.push({
          entry,
          start:index,
          end:index+phrase.length-1,
          score:alias.length
        });

        index=text.indexOf(
          phrase,index+1
        );
      }
    }
  }

  // Prefer complete names over shorter
  // overlapping names.

  matches.sort(
    (a,b)=>b.score-a.score
  );

  const accepted=[];

  for(const match of matches){

    if(accepted.some(other=>
      match.start<other.end&&
      match.end>other.start
    ))continue;

    accepted.push(match);
  }

  accepted.sort(
    (a,b)=>a.start-b.start
  );

  const unique=new Map();

  for(const match of accepted){

    unique.set(
      match.entry.name,
      match.entry
    );
  }

  return [...unique.values()];
}

function contextualActivate(entry){

  let panel=entry.panel;

  if(entry.planet){

    if(entry.planet==="horizon"){

      openPlanetObservation("horizon");

      return "Horizon navigation requested";
    }

    openPlanetObservation(entry.planet);

    panel=observationWindows.get(
      entry.planet
    );
  }

  if(!panel){
    throw new Error(
      "System unavailable: "+entry.title
    );
  }

  if(panel===panels[0]){

    dockInput.focus();

    return "Transmission ready";
  }

  openDiscoveryPanel(panel);

  if(!activeScreens.has(panel)){
    throw new Error(
      "Could not activate "+entry.title
    );
  }

  prioritizeHologram(panel);

  panel.element.classList.remove(
    "intelligence-located"
  );

  requestAnimationFrame(()=>{

    panel.element.classList.add(
      "intelligence-located"
    );

    setTimeout(()=>{

      panel.element.classList.remove(
        "intelligence-located"
      );

    },1100);
  });

  return entry.title;
}

const previousContextualTransmission=
  transmitChamber;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
transmitChamber=async function(question){

  question=String(question||"").trim();

  if(!question)return;

  if(chamberState.busy){

    responseBox.textContent=
      "Intelligence is busy. Please try again.";

    return;
  }

  const text=contextualNormalize(question);

  const navigation=
    /\b(open|access|show|find|locate|bring|display|activate|focus|select|launch|pull|retrieve|load|navigate|switch|take|need|want|get|view|see|give|visit|explore)\b/.test(text);

  const entries=contextualMatches(question);

  const nameOnly=entries.some(entry=>
    entry.aliases.includes(text)
  );

  // Preserve ordinary questions and existing
  // resize, close and minimize commands.

  const otherAction=
    /\b(close|release|minimize|shrink|enlarge|maximize|expand|reset|clear)\b/.test(text);

  if(otherAction||(!navigation&&!nameOnly)){

    return previousContextualTransmission(
      question
    );
  }

  if(!entries.length){

    return previousContextualTransmission(
      question
    );
  }

  // Do not silently discard requested panels
  // when the foreground capacity is exceeded.

  const foregroundEntries=entries.filter(
    entry=>entry.panel!==panels[0]&&
      entry.planet!=="horizon"
  );

  if(foregroundEntries.length>3){

    await confirmDirectAction(
      "I can display three foreground panels "+
      "at a time. Which three should I open?"
    );

    return;
  }

  const completed=[];
  const failures=[];

  console.info(
    "[DMN Contextual Navigation]",
    question,
    entries.map(entry=>entry.title)
  );

  for(const entry of entries){

    try{

      completed.push(
        contextualActivate(entry)
      );

    }catch(error){

      failures.push(entry.title);

      console.error(
        "[DMN] Activation failed",
        entry.title,error
      );
    }
  }

  arrangeScreens();

  let message=completed.length
    ?"Activated: "+completed.join(", ")+"."
    :"No requested systems were activated.";

  if(failures.length){

    message+=" Unable to open: "+
      failures.join(", ")+".";
  }

  await confirmDirectAction(message);
};

console.info(
  "[DMN] Contextual navigation ready.",
  contextualRegistry().map(
    entry=>entry.title
  )
);



// DMN_MISSION_INTELLIGENCE_AGENT

const missionConversation=[];

const missionWorlds=[
  "inkfall","aetheris","moonfall",
  "arcadia","equinox","horizon"
];

function missionNormalize(text){

  return String(text||"")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g," ")
    .replace(/\s+/g," ")
    .trim();
}

function missionSystems(){

  const entries=[];

  const primaryIds=[
    "transmission",
    "voice_activity",
    "ai_latency",
    "github_telemetry",
    "ai_signal",
    "orbital_navigation"
  ];

  const primaryNames=[
    "Transmission",
    "Voice Activity",
    "AI Latency",
    "GitHub Telemetry",
    "AI Signal",
    "Orbital Navigation"
  ];

  panels.forEach((panel,index)=>{

    entries.push({
      id:primaryIds[index]||"primary_"+index,
      title:primaryNames[index]||
        spatialTitle(panel),
      panel
    });
  });

  secondaryWindows.forEach((panel,index)=>{

    entries.push({
      id:"instrument_"+index,
      title:spatialTitle(panel),
      panel
    });
  });

  for(const [planet,panel] of observationWindows){

    entries.push({
      id:"observation_"+planet,
      title:planet+" observation",
      panel
    });
  }

  return entries;
}

function missionSnapshot(){

  const systems=missionSystems();

  const current=systems.find(
    entry=>entry.panel===attentionPanel
  );

  const instruments=functionalDisplays.map(
    display=>{

      let value=null;

      try{
        value=display.definition.value();
      }catch { /* Preserve the existing fallback. */ }

      return {
        title:display.definition.title,
        value,
        unit:display.definition.unit||""
      };
    }
  );

  return {
    systems:systems.map(entry=>({
      id:entry.id,
      title:entry.title,
      active:activeScreens.has(entry.panel),
      minimized:!!windowStates.get(
        entry.panel
      )?.minimized
    })),
    current:current?.id||null,
    worlds:missionWorlds,
    instruments,
    network:navigator.onLine
      ?"online":"offline",
    latency:chamberState.latency,
    intelligenceState:chamberState.phase,
    telemetry:telemetryContent.textContent
      .trim().slice(0,2500),
    foregroundLimit:3,
    project:{
      name:"dmn.dev",
      type:"Cinematic developer portfolio",
      technology:["React","Vite","Three.js"],
      environment:"Spatial Intelligence",
      simulatedWorlds:true
    }
  };
}

function missionActivate(panel){

  if(panel===panels[0]){

    dockInput.focus();

    return true;
  }

  const state=windowStates.get(panel);

  if(state?.minimized){

    restoreLivingPanel(panel,state);

  }else if(!activeScreens.has(panel)){

    focus(panel);
  }

  if(!activeScreens.has(panel)){
    return false;
  }

  panel.object.visible=true;

  prioritizeHologram(panel);

  arrangeScreens();

  return activeScreens.has(panel);
}

function missionExecute(action){

  const {operation,target}=action;

  if(operation==="clear"){

    focus(null);

    return {
      ok:activeScreens.size===0,
      message:"Workspace cleared."
    };
  }

  if(operation==="navigate"){

    if(!missionWorlds.includes(target)){
      throw new Error("Unknown destination");
    }

    if(target==="horizon"){

      const url=new URL("/",location.origin);

      url.searchParams.set("world","horizon");

      location.assign(url.href);

      return {
        ok:true,
        message:"Navigating to Horizon."
      };
    }

    openPlanetObservation(target);

    const panel=observationWindows.get(target);

    if(!panel||!missionActivate(panel)){
      throw new Error("Observation unavailable");
    }

    return {
      ok:true,
      message:"Opened "+target+" observation.",
      panel
    };
  }

  const registry=missionSystems();

  const entry=target==="current"
    ?registry.find(
      item=>item.panel===attentionPanel
    )
    :registry.find(
      item=>item.id===target
    );

  if(!entry){
    throw new Error("No matching system");
  }

  const {panel,title}=entry;

  if(operation==="close"){

    if(panel===panels[0]){
      throw new Error(
        "Transmission remains permanent"
      );
    }

    if(activeScreens.has(panel)){
      focus(panel);
    }

    return {
      ok:!activeScreens.has(panel),
      message:"Closed "+title+"."
    };
  }

  if(operation==="minimize"){

    if(panel===panels[0]){
      throw new Error(
        "Transmission remains permanent"
      );
    }

    const state=windowStates.get(panel);

    if(!state){
      throw new Error("Minimize unavailable");
    }

    if(!state.minimized){
      minimizeLivingPanel(panel,state);
    }

    return {
      ok:state.minimized,
      message:"Minimized "+title+"."
    };
  }

  if(operation==="close_others"){

    for(const other of [...activeScreens]){

      if(other!==panel){
        focus(other);
      }
    }
  }

  if(!missionActivate(panel)){
    throw new Error("Activation failed: "+title);
  }

  if(panel!==panels[0]){

    switch(operation){

      case "maximize":

        if(maximizedPanel!==panel){
          maximizePanel(panel);
        }

        break;

      case "enlarge":

        changePanelSize(
          panel,resizeState(panel).factor*1.5
        );

        break;

      case "shrink":

        changePanelSize(
          panel,resizeState(panel).factor/1.5
        );

        break;

      case "reset_size":

        changePanelSize(panel,1);

        break;
    }
  }

  arrangeScreens();

  return {
    ok:operation==="maximize"
      ?maximizedPanel===panel
      :panel===panels[0]||
        activeScreens.has(panel),
    message:{
      open:"Opened "+title+".",
      maximize:"Maximized "+title+".",
      enlarge:"Increased size of "+title+".",
      shrink:"Reduced size of "+title+".",
      reset_size:"Reset size of "+title+".",
      close_others:"Kept "+title+" open."
    }[operation]||"Activated "+title+".",
    panel
  };
}

// Deterministic local path for simple,
// unambiguous commands. Works without AI.

function missionLocalPlan(question){

  const text=missionNormalize(question);

  const openPattern=
    /^(?:please )?(?:open|show me|access|bring up|display|take me to|i want access to|i want to see)\s+(?:the\s+)?(.+)$/;

  const match=text.match(openPattern);

  const target=(match?match[1]:text)
    .replace(/\s+please$/,"")
    .replace(/\s+(?:panel|window|hologram)$/,"")
    .trim();

  const orbitalAliases=[
    "orbital navigation",
    "orbital environment",
    "orbital system",
    "orbital",
    "planetary navigation",
    "planetary environment",
    "planetary system",
    "planets",
    "solar system",
    "world selection"
  ];

  if(orbitalAliases.includes(target)){

    return {
      reply:"",
      actions:[{
        operation:"open",
        target:"orbital_navigation"
      }]
    };
  }

  if(missionWorlds.includes(target)){

    return {
      reply:"",
      actions:[{
        operation:"navigate",
        target
      }]
    };
  }

  const exact=missionSystems().filter(
    item=>missionNormalize(item.title)===target
  );

  if(exact.length===1){

    return {
      reply:"",
      actions:[{
        operation:"open",
        target:exact[0].id
      }]
    };
  }

  return null;
}

async function missionSpeak(message){

  if(!chamberVoiceEnabled)return;

  const spoken=message
    .replace(/[*#`]/g,"")
    .slice(0,380);

  try{

    if(!speechContext){
      throw new Error("Audio not initialized");
    }

    await speechContext.resume();

    const chunks=spoken.match(
      /.{1,175}(?:\s|$)|.{1,175}/g
    )||[];

    for(const chunk of chunks){

      const result=await fetch(
        "/api/mission-speech",{
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            text:chunk.trim()
          }),
          signal:AbortSignal.timeout(15000)
        }
      );

      if(!result.ok){
        throw new Error("Neural speech unavailable");
      }

      const buffer=await speechContext
        .decodeAudioData(
          await result.arrayBuffer()
        );

      const node=speechContext.createBufferSource();

      const analyser=speechContext.createAnalyser();

      analyser.fftSize=256;

      node.buffer=buffer;
      node.connect(analyser);
      analyser.connect(speechContext.destination);

      const samples=new Uint8Array(
        analyser.fftSize
      );

      let speaking=true;

      setChamberPhase("SPEAKING");

      function meter(){

        if(!speaking)return;

        analyser.getByteTimeDomainData(samples);

        let sum=0;

        for(const sample of samples){
          sum+=((sample-128)/128)**2;
        }

        chamberState.level=Math.min(
          1,Math.sqrt(sum/samples.length)*4
        );

        requestAnimationFrame(meter);
      }

      await new Promise(resolve=>{

        node.onended=()=>{

          speaking=false;

          node.disconnect();
          analyser.disconnect();

          resolve();
        };

        node.start();

        meter();
      });
    }

  }catch(error){

    console.warn(
      "[Mission Intelligence] Voice fallback",
      error
    );

    if("speechSynthesis" in window){

      const utterance=
        new SpeechSynthesisUtterance(spoken);

      utterance.lang="en-US";

      window.speechSynthesis.cancel();

      window.speechSynthesis.speak(utterance);
    }

  }finally{

    chamberState.level=0;
  }
}

// Single authoritative Transmission handler.
// Existing microphone and Send events
// already invoke this function.

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
transmitChamber=async function(question){

  question=String(question||"").trim();

  if(!question||chamberState.busy)return;

  chamberState.busy=true;

  const started=performance.now();

  setChamberPhase("PROCESSING");

  responseBox.textContent=
    "Interpreting mission request...";

  try{

    let plan=missionLocalPlan(question);

    if(!plan){

      const result=await fetch(
        "/api/mission-intelligence",{
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            question,
            context:missionSnapshot(),
            history:missionConversation.slice(-8)
          }),
          signal:AbortSignal.timeout(25000)
        }
      );

      if(!result.ok){

        throw new Error(
          "Intelligence service returned "+
          result.status
        );
      }

      plan=await result.json();
    }

    chamberState.latency=Math.round(
      performance.now()-started
    );

    if(!Array.isArray(plan.actions)){
      throw new Error("Invalid action response");
    }

    const openActions=plan.actions.filter(
      action=>[
        "open","navigate","maximize",
        "enlarge","shrink","reset_size",
        "close_others"
      ].includes(action.operation)&&
      action.target!=="transmission"
    );

    if(new Set(
      openActions.map(action=>action.target)
    ).size>3){

      responseBox.textContent=
        "Which three systems should I open?";

      await missionSpeak(
        responseBox.textContent
      );

      return;
    }

    const results=[];

    for(const action of plan.actions){

      try{

        const outcome=missionExecute(action);

        results.push(outcome);

      }catch(error){

        results.push({
          ok:false,
          message:error.message
        });
      }
    }

    // Verify that requested foreground
    // panels remain active after execution.

    for(const result of results){

      if(
        result.panel&&
        result.panel!==panels[0]&&
        !activeScreens.has(result.panel)
      ){

        result.ok=false;

        result.message=
          "Panel no longer in foreground: "+
          spatialTitle(result.panel);
      }
    }

    const message=results.length

      ?results.map(result=>
        result.ok
          ?result.message
          :"Unable to complete: "+result.message
      ).join(" ")

      :String(plan.reply||
        "No information available.");

    responseBox.textContent=message;

    missionConversation.push({
      role:"user",
      content:question
    },{
      role:"assistant",
      content:message.slice(0,900)
    });

    while(missionConversation.length>8){
      missionConversation.shift();
    }

    console.info(
      "[Mission Intelligence]",
      question,
      plan.actions,
      results.map(result=>({
        ok:result.ok,
        message:result.message
      }))
    );

    await missionSpeak(message);

    setChamberPhase("STANDBY");

  }catch(error){

    console.error(
      "[Mission Intelligence]",
      error
    );

    responseBox.textContent=
      "Mission intelligence unavailable: "+
      error.message+
      ". Direct panel controls remain available.";

    setChamberPhase("ERROR");

  }finally{

    chamberState.busy=false;
    chamberState.level=0;
  }
};

console.info(
  "[DMN] Mission Intelligence Agent ready",
  missionSnapshot()
);



// DMN_SOLAR_OBSERVATORY

const solarObservatory=new THREE.Group();

solarObservatory.name="Solar Observation Deck";

scene.add(solarObservatory);

// Deep space environment.

scene.background=new THREE.Color(0x010205);

const solarExterior=new THREE.Group();

solarExterior.position.set(0,0,-1200);

solarObservatory.add(solarExterior);

// Distant stars.

const solarStarPositions=[];

let solarSeed=91821;

function solarRandom(){

  solarSeed=(solarSeed*16807)%2147483647;

  return solarSeed/2147483647;
}

for(let i=0;i<2200;i++){

  solarStarPositions.push(
    (solarRandom()-.5)*11000,
    (solarRandom()-.5)*6500,
    -1800-solarRandom()*2600
  );
}

const solarStarGeometry=new THREE.BufferGeometry();

solarStarGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    solarStarPositions,3
  )
);

const solarStars=new THREE.Points(
  solarStarGeometry,
  new THREE.PointsMaterial({
    color:0xc4d7ff,
    size:4,
    transparent:true,
    opacity:.75,
    fog:false,
    sizeAttenuation:true
  })
);

solarExterior.add(solarStars);

// Living solar surface.

const solarUniforms={
  uTime:{value:0}
};

const solarMaterial=new THREE.ShaderMaterial({

  uniforms:solarUniforms,

  vertexShader:`
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec3 vView;

    void main(){

      vPosition=position;

      vec4 mv=modelViewMatrix*
        vec4(position,1.0);

      vNormal=normalize(
        normalMatrix*normal
      );

      vView=normalize(-mv.xyz);

      gl_Position=
        projectionMatrix*mv;
    }
  `,

  fragmentShader:`
    uniform float uTime;

    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec3 vView;

    float hash(vec3 p){

      p=fract(p*.3183099+.1);

      p*=17.0;

      return fract(
        p.x*p.y*p.z*(p.x+p.y+p.z)
      );
    }

    float noise(vec3 p){

      vec3 i=floor(p);
      vec3 f=fract(p);

      f=f*f*(3.0-2.0*f);

      return mix(
        mix(
          mix(hash(i),
              hash(i+vec3(1,0,0)),f.x),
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

      float value=0.0;
      float amplitude=.5;

      for(int i=0;i<5;i++){

        value+=noise(p)*amplitude;

        p=p*2.03+vec3(13.1);

        amplitude*=.5;
      }

      return value;
    }

    void main(){

      vec3 p=normalize(vPosition);

      float t=uTime*.025;

      float flow=fbm(
        p*7.0+vec3(t,-t*.5,0)
      );

      float plasma=fbm(
        p*24.0+flow*4.0+
        vec3(0,t,0)
      );

      float granules=noise(
        p*145.0+flow*3.0
      );

      float energy=clamp(
        plasma*.8+
        granules*.25,
        0.0,1.0
      );

      vec3 dark=vec3(.48,.035,.002);
      vec3 orange=vec3(1.0,.31,.025);
      vec3 yellow=vec3(1.0,.76,.30);

      vec3 color=mix(
        dark,orange,
        smoothstep(.1,.55,energy)
      );

      color=mix(
        color,yellow,
        smoothstep(.48,.83,energy)
      );

      float limb=max(
        0.0,
        dot(
          normalize(vNormal),
          normalize(vView)
        )
      );

      color*=.55+.45*pow(limb,.35);

      gl_FragColor=vec4(color,1.0);

      #include <colorspace_fragment>
    }
  `,

  toneMapped:false

});

const solarBody=new THREE.Mesh(
  new THREE.SphereGeometry(780,96,64),
  solarMaterial
);

const solarSystem=new THREE.Group();

solarSystem.position.set(720,260,-2400);

solarExterior.add(solarSystem);

solarSystem.add(solarBody);

// Volumetric-looking solar corona.

const solarCoronaCanvas=
  document.createElement("canvas");

solarCoronaCanvas.width=512;
solarCoronaCanvas.height=512;

const solarCoronaContext=
  solarCoronaCanvas.getContext("2d");

const solarGradient=
  solarCoronaContext.createRadialGradient(
    256,256,110,
    256,256,256
  );

solarGradient.addColorStop(
  0,"rgba(255,140,35,0)"
);

solarGradient.addColorStop(
  .18,"rgba(255,135,30,0.65)"
);

solarGradient.addColorStop(
  .34,"rgba(255,85,8,0.24)"
);

solarGradient.addColorStop(
  .65,"rgba(255,60,4,0.07)"
);

solarGradient.addColorStop(
  1,"rgba(255,30,0,0)"
);

solarCoronaContext.fillStyle=solarGradient;

solarCoronaContext.fillRect(0,0,512,512);

const solarCoronaTexture=
  new THREE.CanvasTexture(
    solarCoronaCanvas
  );

solarCoronaTexture.colorSpace=
  THREE.SRGBColorSpace;

const solarCorona=new THREE.Sprite(
  new THREE.SpriteMaterial({
    map:solarCoronaTexture,
    transparent:true,
    blending:THREE.AdditiveBlending,
    depthWrite:false,
    fog:false,
    opacity:.65,
    toneMapped:false
  })
);

solarCorona.scale.set(
  3200,3200,1
);

solarCorona.position.z=-40;

solarSystem.add(solarCorona);

// Physical spacecraft observation window.

const solarFrameMaterial=
  new THREE.MeshStandardMaterial({
    color:0x18232d,
    metalness:.8,
    roughness:.28
  });

const solarTrimMaterial=
  new THREE.MeshBasicMaterial({
    color:0x7897a9
  });

function solarFrame(
  w,h,d,x,y,z
){

  const mesh=box(
    w,h,d,x,y,z,
    solarFrameMaterial,
    solarObservatory
  );

  edge(mesh,0x7195aa,.22);

  return mesh;
}

// Upper and lower structural bulkheads.

solarFrame(
  2600,150,95,
  0,650,-850
);

solarFrame(
  2600,145,95,
  0,-310,-850
);

// Left and right window columns.

for(const side of [-1,1]){

  solarFrame(
    190,890,100,
    side*1200,170,-850
  );

  const brace=solarFrame(
    65,950,80,
    side*970,180,-830
  );

  brace.rotation.z=side*.14;

  box(
    4,790,6,
    side*1100,170,-785,
    solarTrimMaterial,
    solarObservatory
  );
}

// Thin panoramic glazing.

const solarGlass=new THREE.Mesh(
  new THREE.PlaneGeometry(
    2180,805
  ),
  new THREE.MeshBasicMaterial({
    color:0x7da9c0,
    transparent:true,
    opacity:.025,
    depthWrite:false,
    side:THREE.DoubleSide
  })
);

solarGlass.position.set(
  0,170,-835
);

solarObservatory.add(solarGlass);

// Warm sunlight entering the room.

const solarLight=new THREE.DirectionalLight(
  0xffa65c,.85
);

solarLight.position.set(
  900,450,-1800
);

scene.add(solarLight);

const solarFill=new THREE.PointLight(
  0xff8135,85000,2600
);

solarFill.position.set(
  800,180,-650
);

scene.add(solarFill);

// Preserve the existing animation engine.

const previousSolarRoomUpdate=
  updateCinematicRoom;

let solarElapsed=0;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
updateCinematicRoom=function(dt){

  previousSolarRoomUpdate(dt);

  if(reduced)return;

  solarElapsed+=dt;

  solarUniforms.uTime.value=
    solarElapsed;

  // Accelerated cinematic solar rotation.

  solarBody.rotation.y+=dt*.025;

  solarBody.rotation.z=.18;

  // Apparent movement caused by the
  // station's changing orientation.

  solarSystem.position.x=
    720+Math.sin(
      solarElapsed*.012
    )*310;

  solarSystem.position.y=
    260+Math.sin(
      solarElapsed*.009
    )*95;

  solarStars.rotation.z=
    solarElapsed*.0015;

  solarLight.position.x=
    solarSystem.position.x;

  solarFill.intensity=
    85000+Math.sin(
      solarElapsed*.04
    )*8000;
};

console.info(
  "[DMN] Solar observation environment ready."
);



// DMN_SPACECRAFT_BRIDGE

const spacecraftBridge=new THREE.Group();

spacecraftBridge.name="DMN Orbital Command Bridge";

scene.add(spacecraftBridge);

const bridgeTitanium=new THREE.MeshStandardMaterial({
  color:0x34414c,
  metalness:.82,
  roughness:.38
});

const bridgeGraphite=new THREE.MeshStandardMaterial({
  color:0x0a1119,
  metalness:.7,
  roughness:.48
});

const bridgeSilver=new THREE.MeshStandardMaterial({
  color:0x65717b,
  metalness:.85,
  roughness:.3
});

const bridgeAmber=new THREE.MeshBasicMaterial({
  color:0xffb568
});

const bridgeWhite=new THREE.MeshBasicMaterial({
  color:0xc2e3ed
});

const bridgeBlue=new THREE.MeshBasicMaterial({
  color:0x4ec8ed
});

function bridgeBox(
  w,h,d,x,y,z,material=bridgeTitanium,
  parent=spacecraftBridge
){

  return box(
    w,h,d,x,y,z,material,parent
  );
}

function bridgeBeam(
  start,end,width,depth,
  material=bridgeTitanium
){

  const a=new THREE.Vector3(...start);

  const b=new THREE.Vector3(...end);

  const direction=b.clone().sub(a);

  const mesh=bridgeBox(
    width,direction.length(),depth,
    0,0,0,material
  );

  mesh.position.copy(a)
    .add(b).multiplyScalar(.5);

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0,1,0),
    direction.normalize()
  );

  return mesh;
}

// Reinforced panoramic window assembly.

bridgeBox(
  2470,105,155,
  0,590,-790,
  bridgeGraphite
);

bridgeBox(
  2470,90,160,
  0,-300,-790,
  bridgeGraphite
);

bridgeBox(
  2220,12,170,
  0,-245,-790,
  bridgeSilver
);

bridgeBox(
  2220,8,12,
  0,-233,-705,
  bridgeAmber
);

for(const side of [-1,1]){

  bridgeBeam(
    [side*1170,-340,-750],
    [side*920,600,-750],
    110,135
  );

  bridgeBeam(
    [side*1120,-330,-670],
    [side*880,580,-670],
    18,20,
    bridgeSilver
  );

  bridgeBeam(
    [side*1120,-300,-655],
    [side*930,500,-655],
    4,5,
    bridgeWhite
  );
}

// Ceiling ribs and mechanical supports.

for(const z of [-650,-180,290,760]){

  bridgeBox(
    2300,65,100,
    0,650,z,
    bridgeGraphite
  );

  bridgeBox(
    1800,12,112,
    0,610,z,
    bridgeTitanium
  );

  for(const side of [-1,1]){

    bridgeBeam(
      [side*1120,300,z],
      [side*800,650,z],
      95,110
    );

    bridgeBox(
      240,6,22,
      side*610,598,z,
      bridgeWhite
    );
  }
}

// Sidewall equipment bays.

for(const side of [-1,1]){

  for(const z of [-480,-40,400]){

    bridgeBox(
      85,570,360,
      side*1120,0,z,
      bridgeGraphite
    );

    bridgeBox(
      12,480,300,
      side*1070,0,z,
      bridgeTitanium
    );

    for(let i=0;i<7;i++){

      bridgeBox(
        10,12,220,
        side*1059,
        -150+i*29,z,
        bridgeGraphite
      );
    }

    bridgeBox(
      8,5,150,
      side*1053,185,z,
      bridgeBlue
    );

    bridgeBox(
      9,18,18,
      side*1053,215,z+90,
      bridgeAmber
    );
  }
}

// Recessed floor rails.

for(const side of [-1,1]){

  bridgeBox(
    95,9,1700,
    side*420,-359,0,
    bridgeGraphite
  );

  bridgeBox(
    6,4,1700,
    side*385,-351,0,
    bridgeSilver
  );

  bridgeBox(
    3,4,1700,
    side*455,-351,0,
    bridgeBlue
  );

  for(let z=-700;z<=700;z+=140){

    bridgeBox(
      65,4,9,
      side*420,-350,z,
      bridgeTitanium
    );
  }
}

// Physical command consoles.
// Positioned away from the central core.

const bridgeConsoleDisplays=[];

function bridgeConsole(side){

  const consoleGroup=new THREE.Group();

  consoleGroup.position.set(
    side*825,-365,-460
  );

  consoleGroup.rotation.y=
    -side*.22;

  spacecraftBridge.add(consoleGroup);

  bridgeBox(
    340,35,190,
    0,20,0,
    bridgeGraphite,consoleGroup
  );

  bridgeBox(
    250,165,125,
    0,110,0,
    bridgeTitanium,consoleGroup
  );

  bridgeBox(
    350,60,235,
    0,205,0,
    bridgeGraphite,consoleGroup
  );

  const deck=new THREE.Group();

  deck.position.set(
    0,245,0
  );

  deck.rotation.x=-.24;

  consoleGroup.add(deck);

  bridgeBox(
    330,18,210,
    0,0,0,
    bridgeTitanium,deck
  );

  // Physical switches and status lamps.

  for(let i=0;i<10;i++){

    bridgeBox(
      17,7,15,
      -135+i*30,15,68,
      i%4===0
        ?bridgeAmber
        :bridgeBlue,
      deck
    );
  }

  const canvas=
    document.createElement("canvas");

  canvas.width=512;
  canvas.height=256;

  const ctx=canvas.getContext("2d");

  const texture=
    new THREE.CanvasTexture(canvas);

  texture.colorSpace=
    THREE.SRGBColorSpace;

  const display=new THREE.Mesh(
    new THREE.PlaneGeometry(280,132),
    new THREE.MeshBasicMaterial({
      map:texture,
      toneMapped:false
    })
  );

  display.rotation.x=-Math.PI/2;

  display.position.set(
    0,12,-14
  );

  deck.add(display);

  bridgeConsoleDisplays.push({
    canvas,ctx,texture,side
  });
}

bridgeConsole(-1);
bridgeConsole(1);

// Exterior structural trusses.

const bridgeExterior=new THREE.Group();

bridgeExterior.position.set(
  -1350,-550,-1450
);

spacecraftBridge.add(bridgeExterior);

const exteriorMetal=
  new THREE.MeshStandardMaterial({
    color:0x34414c,
    metalness:.6,
    roughness:.55,
    fog:false
  });

for(const y of [-90,90]){

  bridgeBox(
    1100,24,35,
    0,y,0,
    exteriorMetal,
    bridgeExterior
  );
}

for(let x=-500;x<=500;x+=125){

  bridgeBox(
    20,200,25,
    x,0,0,
    exteriorMetal,
    bridgeExterior
  );

  const brace=bridgeBox(
    14,220,22,
    x+55,0,0,
    exteriorMetal,
    bridgeExterior
  );

  brace.rotation.z=.55;
}

bridgeExterior.rotation.z=.28;

// Solar panel array visible at the
// edge of the observation window.

const photovoltaicMaterial=
  new THREE.MeshStandardMaterial({
    color:0x172c49,
    metalness:.65,
    roughness:.3,
    fog:false
  });

for(let x=0;x<7;x++){

  for(let y=0;y<3;y++){

    bridgeBox(
      105,88,5,
      -380+x*110,
      -170-y*94,
      -25,
      photovoltaicMaterial,
      bridgeExterior
    );
  }
}

// Low-level interior lighting.

const bridgeCabinLight=
  new THREE.PointLight(
    0x8bc5ed,65000,1800
  );

bridgeCabinLight.position.set(
  0,550,250
);

scene.add(bridgeCabinLight);

// Preserve the existing Sun.
// Improve its apparent scale and corona.

solarBody.scale.setScalar(1.08);

solarCorona.scale.set(
  3400,3400,1
);

solarCorona.material.opacity=.72;

// Live auxiliary console readouts.

let bridgeLastUpdate=0;

function updateBridgeConsoles(){

  for(const display of bridgeConsoleDisplays){

    const {ctx,canvas,texture,side}=display;

    const w=canvas.width;
    const h=canvas.height;

    ctx.fillStyle="#03111c";
    ctx.fillRect(0,0,w,h);

    ctx.strokeStyle="#1a4960";
    ctx.lineWidth=1;

    for(let x=0;x<w;x+=32){

      ctx.beginPath();
      ctx.moveTo(x,0);
      ctx.lineTo(x,h);
      ctx.stroke();
    }

    for(let y=0;y<h;y+=32){

      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.lineTo(w,y);
      ctx.stroke();
    }

    ctx.fillStyle="#a9eaff";
    ctx.font="20px monospace";

    ctx.fillText(
      side<0
        ?"DMN / FLIGHT SYSTEMS"
        :"DMN / COMMUNICATIONS",
      18,32
    );

    ctx.fillStyle="#65dfff";
    ctx.font="15px monospace";

    const lines=side<0
      ?[
        "ENVIRONMENT: SOLAR OBSERVATORY",
        "VIEW: SIMULATED ORBIT",
        "FOREGROUND: "+activeScreens.size,
        "WORKSPACE: ONLINE"
      ]
      :[
        "NETWORK: "+
          (navigator.onLine?"ONLINE":"OFFLINE"),
        "INTELLIGENCE: "+chamberState.phase,
        "LATENCY: "+
          (chamberState.latency??"--")+" MS",
        "VOICE: "+
          (chamberVoiceEnabled?"ENABLED":"DISABLED")
      ];

    lines.forEach((line,index)=>{

      ctx.fillText(
        line,18,72+index*31
      );
    });

    ctx.fillStyle="#ffb568";
    ctx.fillRect(18,220,100,3);

    ctx.fillStyle="#65dfff";
    ctx.fillRect(130,220,360,3);

    texture.needsUpdate=true;
  }
}

updateBridgeConsoles();

const previousBridgeUpdate=
  updateCinematicRoom;

// eslint-disable-next-line no-func-assign -- Intentional staged workspace extension.
updateCinematicRoom=function(dt){

  previousBridgeUpdate(dt);

  const now=performance.now();

  if(now-bridgeLastUpdate>1000){

    bridgeLastUpdate=now;

    updateBridgeConsoles();
  }
};

console.info(
  "[DMN] Orbital command bridge ready."
);



// DMN_CHROMATIC_INSTRUMENTS

const instrumentPalette = [
  ["voice|audio", "#2dd4bf"],
  ["latency|response", "#fbbf24"],
  ["github", "#4ade80"],
  ["signal|neural|intelligence", "#a78bfa"],
  ["orbital|navigation", "#60a5fa"],
  ["workspace", "#f472b6"],
  ["network", "#38bdf8"],
  ["render|frame|graphics", "#fb923c"],
  ["uptime", "#a3e635"],
  ["inkfall", "#94a3b8"],
  ["aetheris", "#34d399"],
  ["moonfall", "#fb7185"],
  ["arcadia", "#c084fc"],
  ["equinox", "#7dd3fc"]
];

const refinedInstruments = new Map();

function refineInstrument(panel) {
  if (refinedInstruments.has(panel)) return;

  const element = panel.element;
  const heading = element.querySelector("h2");

  if (!heading || panel === panels[0]) return;

  const title = heading.textContent.toLowerCase();

  const color = instrumentPalette.find(
    ([pattern]) => new RegExp(pattern).test(title)
  )?.[1] || "#65dfff";

  const rgb = [
    parseInt(color.slice(1,3),16),
    parseInt(color.slice(3,5),16),
    parseInt(color.slice(5,7),16)
  ].join(",");

  element.classList.add("dmn-refined");
  element.style.setProperty("--instrument",color);
  element.style.setProperty("--instrument-rgb",rgb);

  const canvas = document.createElement("canvas");
  canvas.className = "dmn-instrument-visual";
  canvas.width = 420;
  canvas.height = 64;
  canvas.setAttribute("aria-hidden","true");

  // Avoid adding extra graphs to existing
  // planetary views or telemetry charts.
  const isObservation =
    [...observationWindows.values()].includes(panel);

  const existingGraph =
    element.querySelector(".secondary-live-graph");

  const isOrbital = title.includes("orbital");

  if (!isObservation && !existingGraph && !isOrbital) {
    element.appendChild(canvas);
  }

  refinedInstruments.set(panel,{
    canvas,color,rgb,title
  });
}

function drawInstrumentVisual(panel,entry,time) {
  const {canvas,color,rgb,title} = entry;

  if (!canvas.isConnected) return;
  if (!activeScreens.has(panel)) return;

  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0,0,w,h);

  ctx.strokeStyle = `rgba(${rgb},.10)`;
  ctx.lineWidth = 1;

  for (let x=0;x<w;x+=21) {
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,h);
    ctx.stroke();
  }

  for (let y=0;y<h;y+=16) {
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(w,y);
    ctx.stroke();
  }

  const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const phase = reduced ? 0 : time*.001;

  // Decorative signal visualization.
  // Existing numerical readings remain authoritative.

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.7;

  if (title.includes("github")) {
    for (let i=0;i<48;i++) {
      const x = 12+(i%24)*17;
      const y = 13+Math.floor(i/24)*23;
      ctx.globalAlpha = .12+
        ((i*17)%11)/13;
      ctx.fillRect(x,y,11,11);
    }
    ctx.globalAlpha = 1;
  } else {
    const voice = title.includes("voice");
    const level = voice
      ? Math.min(1,Math.max(0,chamberState.level||0))
      : .28;

    ctx.beginPath();

    for (let x=0;x<w;x++) {
      const envelope =
        Math.sin(x/w*Math.PI);

      const y = h/2+
        Math.sin(x*.055-phase*2)*
        Math.sin(x*.017+phase)*
        h*.38*level*envelope;

      if (x===0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }

    ctx.stroke();
  }

  ctx.font = "8px monospace";
  ctx.globalAlpha = .6;
  ctx.fillText("SIGNAL VISUALIZATION",8,h-5);
  ctx.globalAlpha = 1;
}

function updateChromaticInstruments() {
  const now = performance.now();

  for (const panel of allResizablePanels()) {
    refineInstrument(panel);
  }

  for (const [panel,entry] of refinedInstruments) {
    drawInstrumentVisual(panel,entry,now);
  }
}

updateChromaticInstruments();

setInterval(updateChromaticInstruments,100);


// DMN_SCROLL_FREE_INSTRUMENTS

const fittedInstruments = new Map();

function installFittedInstrument(panel) {
  if (panel === panels[0]) return;
  if (fittedInstruments.has(panel)) return;

  const element = panel.element;
  const header = element.querySelector("header");

  if (!header) return;

  const content = document.createElement("div");
  content.className = "dmn-fit-content";

  const children = [...element.children];

  for (const child of children) {
    if (
      child.matches(
        ".universal-resize-handle,.optical-reflection"
      )
    ) continue;

    content.appendChild(child);
  }

  element.prepend(content);
  element.classList.add("dmn-fit");

  const fit = () => {
    if (!element.clientWidth || !element.clientHeight) return;

    const availableWidth = Math.max(
      1, element.clientWidth - 16
    );

    const availableHeight = Math.max(
      1, element.clientHeight - 16
    );

    const naturalWidth = Math.max(
      420, content.scrollWidth
    );

    const naturalHeight = Math.max(
      1, content.scrollHeight
    );

    const scale = Math.min(
      availableWidth / naturalWidth,
      availableHeight / naturalHeight
    );

    content.style.transform = `scale(${scale})`;
    content.style.top = Math.max(
      8,
      (element.clientHeight - naturalHeight * scale) / 2
    ) + "px";

    content.style.left = (
      (element.clientWidth - naturalWidth * scale) / 2
    ) + "px";

    element.scrollTop = 0;
    element.scrollLeft = 0;
  };

  const observer = new ResizeObserver(fit);

  observer.observe(element);
  observer.observe(content);

  fittedInstruments.set(panel,{content,fit,observer});

  fit();
}

function updateFittedInstruments() {
  if(document.hidden)return;

  for (const panel of allResizablePanels()) {
    installFittedInstrument(panel);
  }

  for (const {fit} of fittedInstruments.values()) {
    fit();
  }
}

updateFittedInstruments();

setInterval(updateFittedInstruments,250);

animate();


// DMN_STABLE_WINDOW_SURFACES

const entranceReturnButton =
  document.getElementById("dmn-return-to-portfolio");

if (entranceReturnButton) {

  entranceReturnButton.textContent =
    "← RETURN TO PORTFOLIO";

  entranceReturnButton.href = "/?entrance=1";

  entranceReturnButton.addEventListener(
    "click",
    event => {

      event.preventDefault();
      event.stopImmediatePropagation();

      try {
        sessionStorage.removeItem("dmn-returning");
        sessionStorage.removeItem("dmn-portfolio-scroll");
      } catch { /* Preserve the existing fallback. */ }

      window.location.assign("/?entrance=1");

    },
    true
  );
}


// DMN_SESSION_NAVIGATION

const dmnPortfolioExit =
  document.getElementById("dmn-return-to-portfolio");

if (dmnPortfolioExit) {

  dmnPortfolioExit.textContent =
    "← RETURN TO PORTFOLIO";

  dmnPortfolioExit.href = "/";

  // Replace the element to remove earlier conflicting handlers.
  const cleanExit = dmnPortfolioExit.cloneNode(true);

  dmnPortfolioExit.replaceWith(cleanExit);

  cleanExit.addEventListener("click", event => {
    event.preventDefault();

    try {
      sessionStorage.setItem("dmn-entered", "1");
      sessionStorage.setItem("dmn-returning", "1");
    } catch { /* Preserve the existing fallback. */ }

    window.location.assign("/");
  });
}


 // DMN_SPACECRAFT_DIAGNOSTICS_V1

const diagnosticsPanel = secondaryWindows.find(panel =>
  panel.element.querySelector("h2")?.textContent.trim() ===
  "Workspace activity"
);

if (diagnosticsPanel) {
  diagnosticsPanel.element.classList.add("dmn-diagnostics");

  installSpacecraftDiagnostics(diagnosticsPanel, () => ({
    fps: liveMetrics.fps.toFixed(0),
    active: activeScreens.size,
    online: navigator.onLine
  }), {
    visible: () => dmnInstrumentVisible(diagnosticsPanel),
    preview: () => dmnPreviewVisible(diagnosticsPanel)
  });

  console.info("[DMN] Spacecraft diagnostics installed.");
}


 // DMN_CINEMATIC_INTELLIGENCE_V1

const cinematicInstrumentTypes = {
  "voice activity": "voice",
  "voice activity history": "voice",
  "audio signal monitor": "voice",
  "ai signal": "neural",
  "intelligence state": "neural",
  "neural status monitor": "neural",
  "ai latency": "latency",
  "neural response history": "latency",
  "ai response monitor": "latency"
};

const cinematicInstruments = [
  ...panels,
  ...secondaryWindows
].map(panel => ({
  panel,
  type: cinematicInstrumentTypes[
    panel.element.querySelector("h2")
      ?.textContent.trim().toLowerCase()
  ]
})).filter(item => item.type);

installCinematicIntelligence({
  instruments: cinematicInstruments,

  active: panel =>
    activeScreens.has(panel) &&
    panel.object.visible,

  visible: dmnInstrumentVisible,

  metrics: () => ({
    level: chamberState.level || 0,
    phase: chamberState.phase,
    latency: chamberState.latency,
    latencyHistory: liveMetrics.latencySamples
  })
});

console.info(
  "[DMN] Cinematic instruments:",
  cinematicInstruments.length
);


 // DMN_LIVE_3D_PREVIEWS

// DMN_INVISIBLE_PERFORMANCE_V1

function dmnElementVisible(element) {
  if (!element || !element.isConnected ||
      element.closest("[hidden]")) return false;

  const style = getComputedStyle(element);

  if (style.display === "none" ||
      style.visibility === "hidden") return false;

  const r = element.getBoundingClientRect();

  return r.width > 0 && r.height > 0 &&
    r.right > 0 && r.bottom > 0 &&
    r.left < innerWidth && r.top < innerHeight;
}

function dmnPreviewVisible(panel) {
  if (document.hidden) return false;

  return discoveryLabels.some(item =>
    item.panel === panel &&
    dmnElementVisible(item.label)
  ) || finalMiniatures.some(item =>
    item.panel === panel &&
    dmnElementVisible(item.button)
  );
}

function dmnInstrumentVisible(panel) {
  if (document.hidden) return false;

  return (
    panel.object.visible &&
    dmnElementVisible(panel.element)
  ) || dmnPreviewVisible(panel);
}

function dmnGetInstrumentCanvas(panel) {
  return panel?.dmnPreviewCanvas ||
    panel?.element.querySelector(
      ".dmn-cinematic-field canvas"
    );
}

function dmnCopyInstrument(source, target) {
  if (!source?.width || !source?.height) return;

  const ctx = target.getContext("2d");

  ctx.clearRect(0, 0, target.width, target.height);

  const scale = Math.min(
    target.width / source.width,
    target.height / source.height
  );

  const w = source.width * scale;
  const h = source.height * scale;

  ctx.drawImage(
    source,
    (target.width - w) / 2,
    (target.height - h) / 2,
    w, h
  );
}

for (const item of finalMiniatures) {
  const canvas = document.createElement("canvas");

  canvas.width = 384;
  canvas.height = 192;
  canvas.className = "dmn-miniature-3d";

  item.button.appendChild(canvas);
  item.button.classList.add("dmn-has-3d");
  item.dmnCanvas = canvas;
}

setInterval(() => {
  if (document.hidden) return;

  for (const item of discoveryLabels) {
    if (item.label.hidden) continue;

    const source = dmnGetInstrumentCanvas(item.panel);

    if (source && item.previewCanvas) {
      dmnCopyInstrument(source, item.previewCanvas);
      item.label.classList.add("dmn-has-3d");
    }
  }

  for (const item of finalMiniatures) {
    if (item.button.hidden) continue;

    dmnCopyInstrument(
      dmnGetInstrumentCanvas(item.panel),
      item.dmnCanvas
    );
  }
}, 200);
