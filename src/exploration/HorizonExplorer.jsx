import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import './horizon.css';

const probes=['Accretion disk','Photon ring','Gravitational lens','Polar observation','Time dilation','Horizon approach'];
const views=[[0,.25,1],[.4,.12,1.35],[.8,.32,.9],[0,1.2,1],[.2,.2,1.5],[.1,.18,1.8]];
const fragment=`
uniform vec2 resolution;
uniform float clock, angle, tilt, zoom, mode;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y*3.8/zoom;
float c=cos(angle),s=sin(angle);p=mat2(c,-s,s,c)*p;
float r=length(p),a=atan(p.y,p.x);
vec2 lens=p*(1.+.19/max(r*r,.08));
vec2 cell=lens*95.;float star=step(.994,hash(floor(cell)))*exp(-24.*length(fract(cell)-.5));
vec3 col=vec3(.008,.012,.025)+star*vec3(.65,.78,1.);
float flatten=max(.13,abs(sin(tilt)));
vec2 q=vec2(p.x,p.y/flatten);float d=length(q),phi=atan(q.y,q.x);
float band=smoothstep(.52,.67,d)*(1.-smoothstep(1.45,1.9,d));
float turbulence=noise(vec2(d*36.,phi*9.-clock*.55/max(d,.4)));
float threads=.5+.5*sin(d*83.+noise(vec2(phi*8.,d*13.))*8.-clock*.7);
float heat=band*(.18+.82*turbulence)*(.4+.6*threads)*(.65+.35*cos(phi));
vec3 fire=mix(vec3(.65,.12,.025),vec3(1.,.83,.47),clamp(1.6-d,0.,1.));
float arc=exp(-pow((r-.60)*28.,2.))*(.35+.65*abs(sin(a)));
float glow=exp(-abs(r-.60)*8.)*.15;
col+=fire*heat*2.+vec3(1.,.56,.22)*(arc+glow);
if(r<.53 && p.y>0.)col=vec3(.001);
if(r<.53 && p.y<=0.)col=vec3(.001)+fire*heat*1.4;
if(mode>1.5 && mode<2.5)col+=vec3(.05,.12,.19)*exp(-abs(r-.85)*15.);
col=1.-exp(-col*1.5);
gl_FragColor=vec4(col,1.);
}`;
export default function HorizonExplorer({onClose,motionOn=true,mobile=false}){
 const canvas=useRef(null),target=useRef({angle:0,tilt:.25,zoom:1,mode:0}),drag=useRef(null);
 const [touchLook,setTouchLook]=useState(false);
 const [probe,setProbe]=useState(0),[distance,setDistance]=useState(0),[quality,setQuality]=useState('balanced'),[error,setError]=useState(false);
 useEffect(()=>{const [angle,tilt,zoom]=views[probe];Object.assign(target.current,{angle,tilt,zoom:zoom+distance*.012,mode:probe});},[probe,distance]);
 useEffect(()=>{let renderer;try{renderer=new THREE.WebGLRenderer({canvas:canvas.current,antialias:false});}catch{setError(true);return;}
 const scene=new THREE.Scene(),camera=new THREE.Camera(),geometry=new THREE.PlaneGeometry(2,2);
 const uniforms={resolution:{value:new THREE.Vector2()},clock:{value:0},angle:{value:0},tilt:{value:.25},zoom:{value:1},mode:{value:0}};
 const material=new THREE.ShaderMaterial({uniforms,vertexShader:'void main(){gl_Position=vec4(position,1.);}',fragmentShader:fragment,depthTest:false,depthWrite:false});
 scene.add(new THREE.Mesh(geometry,material));
 const resize=()=>{const el=canvas.current;if(!el)return;renderer.setPixelRatio(quality==='high'?Math.min(devicePixelRatio,1.5):.85);renderer.setSize(el.clientWidth,el.clientHeight,false);renderer.getDrawingBufferSize(uniforms.resolution.value);};
 const observer=new ResizeObserver(resize);observer.observe(canvas.current);resize();
 let frame,lastDraw=-Infinity,lastView="",start=performance.now();const draw=now=>{for(const k of ['angle','tilt','zoom'])uniforms[k].value+=(target.current[k]-uniforms[k].value)*(motionOn?.08:1);uniforms.mode.value=target.current.mode;uniforms.clock.value=motionOn?(now-start)/1000:0;const view=[...Object.values(target.current),canvas.current?.clientWidth,canvas.current?.clientHeight].join(":");if(!mobile||(!document.hidden&&now-lastDraw>33&&(motionOn||view!==lastView))){renderer.render(scene,camera);lastDraw=now;lastView=view;}frame=requestAnimationFrame(draw);};frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();geometry.dispose();material.dispose();renderer.dispose();};},[quality,motionOn,mobile]);
 useEffect(()=>{const key=e=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[onClose]);
 return <section className="eh-observatory" role="dialog" aria-modal="true" aria-label="Event Horizon Observatory">
 <header><div><small>04 / DEEP SPACE · SIMULATION</small><h1>EVENT HORIZON</h1></div><button autoFocus onClick={onClose}>RETURN TO ORBIT ↗</button></header>
 <div className="eh-view"><canvas ref={canvas} style={mobile?{touchAction:touchLook?"none":"pan-y"}:undefined} aria-label="Interactive black hole visualization" onPointerDown={e=>{drag.current=[e.clientX,e.clientY];if(!mobile||touchLook||e.pointerType!=="touch")e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(!drag.current)return;target.current.angle+=(e.clientX-drag.current[0])*.006;if(!mobile||touchLook||e.pointerType!=="touch")target.current.tilt=THREE.MathUtils.clamp(target.current.tilt+(e.clientY-drag.current[1])*.005,-1.5,1.5);drag.current=[e.clientX,e.clientY];}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>{error&&<p>WebGL unavailable on this device.</p>}<div className="eh-caption">PROBE 0{probe+1} / {probes[probe]} · DRAG TO ROTATE</div></div>
 <nav aria-label="Observation probes">{probes.map((name,i)=><button key={name} aria-pressed={probe===i} onClick={()=>{setProbe(i);setDistance(0);}}>0{i+1} / {name}</button>)}</nav>
 <footer>{mobile&&<label className="mobile-look-toggle"><input type="checkbox" checked={touchLook} onChange={e=>setTouchLook(e.target.checked)}/>360° touch look</label>}<label>Horizon approach <input type="range" min="0" max="100" value={distance} onChange={e=>setDistance(+e.target.value)}/></label><span>Simulated distant-clock ratio: {(1/Math.sqrt(1-.85*distance/100)).toFixed(2)}×</span><label>Quality <select value={quality} onChange={e=>setQuality(e.target.value)}><option value="balanced">Balanced</option><option value="high">High</option></select></label></footer>
 </section>;
}
