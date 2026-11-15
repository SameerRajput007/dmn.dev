import {useEffect,useRef} from "react";
import * as THREE from "three";

export default function HolographicCamera({area,sector,camera,motionOn,preview=false}){
 const host=useRef(null);
 useEffect(()=>{
 const el=host.current;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false});}catch{el.textContent="WEBGL UNAVAILABLE";return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));
 renderer.setClearColor(0x020a10);
 el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(75,1,.1,350);
 cam.rotation.order="YXZ";
 let seed=12345+area*991;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const river=z=>12*Math.sin(z*.038+area*.4);
 const ground=(x,z)=>{const d=Math.abs(x-river(z));return -4+Math.min(1,d/24)*(8+5*Math.sin(z*.055)+4*Math.cos(x*.08))+18*Math.exp(-((x-48)**2+(z+30)**2)/1400)+24*Math.exp(-((x+55)**2+(z-42)**2)/1800)+1.2*Math.sin(x*.27)*Math.cos(z*.22);};
 const pos=[],colors=[],types=[];let sampleIndex=0;
 const color=new THREE.Color();
 function point(x,y,z,t,c){if(preview&&sampleIndex++%8!==0)return;pos.push(x,y,z);color.setHex(c);const shade=.65+.35*Math.sin(x*.31+z*.23+y*.6)**2;colors.push(color.r*shade,color.g*shade,color.b*shade);types.push(t);}
 const terrainColor=y=>y<0?0x237c9b:y<7?0x4fa99a:y<17?0x8ed6a0:0xc8f5d5;
 for(let iz=0;iz<640;iz++)for(let ix=0;ix<640;ix++){const x=(ix/639-.5)*220+(rnd()-.5)*.25,z=(iz/639-.5)*220+(rnd()-.5)*.25,y=ground(x,z);if(Math.abs(x-river(z))>6)point(x,y,z,0,terrainColor(y));}
 for(let i=0;i<85000;i++){const z=(rnd()-.5)*215,x=river(z)+(rnd()-.5)*12;point(x,-2.6,z,1,0x287db8);}
 function branch(x,y,z,dx,dy,dz,r,depth){
 const len=Math.hypot(dx,dy,dz),n=Math.ceil(len*85);
 for(let j=0;j<n;j++){const t=rnd(),a=rnd()*6.283,rad=r*(1-t*.85);point(x+dx*t+Math.cos(a)*rad,y+dy*t,z+dz*t+Math.sin(a)*rad,0,0xb5d7c2);}
 if(depth>0){for(let k=0;k<3;k++){const t=.48+k*.23,a=rnd()*6.283;branch(x+dx*t,y+dy*t,z+dz*t,Math.cos(a)*len*.43,len*.45,Math.sin(a)*len*.43,r*.46,depth-1);}}
 else{for(let j=0;j<180;j++){const a=rnd()*6.283,v=rnd()*2-1,rr=Math.cbrt(rnd())*len*.7;point(x+dx+rr*Math.cos(a)*Math.sqrt(1-v*v),y+dy+rr*v,z+dz+rr*Math.sin(a)*Math.sqrt(1-v*v),2,0x9ee5a4);}}
 }
 for(let i=0;i<115;i++){const x=(rnd()-.5)*195,z=(rnd()-.5)*195;if(Math.abs(x-river(z))<9)continue;const h=8+rnd()*15;branch(x,ground(x,z),z,(rnd()-.5)*2,h,(rnd()-.5)*2,.25+rnd()*.25,2);}
 if(area===0||area===7){for(let k=0;k<7;k++){const a=k*2.39996,x=Math.cos(a)*(35+rnd()*50),z=Math.sin(a)*(35+rnd()*50),y=35+rnd()*25,r=9+rnd()*12;for(let j=0;j<35000;j++){const u=rnd()*6.283,v=rnd(),rad=r*Math.sqrt(1-v*v)*(1+.14*Math.sin(u*7)+.08*Math.cos(v*32));point(x+rad*Math.cos(u),y-v*r*1.8,z+rad*Math.sin(u),0,0x91cdd0);}for(let j=0;j<10000;j++){const u=rnd()*6.283,rr=r*Math.sqrt(rnd());point(x+rr*Math.cos(u),y+2*Math.sin(rr*.4),z+rr*Math.sin(u),0,0x9ee5a4);}for(let j=0;j<8000;j++){const v=rnd();point(x+r*.65+(rnd()-.5)*1.3,y-v*(y-ground(x,z)),z+(rnd()-.5)*1.6,3,0xc6ffff);}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));geo.setAttribute("kind",new THREE.Float32BufferAttribute(types,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:true,blending:THREE.NormalBlending,vertexColors:true,uniforms:{time:{value:0},pixel:{value:renderer.getPixelRatio()}},vertexShader:`attribute float kind;uniform float time;uniform float pixel;varying vec3 tint;varying float glow;void main(){vec3 p=position;if(kind==1.)p.y+=sin(p.z*.6-time*2.)*.22;if(kind==2.)p.x+=sin(time+p.y*.2)*.24;if(kind==3.)p.y-=fract(time*.45+position.x*.73)*2.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(105./max(1.,-mv.z),1.15,3.8)*pixel;tint=color;glow=.85+.15*exp(-pow(sin(length(p.xz)*.045-time*.7)*4.,2.));}`,fragmentShader:`varying vec3 tint;varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.48)discard;gl_FragColor=vec4(tint,(1.-smoothstep(.1,.5,d))*glow*.95);}`});
 scene.add(new THREE.Points(geo,mat));
 const grid=new THREE.GridHelper(220,44,0x14535c,0x10313a);grid.position.y=-9;
 const angle=sector*Math.PI/2+area*.31+camera*.48;const radius=camera?32:65;const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;cam.position.set(x,ground(x,z)+(camera?3:36),z);cam.lookAt(river(z*.25),camera?8:14,z*.25);
 const resize=()=>{renderer.setSize(el.clientWidth,Math.max(1,el.clientHeight));cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let drag=null,frame;const down=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);};const move=e=>{if(!drag)return;cam.rotation.y-=(e.clientX-drag[0])*.004;cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x-(e.clientY-drag[1])*.004,-1.56,1.56);drag=[e.clientX,e.clientY];};const up=()=>{drag=null;};const wheel=e=>{e.preventDefault();cam.fov=THREE.MathUtils.clamp(cam.fov+e.deltaY*.04,35,105);cam.updateProjectionMatrix();};const key=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();cam.rotation.y+=(e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0);cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0),-1.56,1.56);};
 el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("keydown",key);
 let lastDraw=-Infinity;const start=performance.now();const tick=now=>{mat.uniforms.time.value=motionOn?(now-start)/1000:0;if(!preview||now-lastDraw>100){renderer.render(scene,cam);lastDraw=now;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("wheel",wheel);el.removeEventListener("keydown",key);geo.dispose();mat.dispose();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[area,sector,camera,motionOn,preview]);
 return <div className={preview?"cc-holo-preview":"cc-panorama"} ref={host} tabIndex={preview?-1:0} aria-label="Interactive holographic landscape. Drag or use arrow keys to look around." style={preview?{width:"100%",height:"100%",position:"absolute",inset:0,pointerEvents:"none"}:{touchAction:"none",cursor:"grab",position:"relative",minHeight:240}}/>;
}
