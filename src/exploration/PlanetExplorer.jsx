import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import "./exploration.css";

export default function PlanetExplorer({onClose,motionOn}){
 const host=useRef(null),close=useRef(onClose),exit=useRef(null);
 const [status,setStatus]=useState("Loading Aetheris…");
 useEffect(()=>{close.current=onClose},[onClose]);
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch{setStatus("WebGL unavailable");return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x9abac5);scene.fog=new THREE.FogExp2(0x9abac5,.008);
  const camera=new THREE.PerspectiveCamera(70,1,.08,1000);camera.rotation.order="YXZ";camera.position.set(1,2.4,15);
  scene.add(new THREE.HemisphereLight(0xd5efff,0x526348,2));
  const sun=new THREE.DirectionalLight(0xffe5b9,2.5);sun.position.set(-30,65,20);scene.add(sun);
  let disposed=false,mixer,world,frame,last=performance.now(),yaw=0,pitch=0,drag=false,x=0,y=0;
  const keys=new Set(),bounds=new THREE.Box3(),forward=new THREE.Vector3(),right=new THREE.Vector3();
  function release(root){const seen=new Set();root.traverse(o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!v||seen.has(v))continue;seen.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose();}v.dispose();}});}
  new GLTFLoader().load(import.meta.env.BASE_URL+"worlds/aetheris.glb",g=>{
   if(disposed){release(g.scene);return;}
   world=g.scene;scene.add(world);bounds.setFromObject(world);
   const spawn=world.getObjectByName("AetherisSpawn");
   if(spawn){spawn.getWorldPosition(camera.position);const d=new THREE.Vector3(0,0,-1).applyQuaternion(spawn.getWorldQuaternion(new THREE.Quaternion()));yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(THREE.MathUtils.clamp(d.y,-1,1));}
   mixer=new THREE.AnimationMixer(world);for(const clip of g.animations)mixer.clipAction(clip).play();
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
  function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;camera.rotation.set(pitch,yaw,0);camera.getWorldDirection(forward);right.crossVectors(forward,camera.up).normalize();const speed=dt*7;
   if(keys.has("KeyW")||keys.has("ArrowUp"))camera.position.addScaledVector(forward,speed);
   if(keys.has("KeyS")||keys.has("ArrowDown"))camera.position.addScaledVector(forward,-speed);
   if(keys.has("KeyD")||keys.has("ArrowRight"))camera.position.addScaledVector(right,speed);
   if(keys.has("KeyA")||keys.has("ArrowLeft"))camera.position.addScaledVector(right,-speed);
   if(keys.has("Space"))camera.position.y+=speed;
   if(keys.has("ShiftLeft")||keys.has("ShiftRight"))camera.position.y-=speed;
   if(world){camera.position.x=THREE.MathUtils.clamp(camera.position.x,bounds.min.x-10,bounds.max.x+10);camera.position.z=THREE.MathUtils.clamp(camera.position.z,bounds.min.z-10,bounds.max.z+10);camera.position.y=THREE.MathUtils.clamp(camera.position.y,bounds.min.y+.5,bounds.max.y+30);}
   if(motionOn)mixer?.update(dt);renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);exit.current?.focus();
  return()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);mixer?.stopAllAction();if(world)release(world);renderer.dispose();canvas.remove();};
 },[motionOn]);
 return <section className="planet-explorer" role="dialog" aria-modal="true" aria-label="Aetheris exploration"><div ref={host} className="planet-explorer__canvas"/><header><div><small>02 / SURFACE EXPLORATION</small><h2>AETHERIS</h2></div><button ref={exit} onClick={onClose}>RETURN TO ORBIT ↗</button></header>{status&&<p role="status" style={{position:"absolute",top:"45%",left:"10%",right:"10%",textAlign:"center",color:"white",background:"#10252c",padding:"1rem"}}>{status}</p>}<footer>DRAG TO LOOK · WASD TO FLY · SPACE / SHIFT TO ASCEND / DESCEND · ESC TO EXIT</footer></section>;
}
