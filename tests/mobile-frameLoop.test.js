import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobileFrameLoop,createSceneRetention} from '../src/mobile/frameLoop.js';
function clock(draw){let id=0;const queue=new Map();return {loop:createMobileFrameLoop(draw,{requestFrame:cb=>{queue.set(++id,cb);return id;},cancelFrame:id=>queue.delete(id)}),step:time=>{const calls=[...queue.values()];queue.clear();calls.forEach(cb=>cb(time));},queue};}
test('mobile pacing preserves a 30fps budget on a jittered 60Hz clock',()=>{
 const times=[],c=clock(({now})=>times.push(now));c.loop.setActive(true);
 for(let i=0;i<120;i++)c.step(i*1000/60+(i%3===0?.04:-.04));
 assert.ok(times.length>=59&&times.length<=61);
 assert.ok(times.slice(1).every((n,i)=>n-times[i]<35));
 c.loop.dispose();assert.equal(c.queue.size,0);
});
test('paused and reduced-motion scenes do no idle work and resume without a clock jump',()=>{
 const samples=[],c=clock(v=>{samples.push(v);});c.loop.setActive(true);c.step(100);c.step(134);c.loop.setActive(false);c.step(5000);assert.equal(c.queue.size,0);
 c.loop.setActive(true);c.step(6000);assert.ok(samples.at(-1).elapsed<.1);
 c.loop.setMotion(false);c.step(6100);assert.equal(c.queue.size,0);c.loop.invalidate();c.step(6200);assert.equal(c.queue.size,0);
});
test('orbital retention evicts only the oldest idle scene and disposes on removal',()=>{
 const disposed=[],cache=createSceneRetention(2);for(const key of ['a','b','c'])cache.add(key,()=>disposed.push(key));
 cache.setActive('a',false);cache.setActive('b',false);assert.deepEqual(disposed,[]);cache.setActive('c',false);assert.deepEqual(disposed,['a']);
 cache.setActive('b',true);cache.add('d',()=>disposed.push('d'));cache.setActive('d',false);assert.deepEqual(disposed,['a']);
 cache.remove('b');assert.deepEqual(disposed,['a','b']);
});

test('mobile optical shaders retain the accepted material calculations',async()=>{
 const {readFile}=await import('node:fs/promises');const {createOpticalMaterial}=await import('../src/mobile/opticalMaterial.js');
 const accepted=await readFile(new URL('../src/exploration/HolographicCamera.jsx',import.meta.url),'utf8');
 const material=createOpticalMaterial(1,true);
 assert.equal(material.vertexShader,accepted.split('vertexShader:`')[1].split('`,fragmentShader:')[0]);
 assert.equal(material.fragmentShader,accepted.split('fragmentShader:mobile?`')[1].split('`:')[0]);
 assert.equal(material.uniforms.pixel.value,1);material.dispose();
});
test('mobile camera adapter preserves the six special Inkfall poses',async()=>{
 const THREE=await import('three');const {placeOpticalCamera}=await import('../src/mobile/opticalPose.js');
 const poses=[[24,6,0],[12,85,12],[0,12,115],[55,42,65],[45,65,95],[0,4,24]];
 poses.forEach((position,i)=>{const cam=new THREE.PerspectiveCamera(75,1,.1,350);cam.rotation.order='YXZ';placeOpticalCamera(cam,{planet:'inkfall',area:0,sector:Math.floor(i/2),camera:i%2});assert.deepEqual(cam.position.toArray(),position);assert.ok(cam.quaternion.toArray().every(Number.isFinite));});
});
