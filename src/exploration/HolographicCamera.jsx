import {useEffect,useRef} from "react";
import * as THREE from "three";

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
export default function HolographicCamera({planet="aetheris",area,sector,camera,motionOn,preview=false,overview=false}){
 const host=useRef(null);
 useEffect(()=>{
 const el=host.current;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false});}catch{el.textContent="WEBGL UNAVAILABLE";return;}
 renderer.setPixelRatio(preview?1:Math.min(window.devicePixelRatio,1.25));
 renderer.setClearColor(0x020a10);
 el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(75,1,.1,350);
 cam.rotation.order="YXZ";
 let seed=12345+area*991+Array.from(planet).reduce((s,ch)=>Math.imul(s,31)+ch.charCodeAt(0),0);
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const profiles=[
 {hill:18,trees:70,water:10,rock:0x8bc7c5,leaf:0xa4efb0,waterColor:0x4bbde4,islands:8},
 {hill:5,trees:230,water:3,rock:0x458d69,leaf:0xc9f9a0,waterColor:0x397b9b,islands:0},
 {hill:9,trees:95,water:22,rock:0x75c8aa,leaf:0x9bdd81,waterColor:0x2679df,islands:0},
 {hill:28,trees:30,water:5,rock:0x8fb9df,leaf:0xa0e5ca,waterColor:0x439cda,islands:5},
 {hill:12,trees:145,water:8,rock:0x5a65a7,leaf:0xc89dff,waterColor:0x5269e8,islands:0},
 {hill:42,trees:12,water:2,rock:0xc3e9ff,leaf:0x86b8d9,waterColor:0x6cbfff,islands:3},
 {hill:7,trees:160,water:15,rock:0x47ba80,leaf:0xe2ef85,waterColor:0x39c6bc,islands:0},
 {hill:25,trees:85,water:9,rock:0x9bc8b7,leaf:0xf3b8df,waterColor:0x6999ef,islands:4}
 ];const worlds={"inkfall":[["coast",32,0,32,9016478,14477293,4807013],["basin",12,0,24,6383984,12239561,2239285],["ridge",46,0,4,12042440,15002093,6910844],["dunes",16,0,0,7830144,12172996,3355443],["cavern",28,0,0,10463668,15267071,5592405],["vortex",20,0,0,9280680,14477553,4473924]],"moonfall":[["crater",42,0,8,10894377,16758922,16729362],["sea",8,0,55,8269865,16747845,16726272],["canyon",44,0,6,8729646,16749418,16730130],["dunes",19,0,0,12406840,16753525,16733440],["crater",26,0,0,10238518,16361115,16728576],["vortex",30,0,0,7750461,16765106,16729344]],"arcadia":[["coast",15,35,35,15179455,16762598,3791312],["ridge",36,70,4,15174581,16759000,5888482],["canyon",23,35,10,10319577,14132735,5689821],["crystal",38,0,0,12296959,16177407,7853544],["lagoon",9,25,42,16753851,16765629,3794383],["vortex",24,15,0,13084914,16769279,8960511],["ridge",42,35,3,11047385,15186687,6534879]],"equinox":[["ice",15,0,0,10344949,15071999,3509189],["canyon",38,0,5,7650537,15006463,2653637],["lava",24,0,13,9193792,16757099,16729856],["lava",10,0,25,7488314,16750674,16726272],["divide",30,0,8,9160937,16758395,16734482],["vortex",19,0,8,10206409,15136767,16223307],["ice",42,0,2,12707839,16777215,4689609],["ridge",45,0,0,7174020,12965604,16739112]]};const entry=worlds[planet]?.[area];const p=entry?{form:entry[0],hill:entry[1],trees:entry[2],water:entry[3],rock:entry[4],leaf:entry[5],waterColor:entry[6],islands:0}:profiles[area%8];
 const river=z=>p.form==="coast"?-32+8*Math.sin(z*.045):12*Math.sin(z*.038+area*.4)+5*Math.sin(z*.083); const wet=(x,z)=>p.water>0&&(p.form==="coast"?x<river(z):p.form==="lagoon"||p.form==="sea"?Math.hypot(x,z)<p.water:Math.abs(x-river(z))<p.water);
 const zone=(x,z)=>((Math.floor((Math.atan2(x,z)+Math.PI/4+Math.PI*2)/(Math.PI/2)))%4);
 const originalGround=(x,z)=>{const d=Math.abs(x-river(z)),q=zone(x,z);return -4+Math.min(1,d/(p.water+8))*(5+p.hill*(.35+.3*Math.sin(z*.055)+.25*Math.cos(x*.08)))+p.hill*(.7+.3*q)*Math.exp(-((x-48)**2+(z+30)**2)/1400)+p.hill*Math.exp(-((x+55)**2+(z-42)**2)/1800)+1.5*Math.sin(x*.27)*Math.cos(z*.22)+(q===2?4*Math.sin(x*.16+z*.1):0);};
 const ground=(x,z)=>{const d=Math.hypot(x,z),f=p.form,h=p.hill;switch(f){case "coast":return Math.max(-5,(x-river(z))*.4)+h*.7*Math.max(0,Math.sin(z*.055))*Math.min(1,Math.max(0,(x-river(z))/15));case "crater":return h*Math.exp(-((d-48)**2)/130)-9*Math.exp(-d*d/900)+3*Math.sin(x*.18)*Math.cos(z*.16);case "dunes":return h*(.5+.5*Math.sin(x*.085+Math.sin(z*.045)*2)) +2*Math.sin(z*.17);case "canyon":return h*Math.min(1,Math.abs(x-river(z))/18)**.45+4*Math.sin(z*.12);case "ice":return h*(.35+.3*Math.sin(x*.06)+.25*Math.cos(z*.07))+3*Math.abs(Math.sin(x*.22+z*.1));case "lava":return h*(.4+.4*Math.sin(x*.07)*Math.cos(z*.06))+4*Math.sin(x*.3+z*.22);case "divide":return originalGround(x,z)+6*Math.tanh(x*.1);case "sea":case "lagoon":return Math.max(-4,(d-p.water)*.22)+3*Math.sin(x*.13)*Math.cos(z*.1);default:return originalGround(x,z);}};
 const cacheKey=[planet,area,preview,planet==="inkfall"&&area===0?sector*2+camera:-1].join(":");
 const cached=cloudCache.get(cacheKey);
 if(cached){cloudCache.delete(cacheKey);cloudCache.set(cacheKey,cached);}
 const pos=[],colors=[],types=[];let sampleIndex=0;
 const color=new THREE.Color(),base=new THREE.Color(p.rock),high=new THREE.Color(0xe4fff4);
 function point(x,y,z,t,c){if(preview&&sampleIndex++%6!==0)return;pos.push(x,y,z);color.setHex(c);const shade=.66+.34*Math.sin(x*.31+z*.23+y*.6)**2;colors.push(color.r*shade,color.g*shade,color.b*shade);types.push(t);}
 const terrainColor=y=>base.clone().lerp(high,Math.max(0,Math.min(.65,y/65))).getHex();
 const reference=planet==="inkfall"&&area===0?sector*2+camera:-1;
 if(!cached){
 if(reference>=0&&reference<6){
 const n=preview?150000:1800000;
 // Reference-specific spatial surfaces; all coordinates are world-space.
 for(let i=0;i<n;i++){
 const x=(rnd()-.5)*460,z=(rnd()-.5)*460,u=rnd(),v=rnd();
 if(reference===0||reference===1){
 const shore=12+5*Math.sin(z*.035)+2*Math.sin(z*.12);
 if(reference===1&&x>shore){point(x,.06*(x-shore)+.4*Math.sin(z*.13+x*.22),z,0,0x34383c);}
 else{point(x,0,z,4,0x63777e);}
 }else if(reference===2){
 const h=u*85,a=v*6.283+u*12,rr=(4+60*u**2.6)*(0.8+.2*rnd());
 if(i%8===0)point(x,-3,z,0,0x50535a);
 else point(Math.cos(a)*rr,h,Math.sin(a)*rr,5,u>.8?0xf4e8ce:0x777a80);
 }else if(reference===3){
 const phase=x*.065+2*Math.sin(z*.025)+.4*Math.sin(z*.11);
 const y=24*Math.pow(.5+.5*Math.sin(phase),2.5)+7*Math.sin(z*.04+x*.023);
 point(x,y,z,0,Math.cos(phase)>.1?0xb5b1a8:0x62605d);
 }else if(reference===4){
 const peak=(cx,cz,h,w)=>h*Math.max(0,1-Math.hypot((x-cx)/w,(z-cz)/(w*1.5)))**1.4;
 const y=Math.max(peak(-28,-40,95,62),peak(12,5,68,48),peak(-75,-90,83,52),peak(75,-100,65,65))+4*Math.sin(x*.24)*Math.sin(z*.18);
 if(i%3===0)point(x,18+12*Math.sin(x*.035+z*.04)+v*9,z,6,0xbec5ca);
 else point(x,y,z,0,Math.sin(x*.24)*Math.sin(z*.18)>.1?0xb8c0c5:0x646b73);
 }else{
 const a=u*6.283,h=v*48,rr=40+5*Math.sin(a*7+h*.17)+3*Math.cos(a*13-h*.23);
 if(i%3===0)point(x*.25,0,z*.25,4,0x698b9c);
 else if(i%3===1)point(Math.cos(a)*rr,h,Math.sin(a)*rr,0,0x92999c);
 else{const rad=Math.sqrt(v)*40;if(rad>10||Math.cos(a)<.5)point(Math.cos(a)*rad,44-15*Math.abs(Math.sin(a*13+rad*.38))**8,Math.sin(a)*rad,0,0xc2c7c9);}
 }
 }
 // Surrounding atmosphere and near-field detail, not a flat background.
 if(reference===0||reference===1){
 for(let i=0;i<180000;i++){const x=(rnd()-.5)*420,z=(rnd()-.5)*420;if(reference===1&&x>12+5*Math.sin(z*.035))continue;point(x,rnd()*.8,z,7,0xcbdde0);}
 for(let i=0;i<90000;i++){const x=(rnd()-.5)*450,z=(rnd()-.5)*450;point(x,12+rnd()*18,z,8,0x64777e);}
 }else if(reference===2){
 for(let i=0;i<240000;i++){const a=rnd()*6.283,r=35+rnd()*105,h=76+8*Math.sin(a*5+r*.13)+rnd()*12;point(Math.cos(a)*r,h,Math.sin(a)*r,5,0xaeb5be);}
 for(let i=0;i<100000;i++){const a=rnd()*6.283,r=8+rnd()*80;point(Math.cos(a)*r,rnd()*7,Math.sin(a)*r,5,0x777b80);}
 }else if(reference===3){
 for(let i=0;i<150000;i++){const x=(rnd()-.5)*420,z=(rnd()-.5)*420,phase=x*.065+2*Math.sin(z*.025)+.4*Math.sin(z*.11),y=24*Math.pow(.5+.5*Math.sin(phase),2.5)+7*Math.sin(z*.04+x*.023);point(x,y+rnd()*1.8,z,8,0xaaa8a2);}
 }else if(reference===4){
 for(let i=0;i<240000;i++){const x=(rnd()-.5)*430,z=(rnd()-.5)*430,y=20+9*Math.sin(x*.045+z*.025)+5*Math.sin(z*.13)+rnd()*8;point(x,y,z,6,0xc4cbd1);}
 }else if(reference===5){
 for(let k=0;k<85;k++){const a=rnd()*6.283,r=8+rnd()*28,x=Math.cos(a)*r,z=Math.sin(a)*r,h=4+rnd()*17;for(let j=0;j<2200;j++){const v=rnd(),u=rnd()*6.283,rr=(1-v)*(1.2+r*.04);point(x+Math.cos(u)*rr,44-v*h,z+Math.sin(u)*rr,0,0xa5adb1);}}
 for(let i=0;i<100000;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*37;point(Math.cos(a)*r,.1,Math.sin(a)*r,7,0xb8cbd0);}
 }
 }else{
 const resolution=preview?320:820;for(let iz=0;iz<resolution;iz++)for(let ix=0;ix<resolution;ix++){const x=(ix/(resolution-1)-.5)*220+(rnd()-.5)*.18,z=(iz/(resolution-1)-.5)*220+(rnd()-.5)*.18,y=ground(x,z);if(!wet(x,z))point(x,y,z,0,p.form==="divide"&&x>0?0xb66a48:terrainColor(y));}
 if(p.water>0)for(let i=0;i<230000;i++){const z=(rnd()-.5)*215,x=(rnd()-.5)*215;if(wet(x,z))point(x,-2.6,z,1,p.waterColor); }
 function branch(x,y,z,dx,dy,dz,r,depth){
 const len=Math.hypot(dx,dy,dz),n=Math.ceil(len*100);
 for(let j=0;j<n;j++){const t=rnd(),a=rnd()*6.283,rad=r*(1-t*.85);point(x+dx*t+Math.cos(a)*rad,y+dy*t,z+dz*t+Math.sin(a)*rad,0,0xb5d7c2);}
 if(depth>0){for(let k=0;k<3;k++){const t=.48+k*.23,a=rnd()*6.283;branch(x+dx*t,y+dy*t,z+dz*t,Math.cos(a)*len*.43,len*.45,Math.sin(a)*len*.43,r*.46,depth-1);}}
 else{for(let j=0;j<250;j++){const a=rnd()*6.283,v=rnd()*2-1,rr=Math.cbrt(rnd())*len*.7;point(x+dx+rr*Math.cos(a)*Math.sqrt(1-v*v),y+dy+rr*v,z+dz+rr*Math.sin(a)*Math.sqrt(1-v*v),2,p.leaf);}}
 }
 for(let i=0;i<p.trees;i++){const x=(rnd()-.5)*195,z=(rnd()-.5)*195;if(wet(x,z))continue;const q=zone(x,z);if(q===2&&rnd()<.55)continue;const h=(q===1?15:7)+rnd()*15;branch(x,ground(x,z),z,(rnd()-.5)*2,h,(rnd()-.5)*2,.25+rnd()*.25,2);}
 for(let k=0;k<p.islands;k++){const a=k*2.39996,x=Math.cos(a)*(35+rnd()*50),z=Math.sin(a)*(35+rnd()*50),y=35+rnd()*25,r=9+rnd()*12;for(let j=0;j<42000;j++){const u=rnd()*6.283,v=rnd(),rad=r*Math.sqrt(1-v*v)*(1+.14*Math.sin(u*7)+.08*Math.cos(v*32));point(x+rad*Math.cos(u),y-v*r*1.8,z+rad*Math.sin(u),0,p.rock);}for(let j=0;j<14000;j++){const u=rnd()*6.283,rr=r*Math.sqrt(rnd());point(x+rr*Math.cos(u),y+2*Math.sin(rr*.4),z+rr*Math.sin(u),0,p.leaf);}for(let j=0;j<10000;j++){const v=rnd();point(x+r*.65+(rnd()-.5)*1.3,y-v*(y-ground(x,z)),z+(rnd()-.5)*1.6,3,0xc6ffff);}}
 if(["crystal","ice","cavern","ridge"].includes(p.form)){for(let k=0;k<32;k++){const x=(rnd()-.5)*175,z=(rnd()-.5)*175,y=ground(x,z),h=5+rnd()*24,r=1+rnd()*5;for(let j=0;j<5000;j++){const v=rnd(),a=Math.floor(rnd()*6)*Math.PI/3,t=rnd(),rr=r*Math.min(1,(1-v)*4);point(x+rr*(Math.cos(a)*(1-t)+Math.cos(a+Math.PI/3)*t),y+h*v,z+rr*(Math.sin(a)*(1-t)+Math.sin(a+Math.PI/3)*t),0,p.leaf);}}}
 if(p.form==="vortex"){for(let j=0;j<160000;j++){const v=rnd(),a=rnd()*6.283+v*13,r=8+v*38+rnd()*5;point(Math.cos(a)*r,8+v*65,Math.sin(a)*r,2,p.leaf);}}
 // Four geographically distinct landmarks, one per sector.
 for(let q=0;q<4;q++){const a=q*Math.PI/2,x=Math.sin(a)*45,z=Math.cos(a)*45,y=ground(x,z);for(let j=0;j<35000;j++){const u=rnd()*6.283,v=rnd(),rr=(q===2?12:7)*Math.sqrt(1-v*v);const h=q===3?24:q===2?8:14;point(x+Math.cos(u)*rr*(1+.18*Math.sin(u*9)),y+v*h,z+Math.sin(u)*rr,0,q===3?0xc9efff:p.rock);}}
 }
 }
 const data=cached||{position:new Float32Array(pos),color:new Float32Array(colors),kind:new Float32Array(types)};
 if(!cached)cacheCloud(cacheKey,data);
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(data.position,3));geo.setAttribute("color",new THREE.BufferAttribute(data.color,3));geo.setAttribute("kind",new THREE.BufferAttribute(data.kind,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:true,blending:THREE.NormalBlending,vertexColors:true,uniforms:{time:{value:0},pixel:{value:renderer.getPixelRatio()}},vertexShader:`attribute float kind;uniform float time;uniform float pixel;varying vec3 tint;varying float glow;void main(){vec3 p=position;if(kind==7.){float q=p.x*.25+sin(p.z*.045)*1.4-time*2.;float w=pow(max(0.,sin(q)),5.);p.y+=w*3.4+sin(p.x*.11+p.z*.08-time)*.65;glow=w;}if(kind==8.){p.x+=sin(time*.12+p.z*.025)*12.;p.y+=sin(time*.3+p.x*.03)*.8;}if(kind==4.){float q=p.x*.25+sin(p.z*.045)*1.4-time*2.;float w=pow(max(0.,sin(q)),5.);p.y+=w*3.4+sin(p.x*.11+p.z*.08-time)*.65;p.x+=w*1.4;tint=mix(color,vec3(.95),smoothstep(.45,.95,w));}if(kind==5.){float a=time*(.18+.6/(1.+p.y*.08));p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;}if(kind==6.)p.x+=sin(time*.15+p.z*.02)*8.;if(kind==1.)p.y+=sin(p.z*.6-time*2.)*.22;if(kind==2.)p.x+=sin(time+p.y*.2)*.24;if(kind==3.)p.y-=fract(time*.45+position.x*.73)*2.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(145./max(1.,-mv.z),1.35,4.5)*pixel;if(kind!=4.)tint=color;glow=(kind==7.?smoothstep(.35,.85,pow(max(0.,sin(position.x*.25+sin(position.z*.045)*1.4-time*2.)),5.)):kind==8.?.12:kind==6.?.35:1.)*(.85+.15*exp(-(16.*sin(length(p.xz)*.045-time*.7)*sin(length(p.xz)*.045-time*.7))));}`,fragmentShader:`varying vec3 tint;varying float glow;void main(){float d=length(gl_PointCoord-.5);if(d>.48)discard;gl_FragColor=vec4(tint,(1.-smoothstep(.1,.5,d))*glow*.95);}`});
 scene.add(new THREE.Points(geo,mat));
 const grid=new THREE.GridHelper(220,44,0x14535c,0x10313a);grid.position.y=-9;
 const angle=sector*Math.PI/2+camera*.36;const radius=overview?100:camera?32:78;const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;cam.position.set(x,ground(x,z)+(overview?65:camera?4:35),z);const targetAngle=sector*Math.PI/2;const tx=Math.sin(targetAngle)*45,tz=Math.cos(targetAngle)*45;cam.lookAt(tx,ground(tx,tz)+(camera?8:12),tz);
 if(reference===0){cam.position.set(24,6,0);cam.lookAt(-55,3,0);}
 if(reference===1){cam.position.set(12,85,12);cam.lookAt(8,0,-5);}
 if(reference===2){cam.position.set(0,12,115);cam.lookAt(0,43,0);}
 if(reference===3){cam.position.set(55,42,65);cam.lookAt(-15,15,-30);}
 if(reference===4){cam.position.set(45,65,95);cam.lookAt(-25,52,-40);}
 if(reference===5){cam.position.set(0,4,24);cam.lookAt(0,13,-20);}
 const resize=()=>{renderer.setSize(el.clientWidth,Math.max(1,el.clientHeight));cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let drag=null,frame;const down=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);};const move=e=>{if(!drag)return;cam.rotation.y-=(e.clientX-drag[0])*.004;cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x-(e.clientY-drag[1])*.004,-1.56,1.56);drag=[e.clientX,e.clientY];};const up=()=>{drag=null;};const wheel=e=>{e.preventDefault();cam.fov=THREE.MathUtils.clamp(cam.fov+e.deltaY*.04,35,105);cam.updateProjectionMatrix();};const key=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();cam.rotation.y+=(e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0);cam.rotation.x=THREE.MathUtils.clamp(cam.rotation.x+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0),-1.56,1.56);};
 el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("keydown",key);
 let lastDraw=-Infinity;let lastView="";const start=performance.now();const total=data.kind.length;if(!preview)geo.setDrawRange(0,Math.min(total,180000));const tick=now=>{mat.uniforms.time.value=motionOn?(now-start)/1000:0;if(!preview)geo.setDrawRange(0,Math.min(total,Math.floor(180000+(now-start)*1500)));const view=[cam.rotation.x,cam.rotation.y,cam.fov,el.clientWidth,el.clientHeight,geo.drawRange.count].join(":");if(!document.hidden&&(!preview||now-lastDraw>150)&&(motionOn||view!==lastView)){renderer.render(scene,cam);lastDraw=now;lastView=view;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("wheel",wheel);el.removeEventListener("keydown",key);geo.dispose();mat.dispose();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[planet,area,sector,camera,motionOn,preview,overview]);
 return <div className={preview?"cc-holo-preview":"cc-panorama"} ref={host} tabIndex={preview?-1:0} aria-label="Interactive holographic landscape. Drag or use arrow keys to look around." style={preview?{width:"100%",height:"100%",position:"absolute",inset:0,pointerEvents:"none"}:{touchAction:"none",cursor:"grab",position:"relative",minHeight:240}}/>;
}
