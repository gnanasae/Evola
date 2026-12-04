import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/activity-appearance.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/activity-appearance.js'});
const {activityCategory}=await import('../.test-build/activity-appearance.js');
const groups=[['Drink water','Meditation','Journal','Healthy breakfast','Skincare','Bedtime routine','Breathing practice','Wake up early'],['Morning walk','Stretching','Workout','Cycling','Swimming','Evening walk','Outdoor break','Dancing'],['Read 10 pages','Study','Learn a language','Practice music','Plan the day','Creative time','Tidy your space','Call family']];
for(const names of groups)assert.equal(new Set(names.map(activityCategory)).size,8,'Each preset group uses eight distinct tones');
for(const name of [...groups.flat(),'Practice guitar','Morning cycling','Evening cycling'])assert.equal(activityCategory(name),activityCategory('  '+name.toUpperCase()+'  '),'Names retain their color across views and case');
assert.ok(new Set(['Morning cycling','Evening cycling','Lunch run','Draw a picture','Practice guitar'].map(activityCategory)).size>2,'Custom activities use varied stable colors');
console.log('Preset and custom activity palette checks passed');
