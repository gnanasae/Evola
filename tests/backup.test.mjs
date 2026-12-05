import assert from 'node:assert/strict';
import { readBackup, readBackupDetails, backupSummary, progressCsv, validateState } from '../src/backup.js';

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
assert.equal((await readBackupDetails(file(routine()))).exportedAt,null,'Legacy backup has no invented date');
const spreadsheet=routine();spreadsheet.habits[0].name='=Walk, "today"';
const csv=progressCsv(spreadsheet);
assert.match(csv,/"'=Walk, ""today"""/,'CSV escapes quotes and spreadsheet formulas');
assert.match(csv,/"2026-11-18","'=Walk, ""today""","Yes"/);
assert.match(csv,/"2026-11-19","'=Walk, ""today""","No"/);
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
console.log(`Backup checks passed: raw/versioned/legacy imports, ${invalid.length} invalid state fixtures, calendar dates, reminder bounds, size and syntax.`);
