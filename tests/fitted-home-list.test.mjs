import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/useFittedHomeList.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/fitted-home-list.js',external:['react']});
const {fittedHomeSlots}=await import('../.test-build/fitted-home-list.js');
let cases=0;
for(const minimum of [56,64,80,110])for(let height=minimum;height<1000;height+=7.3){
 const {count,rowHeight,viewportHeight}=fittedHomeSlots(height,minimum);
 assert.ok(rowHeight>=minimum-1e-8,'Rows never shrink below readable size');
 assert.equal(count*rowHeight+(count-1)*6,viewportHeight);
 assert.ok(viewportHeight<=height&&height-viewportHeight<count+1,'Integer pixel rows leave less than one pixel per row');
 for(let start=0;start<25;start++){
  const offset=start*(rowHeight+6);
  const lastBottom=(start+count-1)*(rowHeight+6)+rowHeight-offset;
  const nextTop=(start+count)*(rowHeight+6)-offset;
  assert.ok(Math.abs(lastBottom-viewportHeight)<1e-8);
  assert.ok(nextTop-viewportHeight>5.999999,'Next card stays fully below the viewport');
 }
 cases++;
}
console.log(`Fitted Home viewport passed: ${cases} screen/font combinations, exact whole rows and six-pixel separation at every list position.`);
