import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./GalacticEye.css";

const fragment = `
uniform vec2 resolution, pointer;
uniform float time, travel;
varying vec2 uv0;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
 vec2 p=(uv0-.5)*resolution/min(resolution.x,resolution.y)*2.35;
 p-=pointer*.025*(1.-travel);
 p*=exp(-travel*5.5);
 float r=length(p), a=atan(p.y,p.x);
 float t=time*.075;
 float inner=.235+.025*sin(time*.35);
 float edge=smoothstep(inner,inner+.065,r)*(1.-smoothstep(.91,1.,r));
 float spiral=a+3.6*log(max(r,.035))-t;
 float cloud=fbm(vec2(cos(spiral),sin(spiral))*3.2+vec2(r*9.,t*.3));
 float fibers=fbm(vec2(cos(a-t*.12),sin(a-t*.12))*48.+vec2(r*5.,r*11.));
 float fine=pow(.5+.5*sin(a*230.+fbm(p*12.)*15.+r*9.),5.);
 float arms=pow(.5+.5*cos(spiral*2.+cloud*3.),2.);
 vec3 blue=vec3(.035,.23,.65), cyan=vec3(.12,.68,1.), gold=vec3(1.,.34,.055);
 vec3 col=mix(blue,cyan,clamp(cloud*1.35+fibers*.3,0.,1.));
 col=mix(col,gold,smoothstep(.46,.79,cloud+arms*.24));
 col*=edge*(.20+cloud*1.2+fibers*.65+fine*.35)*(.45+arms*.8);
 float rim=exp(-pow((r-inner-.035)*48.,2.));
 col+=rim*mix(cyan,gold,.5+.5*sin(a*3.+t))* .45;
 col*=1.-.65*smoothstep(.84,1.,r);
 vec2 starUV=vec2(a*55.,log(max(r,.001))*65.-time*.08-travel*65.);
 vec2 cell=floor(starUV), f=fract(starUV)-.5;
 float star=pow(max(0.,1.-length(f)*3.8),5.)*step(.94,hash(cell));
 col+=star*edge*vec3(.8,.9,1.)*1.8;
 float streak=pow(hash(vec2(floor(a*160.),0.)),15.)*pow(.5+.5*sin(log(max(r,.0001))*16.+travel*30.),2.);
 col+=streak*travel*vec3(.25,.55,1.)*1.8;
 col*=1.-smoothstep(.87,1.,travel);
 gl_FragColor=vec4(col,1.);
}`;

export default function GalacticEye({ onEnter }) {
 const host=useRef(null), engine=useRef(null), action=useRef(null);
 const [entering,setEntering]=useState(false);
 const [fallback,setFallback]=useState(false);
 useEffect(()=>{
  const el=host.current;
  let renderer;
  try {renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:"low-power"});}catch{setFallback(true);return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(), camera=new THREE.Camera();
  const geometry=new THREE.PlaneGeometry(2,2);
  const material=new THREE.ShaderMaterial({uniforms:{resolution:{value:new THREE.Vector2()},pointer:{value:new THREE.Vector2()},time:{value:0},travel:{value:0}},vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:fragment});
  scene.add(new THREE.Mesh(geometry,material));
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);material.uniforms.resolution.value.set(el.clientWidth,el.clientHeight);};
  resize();window.addEventListener("resize",resize);
  let frame=0,start=performance.now(),departure=null,finished=false;
  engine.current={enter(){departure=performance.now();},move(x,y){material.uniforms.pointer.value.set(x,y);}};
  const tick=(now)=>{
   if(finished)return;
   material.uniforms.time.value=reduced?0:(now-start)/1000;
   if(departure!==null){const t=Math.min(1,(now-departure)/2400);material.uniforms.travel.value=t*t*(3-2*t);if(t===1){finished=true;action.current?.();return;}}
   renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>{finished=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();engine.current=null;};
 },[]);
 action.current=onEnter;
 const enter=()=>{if(entering)return;if(!engine.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches){onEnter();return;}setEntering(true);engine.current.enter();};
 return <section className={"galactic-eye"+(entering?" galactic-eye--entering":"")} aria-label="Galactic Eye entrance" onPointerMove={e=>engine.current?.move(e.clientX/window.innerWidth*2-1,1-e.clientY/window.innerHeight*2)}>
  <div className="galactic-eye__canvas" ref={host} aria-hidden="true"/>
  {fallback&&<div className="galactic-eye__fallback" aria-hidden="true"/>}
  <button className="galactic-eye__pupil" type="button" autoFocus onClick={enter} disabled={entering} aria-label="Enter dmn.dev through the Galactic Eye"/>
  <div className="galactic-eye__caption"><span>DMN.DEV / 00</span><strong>ENTER THE UNKNOWN</strong><button type="button" onClick={enter} disabled={entering}>Begin the journey <span aria-hidden="true">↗</span></button></div>
 </section>;
}
