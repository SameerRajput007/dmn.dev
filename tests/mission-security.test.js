import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

// Run without credentials or network; verify fail-closed behavior after dependency cleanup.
function protect({host='example.invalid',origin,contentType='application/json',environment='production'}) {
  const env={...process.env,VERCEL_ENV:environment};
  for(const key of ['UPSTASH_REDIS_KV_REST_API_URL','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_KV_REST_API_TOKEN','UPSTASH_REDIS_REST_TOKEN'])delete env[key];
  const source=`
    import {protectMission} from './server/mission-security.js';
    const result={headers:{}};
    const response={setHeader(k,v){result.headers[k]=v},status(code){result.status=code;return this},json(body){result.body=body}};
    result.allowed=await protectMission({headers:${JSON.stringify({host,origin,'content-type':contentType})}},response,'chat');
    console.log(JSON.stringify(result));
  `;
  const child=spawnSync(process.execPath,['--input-type=module','-e',source],{env,encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  return JSON.parse(child.stdout);
}

test('hosted mission endpoints fail closed without Redis credentials',()=>{
  const result=protect({});assert.equal(result.allowed,false);assert.equal(result.status,503);
  assert.equal(result.headers['Cache-Control'],'no-store');assert.equal(result.headers['X-Content-Type-Options'],'nosniff');
});
test('mission protection rejects cross-origin requests before provider access',()=>{
  const result=protect({origin:'https://other.invalid'});assert.equal(result.status,403);assert.equal(result.allowed,false);
});
test('mission protection requires JSON requests',()=>{
  const result=protect({contentType:'text/plain'});assert.equal(result.status,415);assert.equal(result.allowed,false);
});
test('local development retains its documented credential-free fallback',()=>{
  assert.equal(protect({host:'127.0.0.1:4321',environment:'development',origin:'http://127.0.0.1:4321'}).allowed,true);
});
test('hosted environment cannot use the localhost bypass',()=>{
  const result=protect({host:'localhost:4321',environment:'preview'});assert.equal(result.allowed,false);assert.equal(result.status,503);
});
