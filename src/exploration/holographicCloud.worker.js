import {generateCloud} from "./holographicCloud.js";
self.onmessage=({data})=>{
 try{const cloud=generateCloud(data);self.postMessage({cloud},[cloud.position.buffer,cloud.color.buffer,cloud.kind.buffer]);}
 catch(error){self.postMessage({error:String(error)});}
};
