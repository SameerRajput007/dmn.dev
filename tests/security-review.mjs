import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const url=process.env.REVIEW_URL||'http://127.0.0.1:4185';
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>{window.cspFindings=[];document.addEventListener('securitypolicyviolation',e=>window.cspFindings.push({directive:e.effectiveDirective,blocked:e.blockedURI,disposition:e.disposition}));});
 const response=await page.goto(url);
 const headers=response.headers();
 for(const [name,value] of Object.entries({'x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'strict-origin-when-cross-origin','permissions-policy':'camera=(), microphone=(), geolocation=()'}))assert.equal(headers[name],value,name);
 assert.ok(headers[process.env.CSP_ENFORCE==='1'?'content-security-policy':'content-security-policy-report-only']);
 console.log('Security headers verified');
 await page.getByRole('button',{name:'Enter the website'}).focus();
 await page.keyboard.press('Enter');
 await page.locator('.galactic-eye').waitFor({state:'detached',timeout:30000});
 await page.evaluate(()=>{const el=document.querySelector('.journey');document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,el.offsetTop+16.0888889/37.2*(el.offsetHeight-innerHeight));});
 await page.getByRole('button',{name:/aetheris · EXPLORE WORLD/i}).click({timeout:30000});
 const dialog=page.getByRole('dialog',{name:'Planetary command center'});
 await dialog.locator('.cc-areas .cc-screen').first().focus();
 await page.keyboard.press('Enter');
 await dialog.locator('.cc-fixed-cameras .cc-feed').first().click();
 await dialog.locator('.cc-view canvas').waitFor({timeout:120000});
 await page.waitForTimeout(3000);
 const findings=await page.evaluate(()=>window.cspFindings);
 console.log('CSP findings:',JSON.stringify(findings,null,2));
 if(findings.length)process.exitCode=1;
} finally {await browser.close();}
