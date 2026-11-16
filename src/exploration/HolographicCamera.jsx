import {useEffect,useRef} from "react";
import * as THREE from "three";
import {landscapeProfile,generateCloud} from "./holographicCloud.js";

import {createCloudScheduler} from "./cloudScheduler.js";
const requestCloud=createCloudScheduler(()=>new Worker(new URL("./holographicCloud.worker.js",import.meta.url),{type:"module"}),2);
const cloudCache=new Map();
const CACHE_LIMIT=8;
const CACHE_BYTES=96*1024*1024;
const cloudBytes=data=>data.position.byteLength+data.color.byteLength+data.kind.byteLength;
function cacheCloud(key,data){
 cloudCache.delete(key);
 if(cloudBytes(data)>CACHE_BYTES)return;
 cloudCache.set(key,data);
 let bytes=0;for(const value of cloudCache.values())bytes+=cloudBytes(value);
 while(cloudCache.size>CACHE_LIMIT||bytes>CACHE_BYTES){
  const oldest=cloudCache.keys().next().value;
  bytes-=cloudBytes(cloudCache.get(oldest));cloudCache.delete(oldest);
 }
}
export default function HolographicCamera({planet="aetheris",area,sector,camera,motionOn,preview=false,overview=false,mobile=false,touchLook=true,theme}){
 const host=useRef(null),touchLookRef=useRef(touchLook);
 touchLookRef.current=touchLook;
 useEffect(()=>{
 const el=host.current;
 let renderer;
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(75,1,.1,350);
 cam.rotation.order="YXZ";
 const {ground}=landscapeProfile(planet,area);
 const reference=planet==="inkfall"&&area===0?sector*2+camera:-1;
 const cacheKey=[planet,area,preview,planet==="inkfall"&&area===0?sector*2+camera:-1,...(mobile?["mobile"]:[])].join(":");
 const cached=cloudCache.get(cacheKey);
 if(cached){cloudCache.delete(cacheKey);cloudCache.set(cacheKey,cached);}
 let cancelRequest=null,disposed=false,cleanupScene=null;
 const mount=data=>{
 if(disposed)return;
 try{renderer=new THREE.WebGLRenderer({antialias:false});}catch{el.dataset.cloudError="true";return;}
 renderer.setPixelRatio(mobile?1:preview?1:Math.min(window.devicePixelRatio,1.25));
 renderer.setClearColor(mobile&&theme==="light"?0xe7eff2:0x020a10);
 el.appendChild(renderer.domElement);
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(data.position,3));geo.setAttribute("color",new THREE.BufferAttribute(data.color,3));geo.setAttribute("kind",new THREE.BufferAttribute(data.kind,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:true,blending:THREE.NormalBlending,vertexColors:true,uniforms:{time:{value:0},pixel:{value:renderer.getPixelRatio()},mobileLight:{value:mobile&&theme==="light"?1:0}},vertexShader:`attribute float kind;uniform float time;uniform float pixel;varying vec3 tint;varying float glow;void main(){vec3 p=position;if(kind==7.){float q=p.x*.25+sin(p.z*.045)*1.4-time*2.;float w=pow(max(0.,sin(q)),5.);p.y+=w*3.4+sin(p.x*.11+p.z*.08-time)*.65;glow=w;}if(kind==8.){p.x+=sin(time*.12+p.z*.025)*12.;p.y+=sin(time*.3+p.x*.03)*.8;}if(kind==4.){float q=p.x*.25+sin(p.z*.045)*1.4-time*2.;float w=pow(max(0.,sin(q)),5.);p.y+=w*3.4+sin(p.x*.11+p.z*.08-time)*.65;p.x+=w*1.4;tint=mix(color,vec3(.95),smoothstep(.45,.95,w));}if(kind==5.){float a=time*(.18+.6/(1.+p.y*.08));p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;}if(kind==6.)p.x+=sin(time*.15+p.z*.02)*8.;if(kind==1.)p.y+=sin(p.z*.6-time*2.)*.22;if(kind==2.)p.x+=sin(time+p.y*.2)*.24;if(kind==3.)p.y-=fract(time*.45+position.x*.73)*2.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(145./max(1.,-mv.z),1.35,4.5)*pixel;if(kind!=4.)tint=color;glow=(kind==7.?smoothstep(.35,.85,pow(max(0.,sin(position.x*.25+sin(position.z*.045)*1.4-time*2.)),5.)):kind==8.?.12:kind==6.?.35:1.)*(.85+.15*exp(-(16.*sin(length(p.xz)*.045-time*.7)*sin(length(p.xz)*.045-time*.7))));}`,fragmentShader:mobile?`uniform float mobileLight;varying vec3 tint;varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.48)discard;gl_FragColor=vec4(tint*(1.-mobileLight*.6),(1.-smoothstep(.1,.5,d))*glow*.95);}`:`varying vec3 tint;varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.48)discard;gl_FragColor=vec4(tint,(1.-smoothstep(.1,.5,d))*glow*.95);}`});
 scene.add(new THREE.Points(geo,mat));
 const angle=sector*Math.PI/2+camera*.36;const radius=overview?100:camera?32:78;const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;cam.position.set(x,ground(x,z)+(overview?65:camera?4:35),z);const targetAngle=sector*Math.PI/2;const tx=Math.sin(targetAngle)*45,tz=Math.cos(targetAngle)*45;cam.lookAt(tx,ground(tx,tz)+(camera?8:12),tz);
 if(reference===0){cam.position.set(24,6,0);cam.lookAt(-55,3,0);}
 if(reference===1){cam.position.set(12,85,12);cam.lookAt(8,0,-5);}
 if(reference===2){cam.position.set(0,12,115);cam.lookAt(0,43,0);}
 if(reference===3){cam.position.set(55,42,65);cam.lookAt(-15,15,-30);}
 if(reference===4){cam.position.set(45,65,95);cam.lookAt(-25,52,-40);}
 if(reference===5){cam.position.set(0,4,24);cam.lookAt(0,13,-20);}
 const resize=()=>{renderer.setSize(el.clientWidth,Math.max(1,el.clientHeight));cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let drag=null,frame;const down=e=>{drag=[e.clientX,e.clientY];if(!mobile||e.pointerType!=="touch"||touchLookRef.current)el.setPointerCapture(e.pointerId);};const move=e=>{if(!drag)return;if(mobile&&e.pointerType==="touch"&&!touchLookRef.current&&Math.abs(e.clientY-drag[1])>Math.abs(e.clientX-drag[0]))return;cam.rotation.y-=(e.clientX-drag[0])*.004;if(!mobile||e.pointerType!=="touch"||touchLookRef.current)cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x-(e.clientY-drag[1])*.004,-1.56,1.56);drag=[e.clientX,e.clientY];};const up=()=>{drag=null;};const wheel=e=>{if(mobile&&!touchLookRef.current)return;e.preventDefault();cam.fov=THREE.MathUtils.clamp(cam.fov+e.deltaY*.04,35,105);cam.updateProjectionMatrix();};const key=e=>{if(mobile&&["+","-"].includes(e.key)){e.preventDefault();cam.fov=THREE.MathUtils.clamp(cam.fov+(e.key==="+"?-5:5),35,105);cam.updateProjectionMatrix();return;}if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();cam.rotation.y+=(e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0);cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0),-1.56,1.56);};
 el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("keydown",key);
 let lastDraw=-Infinity;let lastView="";
 let previousFrame=0,frameAverage=16.7,samples=0,lastAdjustment=0;
 const maxPixel=Math.min(window.devicePixelRatio||1,mobile?1:1.25),minPixel=Math.min(maxPixel,.75);
 function adapt(now){
  if(preview||!motionOn||document.hidden){previousFrame=0;return;}
  if(previousFrame){const dt=now-previousFrame;if(dt<100){frameAverage=frameAverage*.95+dt*.05;samples++;}}
  previousFrame=now;
  if(samples<60||now-lastAdjustment<2500)return;
  const current=renderer.getPixelRatio();
  const next=frameAverage>25?Math.max(minPixel,current-.15):frameAverage<18?Math.min(maxPixel,current+.1):current;
  if(Math.abs(next-current)>.01){renderer.setPixelRatio(next);resize();mat.uniforms.pixel.value=next;}
  lastAdjustment=now;samples=0;
 }
 let inView=true;const visibility=mobile?new IntersectionObserver(([e])=>{inView=e.isIntersecting;}):null;visibility?.observe(el);
 const start=performance.now();const total=data.kind.length;if(!preview)geo.setDrawRange(0,Math.min(total,180000));const tick=now=>{adapt(now);mat.uniforms.time.value=motionOn?(now-start)/1000:0;if(!preview)geo.setDrawRange(0,Math.min(total,mobile?160000:Math.floor(180000+(now-start)*1500)));const view=[cam.rotation.x,cam.rotation.y,cam.fov,el.clientWidth,el.clientHeight,geo.drawRange.count].join(":");if(inView&&!document.hidden&&(!mobile||now-lastDraw>33)&&(!preview||now-lastDraw>150)&&(motionOn||view!==lastView)){renderer.render(scene,cam);lastDraw=now;lastView=view;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
 cleanupScene=()=>{cancelAnimationFrame(frame);visibility?.disconnect();ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("wheel",wheel);el.removeEventListener("keydown",key);geo.dispose();mat.dispose();};
 };
 const options={planet,area,sector,camera,preview,...(mobile?{compact:true}:{})};
 const ready=data=>{if(disposed)return;cacheCloud(cacheKey,data);mount(data);};
 const fail=()=>{if(disposed)return;el.dataset.cloudError="true";renderer?.domElement.setAttribute("aria-label","Landscape unavailable");};
 if(cached)mount(cached);
 else if(typeof Worker==="undefined"){try{ready(generateCloud(options));}catch{fail();}}
 else cancelRequest=requestCloud(cacheKey,options,ready,fail);
 return()=>{disposed=true;cancelRequest?.();cleanupScene?.();renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();delete el.dataset.cloudError;};
 },[planet,area,sector,camera,motionOn,preview,overview,mobile,theme]);
 return <div className={preview?"cc-holo-preview":"cc-panorama"} ref={host} tabIndex={preview?undefined:0} role={preview?undefined:"group"} aria-hidden={preview?true:undefined} aria-label={preview?undefined:"Interactive holographic landscape. Drag or use arrow keys to look around."} style={preview?{width:"100%",height:"100%",position:"absolute",inset:0,pointerEvents:"none"}:{touchAction:mobile&&!touchLook?"pan-y":"none",cursor:"grab",position:"relative",minHeight:240}}/>;
}
