import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {dirname} from 'node:path';
import {launchReviewBrowser} from './launch-review-browser.mjs';
test('Firefox review uses isolated app data, preserves browser options and cleans up',async()=>{
 let options,closed=false;
 const fake={launch:async value=>{options=value;return {on(){},async close(){closed=true;}};}};
 const session=await launchReviewBrowser('firefox',fake,{headless:true,env:{DMN_REVIEW_MARKER:'kept'}},{isolateFirefoxData:true});
 assert.equal(options.headless,true);assert.equal(options.env.DMN_REVIEW_MARKER,'kept');
 assert.notEqual(options.env.MOZ_APP_DATA,options.env.MOZ_LOCAL_APP_DATA);
 assert.equal(options.env.MOZ_DISABLE_CONTENT_SANDBOX,process.env.MOZ_DISABLE_CONTENT_SANDBOX);
 await access(options.env.MOZ_APP_DATA);await access(options.env.MOZ_LOCAL_APP_DATA);
 await session.close();assert.ok(closed);await assert.rejects(access(dirname(options.env.MOZ_APP_DATA)),{code:'ENOENT'});
});
test('failed Firefox launch removes its temporary application data',async()=>{
 let root;
 const fake={launch:async options=>{root=dirname(options.env.MOZ_APP_DATA);throw Error('launch failed');}};
 await assert.rejects(launchReviewBrowser('firefox',fake,{},{isolateFirefoxData:true}),/launch failed/);
 await assert.rejects(access(root),{code:'ENOENT'});
});
