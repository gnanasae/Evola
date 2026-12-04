import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/challenge-period.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/challenge-period.js'});
const {challengePeriodRows}=await import('../.test-build/challenge-period.js');
const cs=[{id:'a',name:'Walk',start:'2026-12-01',days:5,checkins:['2026-11-30','2026-12-01','2026-12-04','2026-12-04','2026-12-08']},{id:'b',name:'Read',start:'2026-12-01',days:5,checkins:[]}];
assert.deepEqual(challengePeriodRows(cs,'2026-12-01','2026-12-31','2026-12-04'),[{id:'a',name:'Walk',count:2}]);
assert.deepEqual(challengePeriodRows(cs,'2026-11-01','2026-12-31','2026-12-10'),[{id:'a',name:'Walk',count:2}],'Ignore duplicate and out-of-window check-ins');
assert.deepEqual(challengePeriodRows(cs,'2026-11-01','2026-11-30','2026-12-04'),[]);
console.log('Challenge-only period checks passed');
