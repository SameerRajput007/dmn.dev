import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,copyFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
async function fixture(siteUrl,check){
 const root=await mkdtemp(join(tmpdir(),'dmn-seo-config-'));
 try{
  for(const dir of ['scripts','src/content','dist/resume'])await mkdir(join(root,dir),{recursive:true});
  await writeFile(join(root,'package.json'),'{"type":"module"}');
  for(const [from,to] of [['scripts/prepare-seo.mjs','scripts/prepare-seo.mjs'],['src/content/portfolio.js','src/content/portfolio.js'],['index.html','dist/index.html'],['public/resume/index.html','dist/resume/index.html'],['public/robots.txt','dist/robots.txt']])await copyFile(new URL('../'+from,import.meta.url),join(root,to));
  const env={...process.env};delete env.SITE_URL;if(siteUrl!==undefined)env.SITE_URL=siteUrl;
  await check({root,execute:()=>run(process.execPath,[join(root,'scripts/prepare-seo.mjs')],{cwd:root,env}),read:path=>readFile(join(root,'dist',path),'utf8')});
 }finally{await rm(root,{recursive:true,force:true});}
}
test('unset SITE_URL retains crawlable content without inventing canonical URLs',async()=>{
 await fixture(undefined,async({root,execute,read})=>{await execute();const html=await read('index.html');assert.ok(html.includes('application/ld+json'));assert.ok(html.includes('Selected work'));assert.ok(!html.includes('rel="canonical"'));await assert.rejects(access(join(root,'dist/sitemap.xml')),{code:'ENOENT'});});
});
test('approved HTTPS origin generates consistent canonical, social, sitemap and resume metadata',async()=>{
 await fixture('https://dmn-dev.vercel.app',async({execute,read})=>{await execute();const html=await read('index.html');assert.ok(html.includes('rel="canonical" href="https://dmn-dev.vercel.app/"'));assert.ok(html.includes('https://dmn-dev.vercel.app/images/social-preview.jpg'));assert.ok((await read('resume/index.html')).includes('rel="canonical" href="https://dmn-dev.vercel.app/resume/"'));const sitemap=await read('sitemap.xml');assert.ok(sitemap.includes('<loc>https://dmn-dev.vercel.app/</loc>'));assert.ok(sitemap.includes('<loc>https://dmn-dev.vercel.app/resume/</loc>'));assert.ok((await read('robots.txt')).includes('Sitemap: https://dmn-dev.vercel.app/sitemap.xml'));});
});
test('SITE_URL rejects insecure origins, credentials, paths and query fragments',async()=>{
 for(const origin of ['http://dmn-dev.vercel.app','https://name:secret@dmn-dev.vercel.app','https://dmn-dev.vercel.app/path','https://dmn-dev.vercel.app/?preview=1','https://dmn-dev.vercel.app/#section']){
  await fixture(origin,async({execute})=>assert.rejects(execute(),error=>error.stderr.includes('SITE_URL must be a public HTTPS origin')));
 }
});
