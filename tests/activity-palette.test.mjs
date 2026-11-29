import assert from 'node:assert/strict';
import {build} from 'esbuild';

await build({entryPoints:['src/activity-appearance.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/activity-appearance.js'});
const {activityCategory}=await import('../.test-build/activity-appearance.js');
const colours=new Set(['Drink water','Morning walk','Journal','Healthy breakfast','Bedtime routine','Skincare','Call family'].map(activityCategory));
assert.ok(colours.size>=7,'Core activity names must receive their own stable palette tones.');
console.log('Activity palette assignment passed');
