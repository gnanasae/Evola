import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/outline-geometry.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/outline-geometry.js'});
const {dashOutline}=await import('../.test-build/outline-geometry.js');
for(const kind of ['chart','calendar','guide'])for(const [w,h] of [[16,12],[20,120],[27,150],[34,150],[42,44],[60.5625,52],[80,54]]){
 const o=dashOutline(w,h,kind);
 assert.ok(o.dash>0&&o.gap>0);
 assert.ok(Number.isInteger(o.count));
 assert.ok(Math.abs(o.count*(o.dash+o.gap)-o.perimeter)<1e-8,'Complete pairs close without a short final dash or gap');
 assert.ok(o.path.endsWith('Z'));
 assert.ok(o.dash>o.stroke,'Rounded ends leave an actual gap');
}
assert.equal(dashOutline(0,10,'chart'),null);
assert.equal(dashOutline(NaN,10,'calendar'),null);
console.log('Even outline checks passed: whole dash-gap pairs, closed contours, responsive sizes and invalid bounds.');
