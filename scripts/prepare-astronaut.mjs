import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const path = 'public/models/astronaut-emu.glb';
const url = 'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Extravehicular%20Mobility%20Unit/Extravehicular%20Mobility%20Unit.glb';
const expected = 'b2be39a8e04a75dac6903a864ec25d919614f6b9';
const valid = b => b.subarray(0,4).toString() === 'glTF' && createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex') === expected;
await mkdir('public/models', {recursive:true});
let data = await readFile(path).catch(()=>Buffer.alloc(0));
if (!valid(data)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Astronaut download failed: '+response.status);
  data = Buffer.from(await response.arrayBuffer());
  if (!valid(data)) throw new Error('Astronaut asset checksum mismatch');
  await writeFile(path,data);
}
await cp('node_modules/three/examples/jsm/libs/draco/gltf','public/draco',{recursive:true});
console.log('Astronaut model verified locally:',data.length,'bytes');
