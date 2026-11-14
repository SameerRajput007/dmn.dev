import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./GalacticEye.css";

const fragment = `
uniform vec2 resolution, pointer;
uniform float time, travel;
uniform vec4 wakes[12];
uniform sampler2D nebula;
uniform float photoReady;
uniform sampler2D outerNebula;
uniform float outerReady;
varying vec2 uv0;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float stars(vec2 p,float scale,float threshold){
 vec2 q=p*scale, id=floor(q);
 vec2 center=vec2(hash(id+13.),hash(id+41.))*.65+.175;
 float h=hash(id), d=length(fract(q)-center);
 return step(threshold,h)*(exp(-d*d*180.)+exp(-d*d*22.)*.12)*(.55+.45*sin(time*(.5+h)+h*93.));
}
void main(){
 vec2 aspect=resolution/min(resolution.x,resolution.y);
 vec2 screen=(uv0-.5)*aspect*2.35;
 vec2 p=screen;
 float originalRadius=length(p);
 // Local traveling waves and vortices, accumulated along the brush path.
 for(int i=0;i<12;i++){
  vec4 w=wakes[i];
  float age=max(0.,time-w.z);
  vec2 d=screen-w.xy*aspect*1.175;
  float dist=length(d);
  float decay=exp(-age*2.1)*w.w;
  float wave=sin(dist*72.-age*13.)*exp(-pow((dist-age*.14)*19.,2.));
  float local=exp(-dist*dist*125.);
  float brush=1.-smoothstep(.10,.23,dist);
  p+=(d/(dist+.035)*wave*.022+vec2(-d.y,d.x)*local*.65)*decay*brush*(1.-travel);
 }
 p*=exp(-travel*5.5);
 vec2 photoUV=.5+p*.29;
 float drift=.018*sin(time*.15);
 photoUV+=vec2(-p.y,p.x)*drift*exp(-dot(p,p)*.7);
 vec3 photo=texture2D(nebula,clamp(photoUV,0.,1.)).rgb;
 float photoMask=1.-smoothstep(1.12,1.65,length(p));
 float r=length(p), a=atan(p.y,p.x), t=time*.065;
 float inner=.245;
 float edge=smoothstep(inner,inner+.035,r)*(1.-smoothstep(.965,1.,r));
 float spiral=a+4.1*log(max(r,.035))-t;
 float dust=fbm(p*13.+vec2(t*.15,0.));
 float arms=pow(.5+.5*cos(spiral*2.+dust*2.2),4.);
 float filaments=fbm(vec2(cos(a),sin(a))*65.+vec2(r*9.,r*17.));
 float rays=pow(.5+.5*sin(a*175.+filaments*8.+r*5.),6.);
 float fine=pow(.5+.5*sin(a*370.+dust*12.+r*13.),8.);
 float radial=pow(clamp(filaments*1.25+rays*.35+fine*.20,0.,1.),2.);
 float lanes=1.-smoothstep(.38,.70,fbm(p*22.+vec2(arms*2.,0.)));
 vec3 blue=vec3(.025,.11,.38), cyan=vec3(.16,.65,1.), gold=vec3(1.,.40,.095);
 vec3 col=mix(blue,cyan,clamp(radial+arms*.35,0.,1.));
 col=mix(col,gold,smoothstep(.48,.9,arms*.72+dust*.55));
 col*=edge*(.10+radial*1.1+arms*1.25)*(.4+lanes*.6);
 float collar=exp(-pow((r-inner-.075)*19.,2.))*(.3+radial);
 col+=edge*collar*mix(cyan,gold,.5+.5*sin(a*5.+dust*4.))*.55;
 col+=edge*exp(-pow((r-.94)*32.,2.))*vec3(.08,.19,.35)*(.4+radial);
 float star=stars(p,95.,.91)*.65+stars(p,48.,.96)*1.4+stars(p,22.,.985)*2.5;
 col+=edge*star*mix(vec3(.65,.83,1.),vec3(1.,.79,.48),dust)*(.65+arms*.8);
 // Keep the central pupil and outer silhouette unmistakably dark.
 col*=smoothstep(inner-.015,inner+.025,r);
 float streak=pow(hash(vec2(floor(a*180.),0.)),13.)*pow(.5+.5*sin(log(max(r,.0001))*16.+travel*30.),2.);
 col+=streak*travel*vec3(.25,.55,1.)*1.8;
 // Slowly advect a spectral palette through the existing photographic gas.
 // Preserve the original luminance, star detail and nebula silhouette.
 float flowTime=time*.045;
 vec2 flow=p*2.1+vec2(sin(flowTime)*.4,cos(flowTime)*.3);
 float spectrum=fbm(flow+vec2(fbm(flow*1.7),fbm(flow*1.4+8.))*.85);
 float band=fract(spectrum*1.65+flowTime*.16);
 vec3 spectral=mix(vec3(1.,.30,.055),vec3(.98,.72,.12),smoothstep(0.,.22,band));
 spectral=mix(spectral,vec3(.08,.85,.48),smoothstep(.22,.43,band));
 spectral=mix(spectral,vec3(.045,.65,1.),smoothstep(.43,.61,band));
 spectral=mix(spectral,vec3(.35,.18,.95),smoothstep(.61,.80,band));
 spectral=mix(spectral,vec3(1.,.22,.10),smoothstep(.80,1.,band));
 float lum=dot(photo,vec3(.2126,.7152,.0722));
 float chroma=max(photo.r,max(photo.g,photo.b))-min(photo.r,min(photo.g,photo.b));
 float gas=smoothstep(.025,.19,chroma)*(1.-smoothstep(.52,.90,lum));
 vec3 colored= spectral*lum/max(.15,dot(spectral,vec3(.2126,.7152,.0722)));
 vec3 graded=mix(photo,colored,gas*.72);
 graded=mix(graded,photo,smoothstep(.55,.95,max(photo.r,max(photo.g,photo.b)))*.65);
 col=mix(col,graded*photoMask,photoReady);
 // Independent full-screen background: never sample it inside the eye.
 vec2 outerUV=uv0+vec2(sin(time*.055+screen.y*2.),cos(time*.045+screen.x*2.))*.012;
 vec3 outer=texture2D(outerNebula,clamp(outerUV,0.,1.)).rgb;
 vec2 cloudCoord=screen*.95+vec2(time*.018,-time*.012);
 float cloud=fbm(cloudCoord+vec2(fbm(cloudCoord*2.),fbm(cloudCoord*2.+7.))*1.8);
 float detailCloud=fbm(cloudCoord*4.);
 vec3 gasColor=mix(vec3(.025,.12,.22),vec3(.035,.48,.52),smoothstep(.25,.62,cloud));
 gasColor=mix(gasColor,vec3(.95,.48,.10),smoothstep(.48,.76,cloud+detailCloud*.13));
 vec3 generated=gasColor*pow(cloud,1.4)*1.5+stars(screen,65.,.97)*.65;
 vec3 background=mix(generated,outer*.85,outerReady);
 float outside=smoothstep(1.03,1.46,originalRadius);
 float vignette=1.-smoothstep(.88,1.0,max(abs(uv0.x-.5),abs(uv0.y-.5))*2.);
 col=mix(col,background*vignette,outside*(1.-smoothstep(0.,.28,travel)));
 col+=streak*travel*vec3(.15,.3,.6)*photoReady;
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
  const material=new THREE.ShaderMaterial({uniforms:{resolution:{value:new THREE.Vector2()},pointer:{value:new THREE.Vector2()},nebula:{value:null},photoReady:{value:0},outerNebula:{value:null},outerReady:{value:0},wakes:{value:Array.from({length:12},()=>new THREE.Vector4(0,0,-100,0))},time:{value:0},travel:{value:0}},vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:fragment});
  scene.add(new THREE.Mesh(geometry,material));
  let textureDisposed=false;
  const texture=new THREE.TextureLoader().load('/eye.jpg',loaded=>{if(textureDisposed){loaded.dispose();return;}material.uniforms.nebula.value=loaded;material.uniforms.photoReady.value=1;},undefined,()=>{});
  texture.colorSpace=THREE.NoColorSpace;
  material.uniforms.nebula.value=texture;
  const outerTexture=new THREE.TextureLoader().load('/galactic-clouds.jpg',loaded=>{if(textureDisposed){loaded.dispose();return;}material.uniforms.outerNebula.value=loaded;material.uniforms.outerReady.value=1;},undefined,()=>{});
  outerTexture.colorSpace=THREE.NoColorSpace;
  material.uniforms.outerNebula.value=outerTexture;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);material.uniforms.resolution.value.set(el.clientWidth,el.clientHeight);};
  resize();window.addEventListener("resize",resize);
  let frame=0,start=performance.now(),departure=null,finished=false;
  let wakeIndex=0,lastWake=0,lastX=0,lastY=0;
  engine.current={enter(){departure=performance.now();},move(x,y){
   if(reduced||departure!==null)return;
   const now=performance.now(), distance=Math.hypot(x-lastX,y-lastY);
   if(now-lastWake<32||distance<.012)return;
   material.uniforms.wakes.value[wakeIndex].set(x,y,(now-start)/1000,Math.min(1,.35+distance*5));
   wakeIndex=(wakeIndex+1)%12;lastWake=now;lastX=x;lastY=y;
  }};
  const tick=(now)=>{
   if(finished)return;
   material.uniforms.time.value=reduced?0:(now-start)/1000;
   if(departure!==null){const t=Math.min(1,(now-departure)/2400);material.uniforms.travel.value=t*t*(3-2*t);if(t===1){finished=true;action.current?.();return;}}
   renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>{finished=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);textureDisposed=true;texture.dispose();outerTexture.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();engine.current=null;};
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
