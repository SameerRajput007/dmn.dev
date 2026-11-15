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
 const ground=(x,z)=>2*Math.sin(x*.045)+3*Math.cos(z*.06)+2*Math.sin((x+z)*.09)-5*Math.exp(-Math.pow((x-9*Math.sin(z*.045))/9,2));
 const pos=[],colors=[],types=[]; const density=1; let sampleIndex=0;
 const color=new THREE.Color();
 function point(x,y,z,t,c){if(preview&&sampleIndex++%6!==0)return;pos.push(x,y,z);color.setHex(c);colors.push(color.r,color.g,color.b);types.push(t);}
 for(let i=0;i<260000*density;i++){const x=(rnd()-.5)*210,z=(rnd()-.5)*210;point(x,ground(x,z),z,0,0x218e91);}
 for(let i=0;i<48000*density;i++){const z=(rnd()-.5)*200,x=9*Math.sin(z*.045)+(rnd()-.5)*12;point(x,ground(x,z)+.6,z,1,0x7cfff0);}
 for(let i=0;i<230;i++){
 const x=(rnd()-.5)*175,z=(rnd()-.5)*175;if(Math.abs(x-9*Math.sin(z*.045))<10)continue;
 const y=ground(x,z),h=5+rnd()*12;
 for(let j=0;j<420*density;j++){const a=rnd()*6.283;point(x+Math.cos(a)*.3,y+rnd()*h,z+Math.sin(a)*.3,0,0x42c9ac);}
 for(let j=0;j<1800*density;j++){const a=rnd()*6.283,v=rnd()*2-1,r=Math.sqrt(rnd())*h*.34;point(x+r*Math.sqrt(1-v*v)*Math.cos(a),y+h+r*v,z+r*Math.sqrt(1-v*v)*Math.sin(a),2,0x54e8bc);}
 }
 for(let k=0;k<12;k++){
 const a=k*2.39996,x=Math.cos(a)*(27+rnd()*65),z=Math.sin(a)*(27+rnd()*65),y=23+rnd()*34,r=6+rnd()*12;
 for(let j=0;j<18000*density;j++){const u=rnd()*6.283,v=rnd(),rad=r*Math.sqrt(1-v*v)*(0.8+.2*Math.sin(u*5));point(x+rad*Math.cos(u),y-v*r*1.7,z+rad*Math.sin(u),0,0x43a9bd);}
 for(let j=0;j<4500*density;j++){const u=rnd()*6.283,rr=r*Math.sqrt(rnd());point(x+rr*r*Math.cos(u),y+Math.sin(rr)*.7,z+rr*r*Math.sin(u),0,0x9affce);}
 for(let j=0;j<850;j++){const v=rnd();point(x+r*.7+(rnd()-.5)*1.2,y-v*(y-ground(x,z)),z+(rnd()-.5)*1.6,3,0xb5ffff);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));geo.setAttribute("kind",new THREE.Float32BufferAttribute(types,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,uniforms:{time:{value:0},pixel:{value:renderer.getPixelRatio()}},vertexShader:`attribute float kind;uniform float time;uniform float pixel;varying vec3 tint;varying float glow;void main(){vec3 p=position;if(kind==1.)p.y+=sin(p.z*.6-time*2.)*.22;if(kind==2.)p.x+=sin(time+p.y*.2)*.24;if(kind==3.)p.y-=fract(time*.45+position.x*.73)*2.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(165./max(1.,-mv.z),1.5,5.)*pixel;tint=color;glow=.65+.35*exp(-pow(sin(length(p.xz)*.045-time*.7)*4.,2.));}`,fragmentShader:`varying vec3 tint;varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(tint,(1.-smoothstep(.1,.5,d))*glow*.95);}`});
 scene.add(new THREE.Points(geo,mat));
 const grid=new THREE.GridHelper(220,44,0x14535c,0x10313a);grid.position.y=-9;if(!preview)scene.add(grid);
 const angle=sector*Math.PI/2;cam.position.set(Math.sin(angle)*22+(camera?9:0),camera?9:25,Math.cos(angle)*22);cam.lookAt(0,12,0);
 const resize=()=>{renderer.setSize(el.clientWidth,Math.max(1,el.clientHeight));cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let drag=null,frame;const down=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);};const move=e=>{if(!drag)return;cam.rotation.y-=(e.clientX-drag[0])*.004;cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x-(e.clientY-drag[1])*.004,-1.56,1.56);drag=[e.clientX,e.clientY];};const up=()=>{drag=null;};const wheel=e=>{e.preventDefault();cam.fov=THREE.MathUtils.clamp(cam.fov+e.deltaY*.04,35,105);cam.updateProjectionMatrix();};const key=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();cam.rotation.y+=(e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0);cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0),-1.56,1.56);};
 el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("keydown",key);
 let lastDraw=-Infinity;const start=performance.now();const tick=now=>{mat.uniforms.time.value=motionOn?(now-start)/1000:0;if(!preview||now-lastDraw>100){renderer.render(scene,cam);lastDraw=now;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("wheel",wheel);el.removeEventListener("keydown",key);geo.dispose();mat.dispose();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[area,sector,camera,motionOn,preview]);
 return <div className={preview?"cc-holo-preview":"cc-panorama"} ref={host} tabIndex={preview?-1:0} aria-label="Interactive holographic landscape. Drag or use arrow keys to look around." style={preview?{width:"100%",height:"100%",position:"absolute",inset:0,pointerEvents:"none"}:{touchAction:"none",cursor:"grab",position:"relative",minHeight:240}}/>;
}
