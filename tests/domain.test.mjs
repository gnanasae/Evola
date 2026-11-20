import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { app as legacyApp } from './legacy-harness.mjs';
import { validateState } from '../src/backup.js';
await mkdir('.test-build',{recursive:true});
await build({entryPoints:['src/domain.ts','src/hooks.ts','src/ui.tsx','src/Activities.tsx','src/store.tsx'],bundle:true,platform:'node',format:'esm',outdir:'.test-build',packages:'external',jsx:'automatic'});
const d=await import('../.test-build/domain.js');
const {dropTarget,swipeDirection}=await import('../.test-build/hooks.js');
const copy=value=>JSON.parse(JSON.stringify(value));
const today=d.dateFrom('2026-11-19');
const fixture=()=>({habits:[
 {id:1,name:'Water',icon:'💧',days:[1,1,1,1,1,1,1],paused:false,created:'2026-11-14'},
 {id:2,name:'Weekdays',icon:'🚶',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-16',skips:['2026-11-18']},
 {id:3,name:'Paused',icon:'📖',days:[1,1,1,1,1,1,1],paused:true,created:'2026-11-14'},
 {id:4,name:'Changed',icon:'📝',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-01',scheduleHistory:[{effective:'2026-11-01',days:[1,1,1,1,1,1,1],paused:false,skips:[]},{effective:'2026-11-17',days:[1,1,1,1,1,0,0],paused:false,skips:['2026-11-18']}]}
],records:{'2026-11-16':{'1':true,'2':false,'4':true},'2026-11-19':{'1':true}},settings:{...d.defaultSettings},skips:{}});
let parityDays=0;
for(const weekStart of ['monday','sunday']){
 const data=fixture();data.settings.weekStart=weekStart;const legacy=legacyApp(copy(data));
 for(let date=d.dateFrom('2026-10-25');date<=d.dateFrom('2026-12-05');date=d.addDays(date,1)){
  const key=d.iso(date);assert.deepEqual(d.stats(data,date),copy(legacy.audit.stats(key)),'daily total parity '+key);
  for(const h of data.habits)assert.equal(d.scheduled(h,date),legacy.audit.scheduled(h,key));
  assert.equal(d.iso(d.startWeek(date,weekStart)),legacy.audit.start(key));parityDays++;
 }
 for(const period of ['week','month','year']){
  legacy.audit.period(period);const r=d.range(today,period,0,weekStart);assert.deepEqual([d.iso(r.start),d.iso(r.end)],copy(legacy.audit.range()));
  const actual=d.totalStats(data,r.start,r.end,today);let total=0,done=0;
  for(let date=new Date(r.start);date<=r.end&&date<=today;date=d.addDays(date,1)){const st=legacy.audit.stats(d.iso(date));total+=st.total;done+=st.done;}
  assert.deepEqual(actual,{total,done,rate:total?Math.round(done/total*100):null});
 }
}
const saved=fixture(),before=copy(saved);
const marked=d.markComplete(saved,2,'2026-11-19',true,'2026-11-19');assert.equal(marked.records['2026-11-19']['2'],true);assert.deepEqual(saved,before,'updates never mutate the prior state');
assert.equal(d.markComplete(saved,1,'2026-11-20',true,'2026-11-19'),saved,'future completion rejected');
assert.equal(d.markComplete(saved,2,'2026-11-18',true,'2026-11-19'),saved,'skipped date completion rejected');
assert.equal(d.dayStatus(saved,saved.habits[0],d.dateFrom('2026-11-18'),today),'missed');
assert.equal(d.dayStatus(saved,saved.habits[0],today,today),'completed');
assert.equal(d.dayStatus(saved,saved.habits[1],today,today),'pending');
assert.equal(d.dayStatus(saved,saved.habits[2],today,today),'rest');
assert.equal(d.calendarStatus(saved,d.dateFrom('2026-11-20'),today),'future');
const newDraft={id:0,name:'  Read daily  ',icon:'📖',days:[1,1,1,1,1,1,1],paused:false,time:'07:00'};
let next=d.saveHabit(saved,newDraft,true,'2026-11-19');assert.equal(next.habits[0].name,'Read daily');assert.equal(next.habits[0].created,'2026-11-19');assert.equal(next.habits[0].id,5);assert.ok(validateState(next));
assert.throws(()=>d.saveHabit(saved,{...newDraft,name:''},true,'2026-11-19'),/name/);
assert.throws(()=>d.saveHabit(saved,{...newDraft,days:[0,0,0,0,0,0,0]},true,'2026-11-19'),/day/);
assert.throws(()=>d.saveHabit(saved,{...newDraft,reminder:true,time:'24:00'},true,'2026-11-19'),/time/);
const changed=d.saveHabit(saved,{...saved.habits[0],paused:true},false,'2026-11-19');assert.equal(d.scheduled(changed.habits[0],d.dateFrom('2026-11-18')),true,'editing retains previous schedules');assert.equal(d.scheduled(changed.habits[0],today),false);
const changedTwice=d.saveHabit(changed,{...changed.habits[0],paused:false,days:[1,0,1,0,1,0,0]},false,'2026-11-19');assert.equal(changedTwice.habits[0].scheduleHistory.filter(h=>h.effective==='2026-11-19').length,1,'same-day edits replace that history entry');
next=d.addActivities(saved,[{name:'Water',icon:'💧'},{name:' New habit ',icon:'✨'},{name:'new habit',icon:'✨'}],'2026-11-19');assert.equal(next.habits.length,saved.habits.length+1);assert.equal(next.habits[0].name,'New habit');assert.deepEqual(next.records,saved.records);assert.deepEqual(next.settings,saved.settings);
assert.equal(d.addActivities(saved,[{name:'WATER',icon:'💧'}],'2026-11-19'),saved,'catalog duplicate is ignored');
next=d.reorder(saved,1,3);assert.deepEqual(next.habits.map(h=>h.id),[2,3,1,4]);assert.deepEqual(next.records,saved.records);assert.equal(d.reorder(saved,99,1),saved);
next=d.removeHabit(saved,1);assert.equal(next.habits.some(h=>h.id===1),false);assert.equal(next.records['2026-11-19']['1'],undefined);assert.equal(saved.records['2026-11-19']['1'],true);
const storage=text=>({getItem:()=>text});assert.deepEqual(d.loadState(storage(JSON.stringify(saved))).data,saved);assert.ok(d.loadState(storage('{bad')).notice);assert.ok(d.loadState({getItem:()=>{throw Error();}}).notice);
const invalidPreferences=fixture();invalidPreferences.settings={strikeWidth:900,strikeStyle:'x',iconStyle:'x',appIcon:'../../x'};const normalized=d.normalizeState(invalidPreferences);assert.equal(normalized.settings.strikeWidth,5);assert.equal(normalized.settings.iconStyle,'duotone');assert.equal(normalized.settings.appIcon,'sprout');assert.ok(validateState(normalized));
const leap=d.range(d.dateFrom('2024-02-29'),'month',0,'monday');assert.equal(d.iso(leap.end),'2024-02-29');
assert.equal(swipeDirection(-100,4,300),1);assert.equal(swipeDirection(100,4,300),-1);assert.equal(swipeDirection(30,90,300),0);assert.equal(swipeDirection(-100,0,1500),0);
const geometry=[{id:1,left:0,right:300,top:0,bottom:60},{id:2,left:0,right:300,top:60,bottom:120},{id:3,left:0,right:300,top:120,bottom:180}];assert.equal(dropTarget(geometry,30,90,1),2);assert.equal(dropTarget(geometry,30,130,1),3);assert.equal(dropTarget(geometry,400,90,1),null);assert.equal(dropTarget(geometry,30,10,1),null);
// Real React render output: user names remain text, never executable markup.
const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
await build({stdin:{contents:'export {Home} from "./src/Activities";export {AppProvider} from "./src/store";',resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',format:'esm',outfile:'.test-build/react-test.js',packages:'external',jsx:'automatic'});
const {Home,AppProvider}=await import('../.test-build/react-test.js');
const hostile=fixture();hostile.habits[0].name='<img src=x onerror=alert(1)>';
globalThis.localStorage={getItem:key=>key==='evola_v1'?JSON.stringify(hostile):'yes'};globalThis.location={search:''};
const markup=renderToStaticMarkup(React.createElement(AppProvider,null,React.createElement(Home,{onManage(){},onAdd(){}})));
assert.ok(!markup.includes('<img src=x'));assert.ok(markup.includes('&lt;img'));assert.ok(markup.includes('Today'));assert.ok(markup.includes('Manage'));
console.log(`React migration checks passed: ${parityDays} daily parity cases, weekly/monthly/yearly parity, immutable CRUD/history, storage migration, validation, duplicates, drag geometry, swipe guards and escaped React rendering.`);
