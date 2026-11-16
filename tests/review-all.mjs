import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const output=process.env.REVIEW_ALL_OUTPUT||'work/mobile-performance/validation';
await mkdir(output,{recursive:true});
const scripts=['browser-review','planet-review','accessibility-review','cross-browser-review','seo-review','security-review','mobile-accessibility-review','mobile-components-review'];
const results=[];
for(const name of scripts){
 const result=await new Promise(resolve=>{let output='';const child=spawn(process.execPath,[`tests/${name}.mjs`],{env:{...process.env,REVIEW_URL:process.env.REVIEW_URL||'http://127.0.0.1:4173'}});for(const stream of [child.stdout,child.stderr])stream.on('data',data=>{output+=data.toString();});child.on('close',code=>resolve({name,code,output}));child.on('error',error=>resolve({name,code:1,output:String(error)}));});
 await writeFile(`${output}/${name}.log`,result.output);results.push({name,code:result.code});console.log(`${name}: ${result.code===0?'passed':'failed (see log)'}`);
}
await writeFile(`${output}/results.json`,JSON.stringify(results,null,2));
if(results.some(r=>r.code!==0))process.exitCode=1;
