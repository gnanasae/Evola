import assert from 'node:assert/strict';
import { readBackup, readBackupDetails, backupSummary, backupDescription, orphanedCompletions, backupActivityStatus, progressCsv, challengeProgressCsv, exportBackup, exportProgress, exportChallengeProgress, validateState } from '../src/backup.js';

const routine = () => ({
  habits: [{ id:1, name:'Walk', icon:'🚶', days:[1,1,1,1,1,0,0],
    paused:false, created:'2024-02-29', time:'23:59', reminder:true,
    skips:['2026-11-20'], scheduleHistory:[
      { effective:'2024-02-29', days:[1,1,1,1,1,1,1], paused:false, skips:[] },
      { effective:'2026-11-19', days:[1,1,1,1,1,0,0], paused:false, skips:['2026-11-20'] },
    ] }],
  records: { '2026-11-18': { 1:true }, '2026-11-19':{1:false} },
  settings: { theme:'orchid', weekStart:'sunday', timeFormat:'24' },
});
const file = data => ({ size:100, text:async () => JSON.stringify(data) });

assert.equal(validateState(routine()), true);
assert.deepEqual(await readBackup(file(routine())), routine(), 'legacy raw-state import');
assert.deepEqual(await readBackup(file({format:'evola',version:1,data:routine()})), routine(), 'versioned export import');
const details=await readBackupDetails(file({format:'evola',version:1,exportedAt:'2026-12-05T12:00:00.000Z',data:routine()}));
assert.equal(details.exportedAt,'2026-12-05T12:00:00.000Z');
assert.equal(details.version,1);
assert.deepEqual(backupSummary(details.data),{activities:1,completions:1,challenges:0});
assert.equal(backupDescription(details.data),'1 activity, 1 completion, 0 challenges');
const missing=routine();missing.records['2026-11-18']['8']=true;missing.records['2026-11-19']['9']=false;
assert.equal(orphanedCompletions(missing),1,'Import preview identifies completions whose activity is missing');
assert.deepEqual(backupActivityStatus({...routine(),habits:[{paused:true},{paused:true,archived:true},{paused:false}]}),{paused:1,archived:1},'Archived paused activities are not double counted');
assert.equal((await readBackupDetails(file(routine()))).exportedAt,null,'Legacy backup has no invented date');
const spreadsheet=routine();spreadsheet.habits[0].name='=Walk, "today"';
const csv=progressCsv(spreadsheet);
assert.match(csv,/"'=Walk, ""today"""/,'CSV escapes quotes and spreadsheet formulas');
assert.match(csv,/"2026-11-18","'=Walk, ""today""","Yes"/);
assert.match(csv,/"2026-11-19","'=Walk, ""today""","No"/);
const challengeBackup={...routine(),challenges:[{id:'linked',name:'Old name',habitId:1,linked:true,start:'2026-11-17',days:3,goal:1,checkins:['2026-11-19','2026-11-18','2026-11-18','2026-11-20']},{id:'independent',name:'=Read',start:'2026-11-01',days:30,goal:1,checkins:['2026-11-17']}]};
const challengeCsv=challengeProgressCsv(challengeBackup);
assert.equal(challengeCsv,'"Date","Challenge","Linked activity","Challenge starts","Archived"\r\n"2026-11-17","\'=Read","","2026-11-01","No"\r\n"2026-11-18","Walk","Walk","2026-11-17","No"\r\n"2026-11-19","Walk","Walk","2026-11-17","No"\r\n','Challenge export sorts and deduplicates check-ins, uses linked names, escapes formulas and excludes dates outside the challenge');
assert.equal(challengeProgressCsv(routine()),'"Date","Challenge","Linked activity","Challenge starts","Archived"\r\n','An empty challenge export has a usable header');
const legacy = routine();
delete legacy.habits[0].scheduleHistory;
delete legacy.habits[0].created;
delete legacy.habits[0].time;
delete legacy.habits[0].reminder;
legacy.settings = {};
assert.equal(validateState(legacy), true, 'optional legacy fields stay supported');

const invalid = [
  ['missing state', () => null],
  ['array state', () => []],
  ['missing habits', d => { delete d.habits; return d; }],
  ['missing settings', d => { delete d.settings; return d; }],
  ['bad records', d => { d.records=[]; return d; }],
  ['duplicate IDs', d => { d.habits.push({...d.habits[0]}); return d; }],
  ['unsafe habit ID', d => { d.habits[0].id=Number.MAX_SAFE_INTEGER+1; return d; }],
  ['unsafe record ID', d => { d.records['2026-11-19']={'9007199254740992':true}; return d; }],
  ['empty name', d => { d.habits[0].name=' '; return d; }],
  ['short schedule', d => { d.habits[0].days=[1]; return d; }],
  ['invalid schedule value', d => { d.habits[0].days[0]=2; return d; }],
  ['impossible creation date', d => { d.habits[0].created='2026-02-29'; return d; }],
  ['invalid month', d => { d.habits[0].created='2026-13-01'; return d; }],
  ['impossible skipped date', d => { d.habits[0].skips=['2026-11-31']; return d; }],
  ['impossible historical date', d => { d.habits[0].scheduleHistory[0].effective='2026-02-30'; return d; }],
  ['invalid historical schedule', d => { d.habits[0].scheduleHistory[0].paused='yes'; return d; }],
  ['impossible record date', d => { d.records={'2026-04-31':{1:true}}; return d; }],
  ['nonboolean check-in', d => { d.records['2026-11-19'][1]='true'; return d; }],
  ['invalid hour', d => { d.habits[0].time='24:00'; return d; }],
  ['invalid minute', d => { d.habits[0].time='23:60'; return d; }],
];
for (const [label, mutate] of invalid) {
  const data = mutate(routine());
  assert.equal(validateState(data), false, label);
  await assert.rejects(readBackup(file(data)), /supported Evola backup/, label);
}
for (const time of ['00:00','07:00','12:59','23:59']) {
  const data=routine(); data.habits[0].time=time;
  assert.equal(validateState(data),true,time);
}
await assert.rejects(readBackup({size:20_000_001,text:async()=>''}), /too large/);
await assert.rejects(readBackup({size:1,text:async()=>'{'}), /valid Evola JSON/);
await assert.rejects(readBackup(file({format:'evola',version:2,data:routine()})), /supported Evola backup/);
await assert.rejects(readBackup(file({...routine(),format:'evola',version:2})), /supported Evola backup/,'Unsupported versioned files cannot be mistaken for legacy state');
const originalDocument=globalThis.document,originalTimeout=globalThis.setTimeout,originalCreate=URL.createObjectURL,originalRevoke=URL.revokeObjectURL;
const links=[],created=[],revoked=[],timers=[];let clickFails=false;
try{
 globalThis.document={body:{appendChild(link){link.attached=true}},createElement(){const link={attached:false,click(){assert.equal(this.attached,true,'Download link is attached before click');if(clickFails)throw Error('Download blocked');this.clicked=true;},remove(){this.attached=false}};links.push(link);return link}};
 URL.createObjectURL=blob=>{created.push(blob);return 'blob:test-'+created.length};URL.revokeObjectURL=url=>revoked.push(url);
 globalThis.setTimeout=(fn,delay)=>{timers.push({fn,delay});return 1};
 exportBackup(routine());exportProgress(routine());exportChallengeProgress(challengeBackup);
 assert.deepEqual(links.map(link=>link.download),['evola-backup.json','evola-progress.csv','evola-challenges.csv']);
 assert.ok(links.every(link=>link.clicked&&!link.attached),'Downloads remove temporary links');
 assert.ok(timers.every(timer=>timer.delay===30000),'Downloads retain object URLs long enough for mobile browsers');
 timers.forEach(timer=>timer.fn());assert.deepEqual(revoked,['blob:test-1','blob:test-2','blob:test-3']);
 clickFails=true;assert.throws(()=>exportBackup(routine()),/Download blocked/);assert.equal(links.at(-1).attached,false,'Failed downloads remove temporary links');timers.at(-1).fn();assert.equal(revoked.at(-1),'blob:test-4','Failed downloads still release their object URL');
}finally{globalThis.document=originalDocument;globalThis.setTimeout=originalTimeout;URL.createObjectURL=originalCreate;URL.revokeObjectURL=originalRevoke;}
console.log(`Backup checks passed: raw/versioned/legacy imports, ${invalid.length} invalid state fixtures, calendar dates, reminder bounds, size and syntax.`);
