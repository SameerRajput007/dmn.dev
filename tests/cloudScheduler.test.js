import test from "node:test";
import assert from "node:assert/strict";
import {createCloudScheduler} from "../src/exploration/cloudScheduler.js";

function setup(){
 const workers=[];
 const request=createCloudScheduler(()=>{
  const worker={terminated:false,postMessage(options){this.options=options;},terminate(){this.terminated=true;},complete(){this.onmessage({data:{cloud:{id:this.options.id}}});}};
  workers.push(worker);return worker;
 },2);
 const results=[],errors=[];
 const add=(id,preview=true)=>request(id,{id,preview},data=>results.push(data.id),error=>errors.push(error));
 return {workers,results,errors,add};
}
test("cloud scheduler bounds concurrency and prioritizes queued fullscreen cameras",()=>{
 const {workers,add}=setup();
 add("a");add("b");add("c");add("full",false);
 assert.equal(workers.length,2);
 workers[0].complete();
 assert.equal(workers[2].options.id,"full");
 workers[1].complete();
 assert.equal(workers[3].options.id,"c");
});
test("identical requests share one worker and notify both subscribers",()=>{
 const {workers,add,results}=setup();
 add("a");add("a");assert.equal(workers.length,1);
 workers[0].complete();assert.deepEqual(results,["a","a"]);
});
test("cancellation preserves shared jobs until the final subscriber leaves",()=>{
 const {workers,add,results}=setup();
 const cancelA=add("a"),cancelB=add("a");
 cancelA();assert.equal(workers[0].terminated,false);
 cancelB();assert.equal(workers[0].terminated,true);
 workers[0].complete();assert.deepEqual(results,[]);
});
test("cancelled queued jobs never start and failures release slots",()=>{
 const {workers,add,errors}=setup();
 add("a");add("b");const cancel=add("c");add("d");cancel();
 workers[0].onerror();
 assert.equal(errors.length,1);assert.equal(workers[2].options.id,"d");
 workers[1].complete();assert.equal(workers.length,3);
});
