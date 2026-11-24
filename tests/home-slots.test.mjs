import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/homeRowSlots.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/home-slots.js'});
const {homeRowSlots}=await import('../.test-build/home-slots.js');
for(const height of [180,250.25,343.55,396.55,520.55,650.333])for(const minimum of [64,76,88]){const {count,rowHeight}=homeRowSlots(height,minimum);assert.ok(rowHeight>=minimum);assert.ok(Math.abs(count*rowHeight+(count-1)*6+6-height)<.0001);}
console.log('Home slot sizing passed: fractional viewport heights, text scales and exact gap alignment.');
