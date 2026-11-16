import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const output='work/mobile-review';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try {
 for(const width of [320,360,375,390,414,430,767]){
  const context=await browser.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:5173');
  await page.getByRole('button',{name:'Enter the website'}).tap();
  await page.locator('.galactic-eye').waitFor({state:'detached'});
  assert.equal(await page.locator('.mobile-chapter').count(),12);
  assert.equal(await page.locator('.journey-stage').count(),0);
  for(const label of await page.locator('.chapter-nav__label').all()){
   assert.ok(await label.evaluate(el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return b.width>10&&b.height>5&&s.clip==='auto'&&s.position==='static';}),'navigation labels must be visibly readable');
  }
  assert.equal(await page.locator('.site-shell').getAttribute('data-motion'),'off');
  for(const theme of ['light','dark']){
   if(theme==='dark')await page.getByRole('button',{name:'Switch to dark theme'}).tap();
   for(const id of ['arrival','skills','projects','project-03','contact','notes']){
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width}/${theme}/${id} overflow`);
   }
   await page.screenshot({path:`${output}/${width}-${theme}.png`});
  }
  await page.locator('.chapter-nav a[href="#projects"]').tap();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.chapter-nav a[href="#projects"]').getAttribute('aria-current'),'step');
  // Native touch input must move the document even when started on a visual.
  const cdp=await context.newCDPSession(page);
  await page.locator('[data-planet="equinox"]').scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width/2,y:450}]});
  for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width/2,y:450-i*25}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(200);
  assert.ok(await page.evaluate(()=>scrollY)>y,`${width}: touch scroll`);
  await page.getByRole('button',{name:'Explore equinox'}).tap();
  const dialog=page.getByRole('dialog',{name:'Planetary command center'});
  await dialog.waitFor();
  assert.equal(await dialog.locator('.mobile-card-rail').count(),1);
  const regions=dialog.getByRole('group',{name:'Geographical regions'});
  assert.equal(await regions.locator('button').count(),8);
  // Touch swipe must move the horizontal region rail without trapping vertical scroll.
  await regions.scrollIntoViewIfNeeded();
  const bounds=await regions.boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width-40,y:bounds.y+60}]});
  for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width-40-i*(width-80)/8,y:bounds.y+60}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(200);
  assert.ok(await regions.evaluate(el=>el.scrollLeft)>0,`${width}: horizontal region swipe`);
  await regions.getByRole('button',{name:/Frozen Expanse/}).tap();
  const sectors=dialog.getByRole('group',{name:'Survey sectors'});
  assert.equal(await sectors.locator('button').count(),4);
  await sectors.getByRole('button',{name:/Inner terrain/}).tap();
  await dialog.getByRole('button',{name:'Camera 04',exact:true}).tap();
  await dialog.locator('.mobile-camera-viewport').scrollIntoViewIfNeeded();
  await dialog.locator('.mobile-camera-viewport canvas').waitFor({timeout:60000});
  assert.equal(await dialog.locator('.mobile-camera-viewport canvas').count(),1);
  assert.equal(await dialog.locator('[data-cloud-error="true"]').count(),0);
  await dialog.getByRole('button',{name:'Look right',exact:true}).tap();
  await dialog.getByRole('button',{name:'Zoom in',exact:true}).tap();
  await dialog.getByLabel('360° touch look').check();
  assert.equal(await dialog.locator('.cc-panorama').evaluate(el=>getComputedStyle(el).touchAction),'none');
  await dialog.getByLabel('360° touch look').uncheck();
  assert.equal(await dialog.locator('.cc-panorama').evaluate(el=>getComputedStyle(el).touchAction),'pan-y');
  await dialog.getByRole('button',{name:'Expand camera'}).tap();
  await page.screenshot({path:`${output}/${width}-command.png`});
  await dialog.locator('.mobile-camera-viewport canvas').waitFor();
  await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.locator('.is-fullscreen').count(),0);
  await dialog.getByRole('button',{name:'Switch command to light theme'}).tap();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await dialog.getByRole('button',{name:'Return to orbit'}).tap();
  await dialog.waitFor({state:'detached'});
  await page.locator('#project-03').scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:'Datamosh',exact:true}).tap();
  assert.equal(await page.getByRole('button',{name:'Datamosh',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'X-ray',exact:true}).tap();
  assert.equal(await page.getByRole('button',{name:'X-ray',exact:true}).getAttribute('aria-pressed'),'true');
  await page.setViewportSize({width,height:640});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  results.push({width,status:'passed',checks:['both themes','overflow','navigation','touch scroll','region swipe','region/sector/camera selection','single active viewport','look/zoom controls','touch opt-in','fullscreen/Escape','portrait selectors','browser height resize','reduced motion']});
  console.log(`${width}px passed`);
  await context.close();
 }
 await writeFile(`${output}/results.json`,JSON.stringify(results,null,2));
}finally{await browser.close();}
