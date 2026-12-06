import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,readFile} from 'node:fs/promises';
import {readBackupDetails,validateState,challengeProgressCsv} from '../src/backup.js';
await mkdir('.test-build',{recursive:true});
await build({stdin:{contents:"export * from './src/domain';export {dueNotices} from './src/notifications';export {challengePeriodDays} from './src/challenge-period';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.test-build/archive-to-pause.mjs'});
const d=await import('../.test-build/archive-to-pause.mjs');
const key='2026-12-06',h={id:1,name:'Walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:false,created:'2026-12-01',reminder:true,time:'09:00'};
const past={id:'past',name:'Past',start:'2026-11-01',days:5,goal:3,checkins:['2026-11-01','2026-11-03'],archived:true};
const linked={id:'linked',name:'Walk',habitId:1,linked:true,syncCompletion:true,start:'2026-12-04',days:7,goal:5,checkins:['2026-12-05']};
let legacy={...d.initialState('2026-12-01'),habits:[h],records:{'2026-12-03':{'1':true},'2026-12-05':{'1':true}},challenges:[past,linked]};
legacy=d.saveHabit(legacy,{...h,archived:true},false,'2026-12-05');
assert.equal(validateState(legacy),true);const before=structuredClone(legacy);const migrated=d.normalizeState(legacy);
assert.deepEqual(legacy,before,'Migration does not mutate the original state');assert.deepEqual(migrated.records,legacy.records);assert.equal(migrated.habits[0].paused,true);assert.equal(migrated.habits[0].archived,false);assert.equal(migrated.challenges[0].archived,false);assert.deepEqual(migrated.challenges[0].checkins,past.checkins);assert.deepEqual(migrated.challenges[1].checkins,linked.checkins);
for(const day of ['2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06']){assert.deepEqual(d.stats(migrated,d.dateFrom(day)),d.stats(legacy,d.dateFrom(day)),day+' progress is unchanged');assert.equal(d.scheduled(migrated.habits[0],d.dateFrom(day)),d.scheduled(legacy.habits[0],d.dateFrom(day)),day+' schedule is unchanged');}
assert.equal(d.markChallengeComplete(migrated,'linked',key,true,key),migrated,'A linked challenge cannot check in while the activity is paused');
const pausedNotices=d.dueNotices(migrated,new Date(2026,11,6,9,0));assert.equal(pausedNotices.length,0,'Paused activities do not send reminders');
let resumed=d.saveHabit(migrated,{...migrated.habits[0],paused:false},false,key);assert.equal(d.scheduled(resumed.habits[0],d.dateFrom(key)),true);assert.deepEqual(d.stats(resumed,d.dateFrom('2026-12-05')),d.stats(legacy,d.dateFrom('2026-12-05')),'Resuming preserves the archived-day completion');
assert.ok(d.dueNotices(resumed,new Date(2026,11,6,9,0)).some(n=>n.id.includes(':habit:1')),'Resuming restores activity reminders');
resumed=d.markComplete(resumed,1,key,true,key);assert.equal(resumed.records[key][1],true);assert.ok(resumed.challenges.find(c=>c.id==='linked').checkins.includes(key),'Completion sync resumes with its linked challenge');
resumed=d.markChallengeComplete(resumed,'linked',key,false,key);assert.equal(resumed.records[key][1],false,'Undoing a synced challenge check-in updates the activity');
const json=JSON.stringify({format:'evola',version:1,data:legacy}),file={size:json.length,text:async()=>json};const imported=d.normalizeState((await readBackupDetails(file)).data);assert.equal(imported.habits[0].paused,true);assert.equal(imported.challenges[0].archived,false);assert.deepEqual(imported.records,legacy.records);
const loaded=d.loadState({getItem:()=>JSON.stringify(legacy)});assert.equal(loaded.data.habits[0].paused,true);assert.deepEqual(loaded.data.challenges[0].checkins,past.checkins);
const csv=challengeProgressCsv(imported);assert.ok(!csv.includes('Archived'));assert.match(csv,/Past/,'Legacy challenge check-ins remain exportable');
const [activities,challenges,app,swipe]=await Promise.all(['src/Activities.tsx','src/Challenges.tsx','src/App.tsx','src/SwipeActivity.tsx'].map(p=>readFile(p,'utf8')));for(const source of [activities,challenges,app,swipe])assert.doesNotMatch(source,/Archive|archived|onArchive/,'Archive UI is removed');assert.match(swipe,/aria-label=\{'Pause '\+habit.name\}/);
console.log('Legacy archives migrate without losing history; pause, resume, reminders, challenge sync, backup and CSV integrations passed');

