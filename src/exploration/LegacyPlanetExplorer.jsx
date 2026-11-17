import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {Sky} from "three/addons/objects/Sky.js";
import "./exploration.css";

export default function PlanetExplorer({onClose,motionOn}){
 const host=useRef(null),close=useRef(onClose),exit=useRef(null),stats=useRef(null);
 const [status,setStatus]=useState("Loading Aetheris…");
 useEffect(()=>{close.current=onClose},[onClose]);
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance"});}catch{setStatus("WebGL unavailable");return;}
  let pixelRatio=Math.min(devicePixelRatio,.85);renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x9abac5);scene.fog=new THREE.FogExp2(0x9abac5,.012);
  const sky=new Sky();sky.scale.setScalar(850);scene.add(sky);const u=sky.material.uniforms;u.turbidity.value=5;u.rayleigh.value=2.2;u.mieCoefficient.value=.006;u.mieDirectionalG.value=.78;u.sunPosition.value.set(-.5,.65,.35);
  const horizon=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshStandardMaterial({color:0x294d39,roughness:1}));horizon.rotation.x=-Math.PI/2;horizon.position.y=-12;scene.add(horizon);
  const ridgeGeo=new THREE.ConeGeometry(1,1,7);const ridgeMat=new THREE.MeshStandardMaterial({color:0x476d62,roughness:1});const ridges=new THREE.InstancedMesh(ridgeGeo,ridgeMat,64);const dummy=new THREE.Object3D();for(let i=0;i<64;i++){const a=i*2.399963;const radius=150+(i%7)*22;const h=35+Math.sin(i*4.13)*18;dummy.position.set(Math.cos(a)*radius,h*.5-12,Math.sin(a)*radius);dummy.scale.set(25+(i%5)*9,h,25+(i%4)*8);dummy.rotation.y=a;dummy.updateMatrix();ridges.setMatrixAt(i,dummy.matrix);}scene.add(ridges);
  const camera=new THREE.PerspectiveCamera(70,1,.08,1000);camera.rotation.order="YXZ";camera.position.set(1,2.4,15);
  scene.add(new THREE.HemisphereLight(0xd5efff,0x526348,2));
  const sun=new THREE.DirectionalLight(0xffe5b9,2.5);sun.position.set(-30,65,20);scene.add(sun);
  let disposed=false,mixer,world,frame,last=performance.now(),yaw=0,pitch=0,drag=false,x=0,y=0;
  const velocity=new THREE.Vector3(),desired=new THREE.Vector3();let viewYaw=0,viewPitch=0;const keys=new Set(),bounds=new THREE.Box3(),forward=new THREE.Vector3(),right=new THREE.Vector3();
  function release(root){const seen=new Set();root.traverse(o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!v||seen.has(v))continue;seen.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose();}v.dispose();}});}
  new GLTFLoader().load(import.meta.env.BASE_URL+"worlds/aetheris.glb",g=>{
   if(disposed){release(g.scene);return;}
   world=g.scene;scene.add(world);bounds.setFromObject(world);
   world.traverse(o=>{if(o.isMesh){for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(!m)continue;if(m.map&&m.transparent&&m.opacity===1){m.alphaTest=Math.max(m.alphaTest,.35);m.transparent=false;m.depthWrite=true;m.needsUpdate=true;}}}});
   const spawn=world.getObjectByName("AetherisSpawn");
   if(spawn){spawn.getWorldPosition(camera.position);const d=new THREE.Vector3(0,0,-1).applyQuaternion(spawn.getWorldQuaternion(new THREE.Quaternion()));yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(THREE.MathUtils.clamp(d.y,-1,1));}
   mixer=new THREE.AnimationMixer(world);for(const clip of g.animations)mixer.clipAction(clip).play();
   // Batch only static, opaque, leaf meshes with shared geometry and material.
   const animated=new Set();for(const clip of g.animations)for(const track of clip.tracks){try{const p=THREE.PropertyBinding.parseTrackName(track.name);const node=THREE.PropertyBinding.findNode(world,p.nodeName);if(node)node.traverse(o=>animated.add(o));}catch{/* leave unsupported tracks alone */}}
   world.updateMatrixWorld(true);const groups=new Map();
   world.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.children.length||o.morphTargetInfluences||Array.isArray(o.material)||o.material.transparent||!o.visible)return;
    for(let p=o;p&&p!==world.parent;p=p.parent)if(animated.has(p)||!p.visible)return;
    if(o.matrixWorld.determinant()<=0)return;
    const pos=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);const key=o.geometry.uuid+":"+o.material.uuid+":"+Math.floor(pos.x/24)+":"+Math.floor(pos.y/24)+":"+Math.floor(pos.z/24);
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
   });
   for(const group of groups.values()){if(group.length<4)continue;const first=group[0];const batch=new THREE.InstancedMesh(first.geometry,first.material,group.length);group.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.visible=false;});batch.computeBoundingSphere();scene.add(batch);}
   viewYaw=yaw;viewPitch=pitch;
   setStatus("");
  },e=>{if(!disposed&&e.total)setStatus("Loading Aetheris… "+Math.round(e.loaded/e.total*100)+"%");},()=>{if(!disposed)setStatus("World asset missing or unreadable. Run the Blender export first.");});
  const canvas=renderer.domElement;
  const down=e=>{if(e.code==="Escape"){close.current();return;}if(["KeyW","KeyA","KeyS","KeyD","Space","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){e.preventDefault();keys.add(e.code);}};
  const up=e=>keys.delete(e.code),blur=()=>{keys.clear();drag=false;};
  const pd=e=>{drag=true;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId);};
  const pm=e=>{if(!drag)return;yaw-=(e.clientX-x)*.004;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-y)*.004,-1.55,1.55);x=e.clientX;y=e.clientY;};
  const pu=()=>{drag=false;};
  canvas.addEventListener("pointerdown",pd);canvas.addEventListener("pointermove",pm);canvas.addEventListener("pointerup",pu);canvas.addEventListener("pointercancel",pu);
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);
  const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/Math.max(1,el.clientHeight);camera.updateProjectionMatrix();};resize();window.addEventListener("resize",resize);
  let avg=16.7,frames=0,lastStats=0;
  function tick(now){const rawDt=Math.max(.001,(now-last)/1000);const dt=Math.min(.1,rawDt);last=now;avg=avg*.95+rawDt*1000*.05;
   if(++frames%60===0&&world){const next=avg>25?Math.max(.45,pixelRatio-.1):avg<17?Math.min(1,pixelRatio+.05):pixelRatio;if(next!==pixelRatio){pixelRatio=next;renderer.setPixelRatio(pixelRatio);resize();}}
   const blend=1-Math.exp(-18*dt);viewYaw+=(yaw-viewYaw)*blend;viewPitch+=(pitch-viewPitch)*blend;camera.rotation.set(viewPitch,viewYaw,0);camera.getWorldDirection(forward);right.crossVectors(forward,camera.up).normalize();desired.set(0,0,0);
   if(keys.has("KeyW")||keys.has("ArrowUp"))desired.add(forward);
   if(keys.has("KeyS")||keys.has("ArrowDown"))desired.sub(forward);
   if(keys.has("KeyD")||keys.has("ArrowRight"))desired.add(right);
   if(keys.has("KeyA")||keys.has("ArrowLeft"))desired.sub(right);
   if(keys.has("Space"))desired.y+=1;
   if(keys.has("ShiftLeft")||keys.has("ShiftRight"))desired.y-=1;
   if(desired.lengthSq()>0)desired.normalize().multiplyScalar(7);
   velocity.lerp(desired,1-Math.exp(-12*dt));camera.position.addScaledVector(velocity,dt);
   if(world){camera.position.x=THREE.MathUtils.clamp(camera.position.x,bounds.min.x-10,bounds.max.x+10);camera.position.z=THREE.MathUtils.clamp(camera.position.z,bounds.min.z-10,bounds.max.z+10);camera.position.y=THREE.MathUtils.clamp(camera.position.y,bounds.min.y+.5,bounds.max.y+30);}
   if(motionOn)mixer?.update(Math.min(rawDt,.25));sky.position.copy(camera.position);renderer.render(scene,camera);if(stats.current&&now-lastStats>750){lastStats=now;stats.current.textContent=Math.round(1000/avg)+" FPS · "+renderer.info.render.calls+" draws · "+(renderer.info.render.triangles/1000000).toFixed(2)+"M tris · "+Math.round(pixelRatio*100)+"% res";}frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);exit.current?.focus();
  return()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);mixer?.stopAllAction();release(scene);renderer.dispose();canvas.remove();};
 },[motionOn]);
 return <section className="planet-explorer" role="dialog" aria-modal="true" aria-label="Aetheris exploration"><div ref={host} className="planet-explorer__canvas"/><header><div><small>02 / SURFACE EXPLORATION</small><h2>AETHERIS</h2></div><button ref={exit} onClick={onClose}>RETURN TO ORBIT ↗</button></header>{status&&<p role="status" style={{position:"absolute",top:"45%",left:"10%",right:"10%",textAlign:"center",color:"white",background:"#10252c",padding:"1rem"}}>{status}</p>}<div ref={stats} style={{position:"absolute",bottom:"55px",left:"16px",background:"#10252ccc",color:"white",padding:"6px 10px",font:"12px monospace",pointerEvents:"none"}}/><footer>DRAG TO LOOK · WASD TO FLY · SPACE / SHIFT TO ASCEND / DESCEND · ESC TO EXIT</footer></section>;
}
