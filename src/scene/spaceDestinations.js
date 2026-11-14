import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

// Original ring station inspired by the supplied architectural references.
// All visible geometry is surface particles; construction meshes are discarded.
export function createSpaceDestinations(compact = false) {
  let seed = 741;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const positions = [], colors = [];
  const blue = new THREE.Color('#6c92c9'), amber = new THREE.Color('#e1a65e');
  const point = new THREE.Vector3();
  const sample = (geometry, count, position = [0,0,0], rotation = [0,0,0], warm = false) => {
    const mesh = new THREE.Mesh(geometry);
    mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.updateMatrixWorld();
    const sampler = new MeshSurfaceSampler(mesh).setRandomGenerator(random).build();
    for (let i = 0; i < Math.ceil(count * (compact ? 0.45 : 1)); i++) {
      sampler.sample(point); point.applyMatrix4(mesh.matrixWorld);
      positions.push(point.x, point.y, point.z);
      const tint = (warm || random() < 0.035 ? amber : blue).clone().multiplyScalar(0.65 + random()*0.45);
      colors.push(tint.r,tint.g,tint.b);
    }
    geometry.dispose(); mesh.material.dispose();
  };
  for (const [radius,y,tube] of [[4,0,0.38],[3.3,-1.5,0.28],[2.6,1.2,0.10]]) {
    sample(new THREE.TorusGeometry(radius,tube,8,100),6500,[0,y,0],[Math.PI/2,0,0]);
  }
  sample(new THREE.CylinderGeometry(0.65,1.1,5.6,24),6000);
  for (const y of [-2,-1,0.6,1.8,2.7]) {
    sample(new THREE.CylinderGeometry(0.95,0.95,0.18,32),650,[0,y,0]);
  }
  for (let i=0;i<6;i++) {
    const angle=i*Math.PI/3;
    const x=Math.sin(angle), z=Math.cos(angle);
    sample(new THREE.BoxGeometry(0.34,0.32,6.8),1600,[x*3.6,0,z*3.6],[0,angle,0]);
    sample(new THREE.BoxGeometry(0.85,0.75,1.1),700,[x*4.3,0.15,z*4.3],[0,angle,0]);
    for (const side of [-1,1]) {
      sample(new THREE.BoxGeometry(1.1,0.07,1.5),500,
        [x*5.5+Math.cos(angle)*side*0.8,0.1,z*5.5-Math.sin(angle)*side*0.8],[0,angle,0]);
    }
    sample(new THREE.CylinderGeometry(0.035,0.07,1.2,6),120,[x*4.3,1.1,z*4.3]);
    sample(new THREE.BoxGeometry(0.55,0.12,0.12),120,[x*6.9,0,z*6.9],[0,angle,0],true);
  }
  sample(new THREE.CylinderGeometry(0.06,0.18,1.9,8),600,[0,3.65,0]);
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
  const update=(progress,aspect,reduced)=>{
    const t=THREE.MathUtils.clamp((progress-0.285)/0.14,0,1);
    const visibility=THREE.MathUtils.smoothstep(t,0,0.18)*(1-THREE.MathUtils.smoothstep(t,0.78,1));
    station.visible=visibility>0;
    station.material.opacity=visibility*0.8;
    station.position.set(aspect<1?0:3,aspect<1?-1:0,-(reduced?19:32-20*t));
    station.rotation.set(0.48,reduced?0.35:0.15+t*0.65,-0.22);
    station.scale.setScalar(aspect<1?0.58:1);
    galaxy.position.set(aspect<1?-5:-13,9,-48);
    galaxy.material.opacity=0.3*THREE.MathUtils.smoothstep(progress,0.02,0.12)*(1-THREE.MathUtils.smoothstep(progress,0.88,1));
    galaxy.rotation.y=reduced?0:progress*0.22;
    const vista=THREE.MathUtils.smoothstep(progress,0.02,0.12)*(1-THREE.MathUtils.smoothstep(progress,0.9,1));
    landmarks.forEach(planet=>{planet.material.opacity=vista*0.42;});
    accretion.material.opacity=vista*0.65;
    hole.visible=vista>0.01;
    // Small parallax keeps the distant vista shared across all chapters.
    group.position.x=aspect<1?0:-progress*2;

  };
  return {group,update};
}
