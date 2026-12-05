import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/challenge-period.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/challenge-period.js'});
const {challengePeriodRows,challengePeriodDays,challengeOpportunity}=await import('../.test-build/challenge-period.js');
const cs=[{id:'a',name:'Walk',start:'2026-12-01',days:5,checkins:['2026-11-30','2026-12-01','2026-12-04','2026-12-04','2026-12-08']},{id:'b',name:'Read',start:'2026-12-01',days:5,checkins:[]}];
assert.deepEqual(challengePeriodRows(cs,'2026-12-01','2026-12-31','2026-12-04'),[{id:'a',name:'Walk',count:2}]);
assert.deepEqual(challengePeriodRows(cs,'2026-11-01','2026-12-31','2026-12-10'),[{id:'a',name:'Walk',count:2}],'Ignore duplicate and out-of-window check-ins');
assert.deepEqual(challengePeriodRows(cs,'2026-11-01','2026-11-30','2026-12-04'),[]);
const long={id:'long',name:'Read',start:'2026-11-29',days:14,goal:8,checkins:['2026-12-01','2026-12-10']};
assert.deepEqual(challengePeriodDays(long,'2026-12-01','2026-12-07','2026-12-04'),[
 {date:'2026-12-01',state:'done'},{date:'2026-12-02',state:'missed'},{date:'2026-12-03',state:'missed'},
 {date:'2026-12-04',state:'today'},{date:'2026-12-05',state:'upcoming'},{date:'2026-12-06',state:'upcoming'},{date:'2026-12-07',state:'upcoming'}
]);
assert.deepEqual(challengePeriodDays(long,'2026-11-01','2026-11-28','2026-12-04'),[]);
assert.equal(challengePeriodDays(long,'2026-12-10','2026-12-12','2026-12-04')[0].state,'upcoming','A future check-in is not shown as completed');
const weekdayHabit={id:1,name:'Walk',icon:'footprints',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-01'};
const scheduledDays=challengePeriodDays(long,'2026-12-04','2026-12-07','2026-12-04',weekdayHabit);
assert.deepEqual(scheduledDays.map(x=>x.state),['today','rest','rest','upcoming'],'Unscheduled days are not shown as missed');
const risk={id:'risk',start:'2026-12-01',days:5,goal:4,checkins:['2026-12-01']};
assert.deepEqual(challengeOpportunity(risk,'2026-12-04'),{done:1,remaining:2,atRisk:true});
assert.equal(challengeOpportunity({...risk,goal:3},'2026-12-04').atRisk,false);
assert.equal(challengeOpportunity(risk,'2026-12-07').atRisk,false,'Ended challenges are not labelled at risk');
console.log('Challenge-only period checks passed');
