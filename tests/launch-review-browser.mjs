import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// A temporary Firefox profile alone does not isolate macOS application-data access.
// Keep sandbox defaults and the user's real Firefox data untouched.
export async function launchReviewBrowser(name,engine,options={}, {isolateFirefoxData=process.platform==='darwin'}={}) {
 let root;
 try {
  if(name==='firefox'&&isolateFirefoxData){
   root=await mkdtemp(join(tmpdir(),'dmn-firefox-app-data-'));
   const appData=join(root,'app-data'),localData=join(root,'local-data');
   await mkdir(appData);await mkdir(localData);
   options={...options,env:{...process.env,...options.env,MOZ_APP_DATA:appData,MOZ_LOCAL_APP_DATA:localData}};
  }
  const browser=await engine.launch(options);
  let cleanup;
  const remove=()=>cleanup??=(root?rm(root,{recursive:true,force:true}):Promise.resolve());
  browser.on('disconnected',()=>{void remove();});
  return {browser,close:async()=>{try{await browser.close();}finally{await remove();}}};
 }catch(error){if(root)await rm(root,{recursive:true,force:true});throw error;}
}
