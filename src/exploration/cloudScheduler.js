// A bounded, shared queue. Identical requests share one generation job.
export function createCloudScheduler(createWorker,limit=2){
 const jobs=new Map();let active=0;
 function finish(job,result,error){
  if(jobs.get(job.key)!==job)return;
  jobs.delete(job.key);
  if(job.running){active--;job.worker?.terminate();}
  for(const listener of job.listeners){if(error)listener.fail(error);else listener.ready(result);}
  pump();
 }
 function pump(){
  while(active<limit){
   const job=[...jobs.values()].filter(j=>!j.running).sort((a,b)=>b.priority-a.priority)[0];
   if(!job)return;
   job.running=true;active++;
   try{
    const worker=job.worker=createWorker();
    worker.onmessage=({data})=>finish(job,data.cloud,data.cloud?null:new Error(data.error||"Missing cloud"));
    worker.onerror=()=>finish(job,null,new Error("Cloud worker failed"));
    worker.postMessage(job.options);
   }catch(error){finish(job,null,error);}
  }
 }
 return function request(key,options,ready,fail){
  let job=jobs.get(key);
  if(!job){job={key,options,priority:options.preview?0:1,listeners:new Set(),running:false};jobs.set(key,job);}
  const listener={ready,fail};job.listeners.add(listener);
  pump();
  return ()=>{
   job.listeners.delete(listener);
   if(!job.listeners.size&&jobs.get(key)===job){
    jobs.delete(key);if(job.running){active--;job.worker?.terminate();}pump();
   }
  };
 };
}
