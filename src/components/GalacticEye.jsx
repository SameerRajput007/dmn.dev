import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./GalacticEye.css";

function makeEye(count) {
 const pos=new Float32Array(count*3), colors=new Float32Array(count*3), seeds=new Float32Array(count);
 const palette=["#164dba","#19b9da","#21bfa0","#8c53cf","#ff9d36","#ff5225"].map(c=>new THREE.Color(c));
 let seed=719;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const normal=()=>Math.sqrt(-2*Math.log(Math.max(rand(),.00001)))*Math.cos(rand()*Math.PI*2);
 const color=new THREE.Color();
 for(let i=0;i<count;i++){
  const a=rand()*Math.PI*2, layer=rand(), filament=Math.sin(a*31+Math.sin(a*7)*2)*.5+Math.sin(a*83)*.2;
  let radius,z;
  if(layer<.62){radius=1.02+Math.pow(rand(),.8)*2.05+filament*.13;z=normal()*(.16+radius*.11)+Math.sin(a*3+radius)*.18;}
  else if(layer<.88){radius=1.12+normal()*.19+Math.sin(a*5)*.09;z=normal()*.39;}
  else{radius=2.7+Math.pow(rand(),2)*1.05;z=normal()*.55;}
  radius=Math.max(.76,radius);
  const twist=a+radius*.42;
  pos.set([Math.cos(twist)*radius,Math.sin(twist)*radius,z],i*3);
  const band=.5+.5*Math.sin(a*3+radius*2+Math.sin(a*5));
  const index=Math.min(4,Math.floor(band*5));
  color.copy(palette[index]).lerp(palette[index+1],band*5-index);
  if(layer>.62&&layer<.88)color.lerp(palette[4],.55);
  if(rand()<.035)color.setRGB(1,1,1);
  color.multiplyScalar(.45+rand()*.9);
  colors.set([color.r,color.g,color.b],i*3);seeds[i]=rand();
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("color",new THREE.BufferAttribute(colors,3));g.setAttribute("seed",new THREE.BufferAttribute(seeds,1));
 const m=new THREE.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},pixelRatio:{value:1},brush:{value:new THREE.Vector3(100,100,100)},strength:{value:0}},vertexShader:`
 attribute float seed; uniform float time,pixelRatio,strength; uniform vec3 brush; varying vec3 tint; varying float glow;
 void main(){vec3 p=position;float r=length(p.xy);float a=time*.045/(.7+r);p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;
 vec3 d=p-brush;float f=exp(-dot(d,d)*8.)*strength;p+=vec3(-d.y,d.x,sin(length(d)*18.-time*5.)*.18)*f*.55;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((8.+seed*15.)/max(1.,-mv.z),.65,3.6)*pixelRatio;
 tint=color;glow=.48+.52*seed;}`,fragmentShader:`
 varying vec3 tint; varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(tint,glow*exp(-d*d*12.)*(1.-smoothstep(.32,.5,d)));#include <colorspace_fragment>
 }`.replace(";#include",";\n#include")});
 return new THREE.Points(g,m);
}

export default function GalacticEye({onEnter}){
 const host=useRef(null), api=useRef(null), action=useRef(onEnter);
 const [fallback,setFallback]=useState(false),[entering,setEntering]=useState(false);
 action.current=onEnter;
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});}catch{setFallback(true);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x020308);
  const camera=new THREE.PerspectiveCamera(43,1,.03,120);camera.position.z=12;
  const group=new THREE.Group();scene.add(group);
  const eye=makeEye(innerWidth<720?65000:170000);group.add(eye);
  eye.material.uniforms.pixelRatio.value=renderer.getPixelRatio();
  const core=new THREE.Mesh(new THREE.SphereGeometry(.73,48,32),new THREE.MeshBasicMaterial({color:0x010103}));group.add(core);
  const starsG=new THREE.BufferGeometry(), starPos=[];
  for(let i=0;i<2400;i++)starPos.push((Math.random()-.5)*85,(Math.random()-.5)*65,-8-Math.random()*55);
  starsG.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
  const stars=new THREE.Points(starsG,new THREE.PointsMaterial({color:0x9ebde8,size:.065,transparent:true,opacity:.65}));scene.add(stars);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), plane=new THREE.Plane(), hit=new THREE.Vector3(), normal=new THREE.Vector3(), origin=new THREE.Vector3();
  let yaw=0,pitch=0,vx=0,vy=0,hx=0,hy=0,drag=null,departure=null,frame=0,done=false,last=performance.now(),start=last,baseZ=12;
  const resize=()=>{camera.aspect=el.clientWidth/Math.max(1,el.clientHeight);baseZ=12/Math.min(1,camera.aspect);camera.position.z=baseZ;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};resize();window.addEventListener("resize",resize);
  const pointer=(e)=>{const b=el.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(ndc,camera);};
  const move=e=>{if(departure!==null)return;pointer(e);hx=ndc.x;hy=ndc.y;
   if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.distance+=Math.hypot(dx,dy);yaw+=dx*.008;pitch+=dy*.008;vx=dx*.008;vy=dy*.008;drag.x=e.clientX;drag.y=e.clientY;}
   group.updateMatrixWorld(true);normal.set(0,0,1).applyQuaternion(group.quaternion);plane.setFromNormalAndCoplanarPoint(normal,origin);
   if(ray.ray.intersectPlane(plane,hit)){eye.material.uniforms.brush.value.copy(group.worldToLocal(hit));eye.material.uniforms.strength.value=1;}
   el.style.cursor=drag?"grabbing":ray.intersectObject(core).length?"pointer":"grab";
  };
  const enter=()=>{if(departure!==null)return;if(reduced){action.current();return;}departure=performance.now();setEntering(true);};
  const down=e=>{if(departure!==null||e.button!==0)return;pointer(e);drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0,center:ray.intersectObject(core).length>0};vx=vy=0;el.setPointerCapture(e.pointerId);};
  const up=e=>{if(!drag||drag.id!==e.pointerId)return;pointer(e);const click=drag.distance<7&&drag.center&&ray.intersectObject(core).length>0;drag=null;if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);if(click)enter();};
  const cancel=()=>{drag=null;vx=vy=0;};
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",cancel);
  api.current={enter};
  const tick=now=>{if(done)return;const dt=Math.min(.05,(now-last)/1000);last=now;
   if(!drag&&!reduced){yaw+=vx*dt*45;pitch+=vy*dt*45;vx*=Math.exp(-dt*5);vy*=Math.exp(-dt*5);}
   group.rotation.set(pitch+(reduced?0:-hy*.12),yaw+(reduced?0:hx*.16),0);
   eye.material.uniforms.time.value=reduced?0:(now-start)/1000;eye.material.uniforms.strength.value*=Math.exp(-dt*2.8);
   if(departure!==null){const t=Math.min(1,(now-departure)/2100);camera.position.z=THREE.MathUtils.lerp(baseZ,.08,t*t);core.scale.setScalar(Math.max(.001,1-t*1.3));if(t===1){done=true;action.current();return;}}
   renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);
  return()=>{done=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",cancel);eye.geometry.dispose();eye.material.dispose();core.geometry.dispose();core.material.dispose();starsG.dispose();stars.material.dispose();renderer.dispose();renderer.domElement.remove();api.current=null;};
 },[]);
 return <section className={"galactic-eye"+(entering?" galactic-eye--entering":"")} aria-label="Interactive three-dimensional Galactic Eye">
 <div className="galactic-eye__canvas" ref={host} style={{touchAction:"none"}}/>
 {fallback&&<div className="galactic-eye__fallback" aria-hidden="true"/>}
 <button type="button" className="galactic-eye__pupil" style={fallback?{}:{pointerEvents:"none",width:"12vmin",height:"12vmin"}} aria-label="Enter through the central pupil" disabled={entering} onClick={()=>api.current?api.current.enter():onEnter()}/>
 <div className="galactic-eye__caption" style={{pointerEvents:"none"}}><span>DMN.DEV / 00</span><strong>ENTER THE UNKNOWN</strong><span>DRAG TO EXPLORE · CLICK THE PUPIL TO ENTER</span></div>
 </section>;
}
