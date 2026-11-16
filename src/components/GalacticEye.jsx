import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import "./GalacticEye.css";

// The camera remains inside this environment. A photographic projection
// is blended into a continuous spherical sky, with inexpensive animated gas.
const fragment=`
uniform sampler2D photo,cloudPhoto;
uniform float ready,cloudReady,time,travel;
varying vec3 direction;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .53*n(p)+.27*n(p*2.1)+.13*n(p*4.3)+.07*n(p*8.7);}
void main(){
 vec3 d=normalize(direction);
 vec3 q=d*4.+vec3(time*.009,0.,0.);
 float gas=fb(q+fb(q*1.7)*1.8);
 float detail=fb(q*3.5);
 vec3 col=mix(vec3(.005,.018,.055),vec3(.025,.29,.36),smoothstep(.25,.7,gas));
 col=mix(col,vec3(.75,.28,.045),smoothstep(.52,.82,gas+detail*.12));
 col*=.28+detail*.85;
 // Triplanar photographic cloud mapping avoids longitude seams.
 vec3 w=pow(abs(d),vec3(5.));w/=w.x+w.y+w.z;
 vec3 c=texture2D(cloudPhoto,d.yz*.45+.5).rgb*w.x+texture2D(cloudPhoto,d.xz*.45+.5).rgb*w.y+texture2D(cloudPhoto,d.xy*.45+.5).rgb*w.z;
 col=mix(col,c*.67,cloudReady*.85);
 // Forward portal is a rectilinear projection, not a floating plane.
 vec2 uv=.5+d.xy/max(.01,-d.z)*.43;
 float mask=(1.-smoothstep(.43,.52,max(abs(uv.x-.5),abs(uv.y-.5))))*smoothstep(.05,.55,-d.z);
 vec3 eye=texture2D(photo,clamp(uv,0.,1.)).rgb;
 // Preserve the continuous cosmic background in the forward direction too.
 col*=1.-smoothstep(.78,1.,travel);
 gl_FragColor=vec4(col,1.);
}`;
export default function GalacticEye({onEnter}){
 const host=useRef(null),api=useRef(null),action=useRef(onEnter);
 const [fallback,setFallback]=useState(false),[entering,setEntering]=useState(false);
 action.current=onEnter;
 useEffect(()=>{
 const el=host.current;let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance"});}catch{setFallback(true);return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));el.appendChild(renderer.domElement);
 const failed=()=>{api.current=null;setEntering(false);setFallback(true);};
 renderer.domElement.addEventListener("webglcontextlost",failed);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1,.05,500);
 const uniforms={photo:{value:null},cloudPhoto:{value:null},ready:{value:0},cloudReady:{value:0},time:{value:0},travel:{value:0}};
 const geometry=new THREE.SphereGeometry(100,48,32);
 const material=new THREE.ShaderMaterial({uniforms,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:fragment});
 const sky=new THREE.Mesh(geometry,material);sky.renderOrder=-10;scene.add(sky);
 let disposed=false;
 const load=(url,key,flag)=>{const t=new THREE.TextureLoader().load(url,()=>{if(!disposed)uniforms[flag].value=1;},undefined,()=>{});uniforms[key].value=t;return t;};
 const photo=load("/eye.jpg","photo","ready");
 // Preserve the approved procedural fallback without requesting the absent asset.
 const cloud=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);
 cloud.needsUpdate=true;uniforms.cloudPhoto.value=cloud;
 // cloudReady stays zero, matching the existing failed-load appearance.
 const positions=[],colors=[];const color=new THREE.Color();
 for(let i=0;i<4800;i++){const y=Math.random()*2-1,a=Math.random()*Math.PI*2,r=20+Math.random()*65,k=Math.sqrt(1-y*y);const x=k*Math.cos(a),z=k*Math.sin(a);if(z<-.75&&Math.hypot(x,y)<.28)continue;positions.push(x*r,y*r,z*r);color.set(i%5===0?0xffbc75:0xb8dcff).multiplyScalar(.4+Math.random()*.6);colors.push(color.r,color.g,color.b);}
 const sg=new THREE.BufferGeometry();sg.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));sg.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
 const sm=new THREE.PointsMaterial({size:.10,vertexColors:true,transparent:true,opacity:.8,depthWrite:false});const stars=new THREE.Points(sg,sm);scene.add(stars);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let yaw=0,pitch=0,hx=0,hy=0,drag=null,departure=null,frame=0,start=performance.now();
 const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),portal=new THREE.Vector3(0,0,-1);
 const resize=()=>{camera.aspect=el.clientWidth/Math.max(1,el.clientHeight);camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};resize();window.addEventListener("resize",resize);
 const center=e=>{const b=el.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);camera.updateMatrixWorld();ray.setFromCamera(ndc,camera);return ray.ray.direction.dot(portal)>.994;};
 const enter=()=>{if(departure!==null)return;if(reduced){action.current();return;}departure=performance.now();setEntering(true);};
 const down=e=>{if(e.button!==0||departure!==null)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0,center:center(e)};el.setPointerCapture(e.pointerId);};
 const move=e=>{if(departure!==null)return;center(e);hx=ndc.x;hy=ndc.y;if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.distance+=Math.hypot(dx,dy);yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-1.55,1.55);drag.x=e.clientX;drag.y=e.clientY;}el.style.cursor=drag?"grabbing":"pointer";};
 const up=e=>{if(!drag||drag.id!==e.pointerId)return;const click=drag.distance<7;drag=null;if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);if(click)enter();};
 const cancel=()=>{drag=null;};
 el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",cancel);
 api.current={enter};
 const tick=now=>{if(disposed)return;camera.rotation.order="YXZ";camera.rotation.set(pitch+(reduced?0:hy*.025),yaw-(reduced?0:hx*.035),0);
 uniforms.time.value=reduced?0:(now-start)/1000;
 if(departure!==null){const t=Math.min(1,(now-departure)/2000);uniforms.travel.value=t;camera.fov=72-60*t*t;camera.updateProjectionMatrix();if(t===1){action.current();return;}}
 try{renderer.render(scene,camera);}catch{failed();return;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
 return()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",cancel);photo.dispose();cloud.dispose();geometry.dispose();material.dispose();sg.dispose();sm.dispose();renderer.domElement.removeEventListener("webglcontextlost",failed);renderer.dispose();renderer.domElement.remove();api.current=null;};
 },[]);
 return <section className={"galactic-eye"+(entering?" galactic-eye--entering":"")} aria-label="Immersive cosmic environment" onClick={fallback?()=>onEnter():undefined}><div className="galactic-eye__canvas" ref={host} style={{touchAction:"none"}}/>{fallback&&<div className="galactic-eye__fallback"/>}<button className="galactic-eye__pupil" style={fallback?{}:{pointerEvents:"none"}} aria-label="Enter the website" disabled={entering} onClick={e=>{e.stopPropagation();api.current?api.current.enter():onEnter();}}/><div className="galactic-eye__caption" style={{pointerEvents:"none"}}><span>DMN.DEV / 00</span><strong>ENTER THE UNKNOWN</strong><span>DRAG TO LOOK AROUND · CLICK ANYWHERE TO ENTER</span></div></section>;
}
