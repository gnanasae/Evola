import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir} from 'node:fs/promises';
await mkdir('.test-build',{recursive:true});
await build({entryPoints:['src/homeDragStability.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/home-drag-stability.js'});
const {stableDragTarget}=await import('../.test-build/home-drag-stability.js');
const boxes=[{id:1,top:100,bottom:160},{id:2,top:170,bottom:230}];
let current=1;
for(const y of [166,164,168,163,169]){current=stableDragTarget(boxes,current,y>165?2:1,y);assert.equal(current,1,'small jitter at boundary keeps original target')}
current=stableDragTarget(boxes,current,2,172);assert.equal(current,2,'crossing beyond buffer changes target');
for(const y of [164,166,163,168,161]){current=stableDragTarget(boxes,current,y>165?2:1,y);assert.equal(current,2,'jitter does not bounce back')}
assert.equal(stableDragTarget(boxes,current,1,158),1,'moving back clearly changes target');
console.log('Drag target stability checks passed');
