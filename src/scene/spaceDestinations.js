import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

// Original ring station inspired by the supplied architectural references.
// All visible geometry is surface particles; construction meshes are discarded.
export function createSpaceDestinations(compact = false) {
  let seed = 741;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const positions = [], colors = [];
  const blue = new THREE.Color('#487cc1'), amber = new THREE.Color('#e6b432');
  const violet = new THREE.Color('#605a91'), red = new THREE.Color('#e15c50');
  const point = new THREE.Vector3();
  const sample = (geometry, count, position = [0,0,0], rotation = [0,0,0], warm = false) => {
    const mesh = new THREE.Mesh(geometry);
    mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.updateMatrixWorld();
    const sampler = new MeshSurfaceSampler(mesh).setRandomGenerator(random).build();
    for (let i = 0; i < Math.ceil(count * (compact ? 0.45 : 1)); i++) {
      sampler.sample(point); point.applyMatrix4(mesh.matrixWorld);
      positions.push(point.x, point.y, point.z);
      const heat = warm ? 1 : THREE.MathUtils.smoothstep(-point.z - point.y * 1.7, 0.65, 3.45);
      const tint = blue.clone().lerp(violet, THREE.MathUtils.smoothstep(-point.y,-0.12,0.32)*0.6);
      tint.lerp(red,THREE.MathUtils.smoothstep(heat,0,0.75));
      tint.lerp(amber,THREE.MathUtils.smoothstep(heat,0.73,1));
      tint.multiplyScalar(0.82*(0.88+random()*0.30));
      colors.push(tint.r,tint.g,tint.b);
    }
    geometry.dispose(); mesh.material.dispose();
  };
  // Layered orbital shipyard: ring decks, lattice girders and radial docks.
  const box = (w,h,d,n,p,rot=0,warm=false) => sample(new THREE.BoxGeometry(w,h,d),n,p,[0,rot,0],warm);
  const cyl = (a,b,h,n,p,warm=false) => sample(new THREE.CylinderGeometry(a,b,h,24),n,p,[0,0,0],warm);
  const ring = (r,y,t,n,warm=false) => sample(new THREE.TorusGeometry(r,t,8,120),n,[0,y,0],[Math.PI/2,0,0],warm);
  const beam = (a,b,width,n) => {
    const from=new THREE.Vector3(...a), to=new THREE.Vector3(...b);
    const delta=to.clone().sub(from);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
    const e=new THREE.Euler().setFromQuaternion(q);
    sample(new THREE.BoxGeometry(width,delta.length(),width),n,from.add(to).multiplyScalar(0.5).toArray(),[e.x,e.y,e.z]);
  };
  for (const [r,y,t,n] of [[3.65,0,0.30,5500],[3.9,0.48,0.09,2500],[3.9,0.82,0.07,2200],[3.35,-0.52,0.15,3000],[2.7,-0.94,0.12,2000],[1.45,1.45,0.12,1300],[1.1,2.05,0.09,900]]) ring(r,y,t,n);
  cyl(0.48,0.85,5.9,4500,[0,0,0]);
  cyl(0.8,1.55,1.55,2800,[0,0.15,0]);
  cyl(0.58,0.28,1.5,1200,[0,-3.1,0]);
  cyl(0.12,0.24,1.45,600,[0,-4.15,0]);
  cyl(0.17,0.35,1.35,650,[0,3.45,0]);
  for(const y of [-2.8,-2.3,-1.7,-1.15,0.9,1.35,1.9,2.45,2.8]) cyl(0.95,0.95,0.13,450,[0,y,0]);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12, x=Math.sin(a), z=Math.cos(a);
    const at=(r,y)=>[x*r,y,z*r];
    box(0.55,0.36,1.55,260,at(2.95,-0.23),a,i%6===0);
    box(0.32,0.13,0.68,110,at(3.25,0.03),a,i%4===0);
    beam(at(3.9,0.48),at(3.9,0.82),0.055,45);
    const b=a+Math.PI/12;
    beam(at(3.9,0.48),[Math.sin(b)*3.9,0.82,Math.cos(b)*3.9],0.045,55);
    if(i%3===0) beam(at(1.05,0.55),at(3.6,-0.35),0.13,180);
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+0.16, x=Math.sin(a), z=Math.cos(a), length=i%2===0?7.0:5.7;
    const at=(r,y,s=0)=>[x*r+Math.cos(a)*s,y,z*r-Math.sin(a)*s];
    box(0.65,0.52,1.35,700,at(3.8,0.05),a);
    box(0.82,0.65,0.85,500,at(3.8,0.62),a);
    box(0.40,0.34,length-3.5,1100,at((length+3.5)/2,-0.18),a);
    for(let j=0;j<5;j++){
      const r=3.7+(length-3.7)*j/5, next=3.7+(length-3.7)*(j+1)/5;
      box(0.74,0.12,0.23,100,at(r,0.13),a);
      for(const s of [-0.31,0.31]){
        beam(at(r,-0.45,s),at(next,0.15,s),0.07,65);
        beam(at(r,0.15,s),at(next,0.15,s),0.06,55);
      }
    }
    box(0.66,0.48,0.65,360,at(length,-0.18),a);
    for(const s of [-1,1]){
      beam(at(length-1.2,0,s*0.25),at(length-1.2,0,s*1.25),0.07,100);
      for(let j=0;j<4;j++) box(0.25,0.055,0.42,95,at(length-1.2+(j-1.5)*0.45,0,s*0.94),a,j%3===0);
    }
    cyl(0.045,0.075,0.9,100,at(3.8,1.2));
    box(0.22,0.12,0.2,90,at(length+0.22,-0.18),a,true);
  }
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3+0.4;
    box(0.28,0.25,3.6,650,[Math.sin(a)*1.85,2.3,Math.cos(a)*1.85],a);
    box(0.55,0.08,0.85,280,[Math.sin(a)*3.5,2.3,Math.cos(a)*3.5],a,true);
  }
  const makeCloud = (xyz, rgb, size) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    return new THREE.Points(geometry,new THREE.PointsMaterial({size,vertexColors:true,transparent:true,opacity:0,depthWrite:false}));
  };
  const station=makeCloud(positions,colors,0.035);
  const group=new THREE.Group(); group.add(station);
  const stars=[], starColors=[];
  for(let i=0;i<(compact?3000:7500);i++) {
    const radius=Math.pow(random(),0.65)*11;
    const angle=(i%4)*Math.PI/2+radius*0.67+(random()-0.5)*0.5;
    stars.push(Math.cos(angle)*radius,(random()-0.5)*0.6,Math.sin(angle)*radius);
    const c=new THREE.Color().setHSL(0.61+random()*0.12,0.4,0.40+0.3*(1-radius/11));
    starColors.push(c.r,c.g,c.b);
  }
  const galaxy=makeCloud(stars,starColors,0.055); group.add(galaxy);
  galaxy.rotation.set(0.65,0,-0.35);
  // Persistent distant landmarks share the view instead of replacing each other.
  const landmarks=[];
  for (const [x,y,z,r,hue] of [[-18,2,-48,3,0.60],[19,-8,-65,5,0.09],[5,14,-80,2.8,0.51]]) {
    const xyz=[],rgb=[];
    for(let i=0;i<(compact?1000:2500);i++) {
      const a=random()*Math.PI*2, v=random()*2-1, radial=Math.sqrt(1-v*v);
      xyz.push(r*radial*Math.cos(a),r*v,r*radial*Math.sin(a));
      const c=new THREE.Color().setHSL(hue,0.35,0.35+random()*0.25);rgb.push(c.r,c.g,c.b);
    }
    const planet=makeCloud(xyz,rgb,0.065);planet.position.set(x,y,z);group.add(planet);landmarks.push(planet);
  }
  const hole=new THREE.Group();group.add(hole);hole.position.set(16,11,-60);hole.rotation.set(0.9,0,-0.25);
  const disk=[],diskColors=[];
  for(let i=0;i<(compact?1600:4000);i++) {
    const a=random()*Math.PI*2,r=2.0+Math.pow(random(),2)*2.2;
    disk.push(Math.cos(a)*r,(random()-0.5)*0.08,Math.sin(a)*r);
    const c=new THREE.Color().setHSL(0.08+random()*0.05,0.5,0.5+random()*0.2);diskColors.push(c.r,c.g,c.b);
  }
  const accretion=makeCloud(disk,diskColors,0.06);hole.add(accretion);
  const shadow=new THREE.Mesh(new THREE.SphereGeometry(1.65,24,16),new THREE.MeshBasicMaterial({color:'#060914'}));hole.add(shadow);

  // Particle Saturn: a single GPU-animated cloud in the existing camera scene.
  const saturnGeometry = new THREE.BufferGeometry();
  const coreCount = compact ? 6500 : 18000, ringCount = compact ? 9500 : 26000;
  const total = coreCount + ringCount;
  const params = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    const j = i * 3;
    params[j] = i < coreCount ? 0 : 1;
    params[j+1] = i < coreCount ? (i+0.5)/coreCount : random();
    let radius = 0;
    if (i >= coreCount) {
      do { radius = Math.sqrt(1.38**2 + random()*(2.62**2-1.38**2)); }
      while (Math.abs(radius-1.79)<0.085 || Math.abs(radius-2.21)<0.055);
    }
    params[j+2] = radius;
  }
  saturnGeometry.setAttribute('position',new THREE.BufferAttribute(params,3));
  const saturnMaterial = new THREE.ShaderMaterial({
    uniforms: { clock:{value:0}, alpha:{value:0}, count:{value:coreCount}, pixelRatio:{value:Math.min(devicePixelRatio||1,2)}, light:{value:0}, scatter:{value:0} },
    vertexShader: `
      uniform float clock, count, pixelRatio, scatter;
      varying float kind, brightness;
      void main(){
        kind=position.x;
        float u=position.y, r=position.z;
        vec3 q;
        if(kind<0.5){
          float y=1.0-2.0*u, a=u*count*2.39996323;
          q=vec3(cos(a)*sqrt(max(0.0,1.0-y*y)),y,sin(a)*sqrt(max(0.0,1.0-y*y)));
          brightness=0.55+0.45*abs(sin(a*0.17));
        }else{
          float a=u*6.2831853+clock*0.65/pow(r,1.5);
          q=vec3(r*cos(a),0.012*sin(u*932.0),r*sin(a));
          brightness=0.55+0.45*fract(sin(floor(r*46.0)*78.233)*43758.5453);
        }
        vec3 c=modelViewMatrix[3].xyz;
        vec3 v=(modelViewMatrix*vec4(q,1.0)).xyz;
        float radius=length(modelViewMatrix[0].xyz);
        vec3 ray=normalize(v);
        float along=dot(c,ray), off=length(c-ray*along);
        float hit=radius*radius-off*off;
        bool hidden=kind<0.5 ? dot(v-c,ray)>0.0 : hit>0.0 && length(v)>along-sqrt(max(hit,0.0));
        v += normalize(q+vec3(0.001))*scatter*radius*(0.5+fract(sin(u*9127.0)*43758.5453));
        gl_Position=hidden?vec4(2.0,2.0,2.0,1.0):projectionMatrix*vec4(v,1.0);
        gl_PointSize=hidden?0.0:clamp(38.0/max(1.0,-v.z),0.7,3.5)*pixelRatio;
      }`,
    fragmentShader: `
      uniform float alpha, light;
      varying float kind, brightness;
      void main(){
        float d=length(gl_PointCoord-0.5)*2.0;
        if(d>1.0) discard;
        vec3 core=mix(vec3(0.36,0.55,1.0),vec3(0.16,0.25,0.55),light);
        vec3 ring=mix(vec3(1.0,0.58,0.18),vec3(0.65,0.25,0.06),light);
        gl_FragColor=vec4(mix(core,ring,kind),alpha*brightness*pow(1.0-d,1.5));
      }`,
    transparent:true, depthWrite:false, depthTest:false
  });
  const saturn = new THREE.Points(saturnGeometry,saturnMaterial);
  saturn.frustumCulled=false;
  saturn.visible=false;
  saturn.rotation.order='ZXY';
  group.add(saturn);

  const original = station.geometry.attributes.position.array.slice();
  const window = (p,a,b) => THREE.MathUtils.smoothstep(p,a,a+(b-a)*0.2)*(1-THREE.MathUtils.smoothstep(p,b-(b-a)*0.2,b));
  const update=(progress,aspect,reduced)=>{
    const t=THREE.MathUtils.clamp((progress-0.37)/0.05,0,1);
    const visibility=window(progress,0.37,0.42);
    station.visible=visibility>0;
    station.material.opacity=visibility*0.95;
    // A closer flyby with an upright side-profile reveal before dissolution.
    const reveal=THREE.MathUtils.smoothstep(t,0.12,0.66);
    station.position.set(0,0,-(reduced?24:48-29*t));
    station.rotation.set(reduced?0.28:THREE.MathUtils.lerp(0.85,0.20,reveal),reduced?0.65:THREE.MathUtils.lerp(0.15,0.95,reveal),-0.08);
    station.scale.setScalar(aspect<1?0.76:1.45);
    if(station.visible){
      const attr=station.geometry.attributes.position;
      const scatter=reduced?0:THREE.MathUtils.smoothstep(t,0.70,1);
      for(let i=0;i<attr.count;i++){
        const j=i*3, spread=1+scatter*(0.4+0.8*Math.sin(i*12.9898)**2);
        attr.setXYZ(i,original[j]*spread,original[j+1]*spread,original[j+2]*spread);
      }
      attr.needsUpdate=true;
    }
    // Replace the Field Notes spiral with Saturn; leave the earlier planet flyby intact.
    const saturnAlpha=window(progress,0.70,0.77);
    saturn.visible=saturnAlpha>0;
    saturnMaterial.uniforms.alpha.value=saturnAlpha*0.82;
    const clock=reduced?0:performance.now()*0.001;
    saturnMaterial.uniforms.clock.value=reduced?0:clock*0.12+THREE.MathUtils.clamp((progress-0.70)/0.07,0,1)*18;
    saturnMaterial.uniforms.light.value=document.documentElement.dataset.theme==='dark'?0:1;
    // Follow the same smoothed journey progress as the spacecraft and camera.
    const travel=THREE.MathUtils.clamp((progress-0.70)/0.07,0,1);
    const approach=THREE.MathUtils.smoothstep(travel,0,0.48);
    const departure=THREE.MathUtils.smoothstep(travel,0.62,1);
    saturnMaterial.uniforms.scatter.value=reduced?0:THREE.MathUtils.smoothstep(travel,0.70,1)*1.8;
    const depth=reduced?24:THREE.MathUtils.lerp(42,24,approach)-departure*6;
    const halfWidth=depth*Math.tan(51*Math.PI/360)*aspect;
    const mobile=aspect<1;
    saturn.position.set(mobile?0:-halfWidth*(reduced?0.40:0.26+0.14*approach+0.13*departure),mobile?depth*0.12:0,-depth);
    const fit=Math.min(2.15,halfWidth*(mobile?0.78:0.37)/2.62);
    saturn.scale.setScalar(fit*(reduced?1:0.72+0.28*approach+0.12*departure));
    saturn.rotation.set(reduced?0.48:0.25+0.35*approach-0.16*departure,reduced?0.25:travel*1.8,-0.28);
    galaxy.visible=false;
    landmarks.forEach(planet=>{planet.visible=false;});
    const h=window(progress,0.89,0.91);
    hole.visible=h>0;
    hole.position.set(0,0,-15);
    accretion.material.opacity=h*0.8;
    shadow.visible=h>0;
    shadow.material.color.setHex(0x020204);
    accretion.rotation.y=reduced?0:clock*.22;
    hole.scale.setScalar(aspect<1?.75:1.15);
    group.position.x=0;
  };
  return {group,update};
}
