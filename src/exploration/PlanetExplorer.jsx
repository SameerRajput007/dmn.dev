import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import "./exploration.css";

export default function PlanetExplorer({onClose,motionOn}){
 const host=useRef(null), close=useRef(onClose), exit=useRef(null), [error,setError]=useState(false);
 useEffect(()=>{close.current=onClose},[onClose]);
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch{setError(true);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x739fae);scene.fog=new THREE.FogExp2(0x739fae,.012);
  const camera=new THREE.PerspectiveCamera(70,1,.1,450);camera.position.set(0,28,75);camera.rotation.order="YXZ";
  scene.add(new THREE.HemisphereLight(0xc4eaff,0x183b35,2.4));
  const sun=new THREE.DirectionalLight(0xffe0ac,2.6);sun.position.set(-40,80,-30);scene.add(sun);
  let seed=431;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const height=(x,z)=>2+5*Math.sin(x*.035)*Math.cos(z*.045)+3*Math.sin(x*.09+z*.055)+1.3*Math.cos(z*.17);
  const ground=new THREE.PlaneGeometry(320,320,150,150);ground.rotateX(-Math.PI/2);
  const pos=ground.attributes.position;const colors=[];
  for(let i=0;i<pos.count;i++){const y=height(pos.getX(i),pos.getZ(i));pos.setY(i,y);const c=new THREE.Color().setHSL(.37+y*.003,.55,.17+Math.max(0,y)*.014);colors.push(c.r,c.g,c.b);}
  ground.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
  scene.add(new THREE.Mesh(ground,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})));
  const water=new THREE.ShaderMaterial({uniforms:{time:{value:0}},transparent:true,vertexShader:`varying vec3 p;uniform float time;void main(){p=position;vec3 v=position;v.z+=.16*sin(v.x*.35+time*1.4)+.10*cos(v.y*.6-time);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,fragmentShader:`varying vec3 p;uniform float time;void main(){float w=sin(p.x*.5+p.y*.27+time*1.5)*sin(p.y*.7-time);gl_FragColor=vec4(mix(vec3(.015,.22,.27),vec3(.18,.65,.64),.5+.5*w),.85);}`});
  const lake=new THREE.Mesh(new THREE.PlaneGeometry(310,310,100,100),water);lake.rotation.x=-Math.PI/2;lake.position.y=1.7;scene.add(lake);
  const trunkGeo=new THREE.CylinderGeometry(.13,.32,1,6),leafGeo=new THREE.IcosahedronGeometry(1,1);
  const trunks=new THREE.InstancedMesh(trunkGeo,new THREE.MeshStandardMaterial({color:0x483b44}),600);
  const leaves=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({color:0x287f69,emissive:0x07584e,emissiveIntensity:.35}),600);
  const dummy=new THREE.Object3D(),trees=[];
  for(let i=0;i<600;i++){let x,z,y;do{x=(rand()-.5)*285;z=(rand()-.5)*285;y=height(x,z);}while(y<2.1);const h=3+rand()*7;trees.push({x,y,z,h,phase:rand()*6.28});dummy.position.set(x,y+h*.5,z);dummy.scale.set(1,h,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);}
  scene.add(trunks,leaves);
  const islands=[];const rockMat=new THREE.MeshStandardMaterial({color:0x526c68,roughness:1});
  for(let i=0;i<12;i++){const x=(rand()-.5)*180,z=(rand()-.5)*180,y=22+rand()*30;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),rockMat);rock.scale.set(5+rand()*9,5+rand()*8,5+rand()*9);rock.position.set(x,y,z);scene.add(rock);islands.push({rock,y});}
  const count=1800,points=new Float32Array(count*3);for(let i=0;i<count;i++){points[i*3]=(rand()-.5)*180;points[i*3+1]=rand()*65;points[i*3+2]=(rand()-.5)*180;}
  const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute("position",new THREE.BufferAttribute(points,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xa9eaff,size:.12,transparent:true,opacity:.65}));scene.add(rain);
  const falls=[];for(const {rock} of islands.slice(0,5)){const g=new THREE.BufferGeometry(),p=new Float32Array(300*3);for(let i=0;i<300;i++){p[i*3]=(rand()-.5)*1.4;p[i*3+1]=-rand()*rock.position.y;p[i*3+2]=(rand()-.5)*1.4;}g.setAttribute("position",new THREE.BufferAttribute(p,3));const f=new THREE.Points(g,new THREE.PointsMaterial({color:0xb8f9ff,size:.25,transparent:true,opacity:.75}));f.position.copy(rock.position);f.position.x+=rock.scale.x*.65;scene.add(f);falls.push({f,p});}
  const clouds=[];const cm=new THREE.MeshBasicMaterial({color:0xcde8e7,transparent:true,opacity:.14,depthWrite:false});
  for(let i=0;i<35;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),cm);c.scale.set(12+rand()*22,2+rand()*4,8+rand()*12);c.position.set((rand()-.5)*320,65+rand()*20,(rand()-.5)*320);scene.add(c);clouds.push(c);}
  const keys=new Set();let yaw=0,pitch=-.12,drag=false,lastX=0,lastY=0,travel=null;
  const down=e=>{if(e.code==="Escape"){close.current();return;}if(["KeyW","KeyA","KeyS","KeyD","Space","ShiftLeft","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){e.preventDefault();keys.add(e.code);}};
  const up=e=>keys.delete(e.code);const blur=()=>{keys.clear();drag=false;};
  const pointerDown=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);};
  let moved=0;const move=e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;moved+=Math.abs(dx)+Math.abs(dy);yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-1.55,1.55);lastX=e.clientX;lastY=e.clientY;};
  const pointerUp=()=>{drag=false;if(moved<5){const dir=new THREE.Vector3();camera.getWorldDirection(dir);travel=camera.position.clone().addScaledVector(dir,12);}moved=0;};
  const canvas=renderer.domElement;canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",pointerUp);canvas.addEventListener("pointercancel",blur);
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);
  const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/Math.max(1,el.clientHeight);camera.updateProjectionMatrix();};resize();window.addEventListener("resize",resize);
  let frame,last=performance.now(),elapsed=0;const forward=new THREE.Vector3(),right=new THREE.Vector3();
  function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;const t=motionOn?elapsed:0;
   camera.rotation.set(pitch,yaw,0);camera.getWorldDirection(forward);forward.y=0;forward.normalize();right.crossVectors(forward,camera.up).normalize();
   const speed=dt*12;if(keys.has("KeyW")||keys.has("ArrowUp"))camera.position.addScaledVector(forward,speed);if(keys.has("KeyS")||keys.has("ArrowDown"))camera.position.addScaledVector(forward,-speed);if(keys.has("KeyD")||keys.has("ArrowRight"))camera.position.addScaledVector(right,speed);if(keys.has("KeyA")||keys.has("ArrowLeft"))camera.position.addScaledVector(right,-speed);if(keys.has("Space"))camera.position.y+=speed;if(keys.has("ShiftLeft"))camera.position.y-=speed;
   if(travel){const delta=travel.clone().sub(camera.position);if(delta.length()<.4)travel=null;else camera.position.addScaledVector(delta.normalize(),speed);}
   if(motionOn&&elapsed<3)camera.position.y=THREE.MathUtils.lerp(28,9,THREE.MathUtils.smoothstep(elapsed,0,3));
   camera.position.x=THREE.MathUtils.clamp(camera.position.x,-145,145);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-145,145);camera.position.y=THREE.MathUtils.clamp(camera.position.y,Math.max(3,height(camera.position.x,camera.position.z)+1.8),95);
   water.uniforms.time.value=t;
   trees.forEach(({x,y,z,h,phase},i)=>{const sway=Math.sin(t*1.7+phase)*.16;dummy.position.set(x+sway*h,y+h,z);dummy.rotation.set(0,phase,sway);dummy.scale.set(h*.43,h*.45,h*.43);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);});leaves.instanceMatrix.needsUpdate=true;
   if(motionOn){for(let i=0;i<count;i++){points[i*3]+=.8*dt;points[i*3+1]-=13*dt;if(points[i*3+1]<0)points[i*3+1]=65;if(points[i*3]>90)points[i*3]=-90;}rainGeo.attributes.position.needsUpdate=true;
   for(const {f,p} of falls){for(let i=1;i<p.length;i+=3){p[i]-=dt*13;if(p[i]<-f.position.y)p[i]=0;}f.geometry.attributes.position.needsUpdate=true;}
   clouds.forEach(c=>{c.position.x+=dt*.9;if(c.position.x>180)c.position.x=-180;});islands.forEach(({rock,y},i)=>rock.position.y=y+Math.sin(t*.3+i)*.35);}
   renderer.render(scene,camera);frame=requestAnimationFrame(tick);}
  frame=requestAnimationFrame(tick);exit.current?.focus();
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();canvas.remove();};
 },[motionOn]);
 return <section className="planet-explorer" role="dialog" aria-modal="true" aria-label="Aetheris exploration"><div ref={host} className="planet-explorer__canvas"/><header><div><small>02 / SURFACE EXPLORATION</small><h2>AETHERIS</h2></div><button ref={exit} onClick={onClose}>RETURN TO ORBIT ↗</button></header>{error&&<p>3D rendering unavailable. Return to orbit to continue.</p>}<footer>DRAG TO LOOK · CLICK TO FLY · WASD TO MOVE · SPACE / SHIFT TO ASCEND / DESCEND · ESC TO EXIT</footer></section>;
}
