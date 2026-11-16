import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCloud} from '../src/exploration/holographicCloud.js';
test('mobile terrain budget preserves spatial coverage and atmospheric layers',()=>{
 const options={planet:'equinox',area:5,sector:0,camera:0,preview:false};
 const full=generateCloud(options),compact=generateCloud({...options,compact:true});
 assert.ok(compact.kind.length<=160000);
 assert.ok(compact.kind.length<full.kind.length);
 assert.deepEqual(new Set(compact.kind),new Set(full.kind));
 for(const array of [compact.position,compact.color,compact.kind])assert.ok(array.every(Number.isFinite));
 const bounds=data=>{const mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.position.length;i++) {const axis=i%3;mins[axis]=Math.min(mins[axis],data.position[i]);maxs[axis]=Math.max(maxs[axis],data.position[i]);}return [...mins,...maxs];};
 const a=bounds(full),b=bounds(compact);
 a.forEach((value,i)=>assert.ok(Math.abs(value-b[i])<2,'mobile retains full terrain extent'));
});
