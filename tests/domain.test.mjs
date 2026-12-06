import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { app as legacyApp } from './legacy-harness.mjs';
import { validateState } from '../src/backup.js';
await mkdir('.test-build',{recursive:true});
await build({entryPoints:['src/domain.ts','src/hooks.ts','src/ui.tsx','src/Activities.tsx','src/store.tsx','src/sheet-gesture.ts','src/BotanicalStrike.tsx','src/botanical-models.ts'],bundle:true,platform:'node',format:'esm',outdir:'.test-build',packages:'external',jsx:'automatic'});
const d=await import('../.test-build/domain.js');
for(const cardStyle of ['outlined','tonal','porcelain','frost']){
 const state=d.initialState();state.settings.cardStyle=cardStyle;
 assert.equal(d.normalizeState(JSON.parse(JSON.stringify(state))).settings.cardStyle,cardStyle,'Card style survives saved state and backup round trips');
}
assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardStyle:'lift'}}).settings.cardStyle,'tonal','Retired Soft Lift migrates to Soft Tonal');
for(const style of ['soft','solid']){const state=d.initialState();state.settings.highlightStyle=style;assert.equal(d.normalizeState(JSON.parse(JSON.stringify(state))).settings.highlightStyle,style);assert.ok(validateState(state));}
assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,highlightStyle:'invalid'}}).settings.highlightStyle,'soft');
for(const [theme,mode] of [['mint','light'],['cobalt','dark'],['orchid','dark']]){const saved=d.initialState();saved.settings.theme=theme;delete saved.settings.colorMode;assert.equal(d.normalizeState(saved).settings.colorMode,mode,'Older saved themes retain their appearance');}
for(const theme of ['ember','mulberry','moss','oxblood','lagoon']){const saved=d.initialState();saved.settings.theme=theme;delete saved.settings.colorMode;assert.equal(d.normalizeState(saved).settings.colorMode,'dark',`${theme} retains dark mode after migration`);}
for(const theme of ['sorbet','matcha','aurora','dune']){const saved=d.initialState();saved.settings.theme=theme;delete saved.settings.colorMode;assert.equal(d.normalizeState(saved).settings.colorMode,'light',`${theme} retains light mode after migration`);}
for(const theme of ['ember','sorbet'])for(const colorMode of ['light','dark']){const saved=d.initialState();Object.assign(saved.settings,{theme,colorMode});assert.equal(d.normalizeState(saved).settings.colorMode,colorMode,'Explicit color mode survives legacy theme migration');}
for(const mode of ['light','dark']){const saved=d.initialState();saved.settings.theme='mint';saved.settings.colorMode=mode;assert.ok(validateState(saved));assert.equal(d.normalizeState(JSON.parse(JSON.stringify(saved))).settings.colorMode,mode,'Color mode survives backup and reload');}
for(const theme of ['mint','ocean','lavender','paper','glacier','rose','cloud','lemon','dusk','ink','orchid','mono','noirgold','cobalt'])for(const colorMode of ['light','dark'])for(const highlightStyle of ['soft','solid']){const saved=d.initialState();Object.assign(saved.settings,{theme,colorMode,highlightStyle});const json=JSON.stringify(saved);assert.ok(validateState(JSON.parse(json)));const loaded=d.loadState({getItem:()=>json}).data.settings;assert.deepEqual([loaded.theme,loaded.colorMode,loaded.highlightStyle],[theme,colorMode,highlightStyle],`${theme} ${colorMode} ${highlightStyle} survives reload`);}
for(const [oldTheme,replacement] of [['sorbet','paper'],['dune','paper'],['ember','noirgold'],['mulberry','orchid'],['moss','noirgold'],['oxblood','orchid']]){const saved=d.initialState();saved.settings.theme=oldTheme;assert.ok(validateState(saved),'Legacy backup remains valid');assert.equal(d.normalizeState(saved).settings.theme,replacement);assert.equal(d.loadState({getItem:()=>JSON.stringify(saved)}).data.settings.theme,replacement,'Saved theme migrates on launch');}
for(const theme of ['cobalt']){const state=d.initialState();state.settings.theme=theme;assert.ok(validateState(state));assert.equal(d.normalizeState(state).settings.theme,theme);}
for(const value of [undefined,null,'bad','edge'])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardStyle:value}}).settings.cardStyle,'outlined','Old and invalid card choices retain Outlined');

for(const size of [.75,1,1.25,1.5]){const state=d.initialState();state.settings.flowerSize=size;assert.equal(d.normalizeState(JSON.parse(JSON.stringify(state))).settings.flowerSize,size);assert.ok(validateState(state));}
for(const [value,expected] of [[-2,.25],[9,1.5],['bad',.65],[undefined,.65]])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,flowerSize:value}}).settings.flowerSize,expected);
for(const width of [.75,1.25,2,3]){const state=d.initialState();state.settings.flowerWidth=width;assert.equal(d.normalizeState(JSON.parse(JSON.stringify(state))).settings.flowerWidth,width);assert.ok(validateState(state));}
for(const [value,expected] of [[-5,.5],[100,3],['bad',.75],[undefined,.75]])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,flowerWidth:value}}).settings.flowerWidth,expected);
for(const fontStyle of ['system','classic','handwritten','mono'])for(const fontSize of ['small','standard','large','extra']){const state=d.initialState();state.settings.fontStyle=fontStyle;state.settings.fontSize=fontSize;assert.ok(validateState(state));assert.equal(d.normalizeState(JSON.parse(JSON.stringify(state))).settings.fontStyle,fontStyle);assert.equal(d.normalizeState(state).settings.fontSize,fontSize);}
for(const fontStyle of ['outfit','rounded','serif','manrope','dmSans'])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,fontStyle}}).settings.fontStyle,'system','Retired fonts migrate safely to Standard');
const legacyFonts=d.initialState();delete legacyFonts.settings.fontStyle;delete legacyFonts.settings.fontSize;assert.equal(d.normalizeState(legacyFonts).settings.fontStyle,'system');assert.equal(d.normalizeState(legacyFonts).settings.fontSize,'standard');assert.equal(d.normalizeState({...legacyFonts,settings:{...legacyFonts.settings,fontStyle:'bad',fontSize:'bad'}}).settings.fontSize,'standard');
const {dropTarget,swipeDirection}=await import('../.test-build/hooks.js');
const copy=value=>JSON.parse(JSON.stringify(value));
const today=d.dateFrom('2026-11-19');
const fixture=()=>({habits:[
 {id:1,name:'Water',icon:'💧',days:[1,1,1,1,1,1,1],paused:false,created:'2026-11-14'},
 {id:2,name:'Weekdays',icon:'🚶',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-16',skips:['2026-11-18']},
 {id:3,name:'Paused',icon:'📖',days:[1,1,1,1,1,1,1],paused:true,created:'2026-11-14'},
 {id:4,name:'Changed',icon:'📝',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-01',scheduleHistory:[{effective:'2026-11-01',days:[1,1,1,1,1,1,1],paused:false,skips:[]},{effective:'2026-11-17',days:[1,1,1,1,1,0,0],paused:false,skips:['2026-11-18']}]}
],records:{'2026-11-16':{'1':true,'2':false,'4':true},'2026-11-19':{'1':true}},settings:{...d.defaultSettings},skips:{}});
const resetFixture=fixture();resetFixture.habits[0].skips=['2026-11-18','2026-11-22'];const resetState=d.resetProgress(resetFixture,'2026-11-19');
assert.deepEqual(resetState.records,{},'Reset clears completion history');
assert.equal(d.calendarStatus(resetState,d.dateFrom('2026-11-18'),today),'rest','Past days do not become missed after reset');
assert.equal(d.stats(resetState,today).done,0,'Today starts with no completions');
assert.deepEqual(resetState.habits[0].skips,['2026-11-22'],'Future skips are preserved');
assert.deepEqual(resetState.settings,resetFixture.settings,'Settings are preserved');
assert.ok(validateState(JSON.parse(JSON.stringify(resetState))),'Reset state survives backup validation');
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
const spaced={...saved,habits:[{...saved.habits[0],name:'Morning   Walk'}]};
assert.equal(d.addActivities(spaced,[{name:'  morning walk ',icon:'🚶'}],'2026-11-19'),spaced,'Duplicate comparison ignores spacing and case');
const unicode={...saved,habits:[{...saved.habits[0],name:'Café'}]};
assert.equal(d.addActivities(unicode,[{name:'Cafe\u0301',icon:'☕'}],'2026-11-19'),unicode,'Equivalent Unicode names do not create duplicates');
const orphaned={...d.initialState('2026-11-19'),habits:[],records:{'2026-11-18':{'1':true,'2':false}},challenges:[{id:'old',habitId:3,name:'Old',start:'2026-11-01',days:3,goal:1}]};
const recoveredAdd=d.addActivities(orphaned,[{name:'New one',icon:'✨'},{name:'New two',icon:'✨'}],'2026-11-19');
assert.deepEqual(recoveredAdd.habits.map(h=>h.id),[4,5],'New activities cannot inherit orphaned records or challenge IDs');
const recoveredSave=d.saveHabit(orphaned,{id:0,name:'New',icon:'✨',days:[1,1,1,1,1,1,1],paused:false},true,'2026-11-19');
assert.equal(recoveredSave.habits[0].id,4,'The editor also avoids reusing historical IDs');
assert.equal(d.completed(recoveredSave,recoveredSave.habits[0],'2026-11-18'),false);
next=d.reorder(saved,1,3);assert.deepEqual(next.habits.map(h=>h.id),[2,3,1,4]);assert.deepEqual(next.records,saved.records);assert.equal(d.reorder(saved,99,1),saved);
next=d.removeHabit(saved,1);assert.equal(next.habits.some(h=>h.id===1),false);assert.equal(next.records['2026-11-19']['1'],undefined);assert.equal(saved.records['2026-11-19']['1'],true);
const storage=text=>({getItem:()=>text});assert.deepEqual(d.loadState(storage(JSON.stringify(saved))).data,saved);assert.ok(d.loadState(storage('{bad')).notice);assert.ok(d.loadState({getItem:()=>{throw Error();}}).notice);
const invalidPreferences=fixture();invalidPreferences.settings={strikeWidth:900,strikeStyle:'x',iconStyle:'x',appIcon:'../../x'};const normalized=d.normalizeState(invalidPreferences);assert.equal(normalized.settings.strikeWidth,5);assert.equal(normalized.settings.iconStyle,'duotone');assert.equal(normalized.settings.appIcon,'sprout');assert.ok(validateState(normalized));
const leap=d.range(d.dateFrom('2024-02-29'),'month',0,'monday');assert.equal(d.iso(leap.end),'2024-02-29');
assert.equal(swipeDirection(-100,4,300),1);assert.equal(swipeDirection(100,4,300),-1);assert.equal(swipeDirection(30,90,300),0);assert.equal(swipeDirection(-100,0,1500),0);
const geometry=[{id:1,left:0,right:300,top:0,bottom:60},{id:2,left:0,right:300,top:60,bottom:120},{id:3,left:0,right:300,top:120,bottom:180}];assert.equal(dropTarget(geometry,30,90,1),2);assert.equal(dropTarget(geometry,30,130,1),3);assert.equal(dropTarget(geometry,400,90,1),null);assert.equal(dropTarget(geometry,30,10,1),null);
// Real React render output: user names remain text, never executable markup.
const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
const {BotanicalStrike}=await import('../.test-build/BotanicalStrike.js'),{botanicalModels}=await import('../.test-build/botanical-models.js');
assert.equal(Object.keys(botanicalModels).length,9);
const {flowerForActivity,automaticFlowers}=await import('../.test-build/botanical-models.js');
assert.deepEqual([...new Set(Array.from({length:100},(_,id)=>flowerForActivity(id)))].sort(),['daisy','lily','twinLilies','wildRose']);
for(const id of [1,2,3,4,100,Date.now()]){assert.equal(flowerForActivity(id),flowerForActivity(id));assert.ok(automaticFlowers.includes(flowerForActivity(id)));}
const botanicalMarkup=new Set();for(const model of Object.keys(botanicalModels)){const state=d.initialState();state.settings.strikeStyle='botanical';state.settings.botanicalModel=model;assert.ok(validateState(state));const restored=d.normalizeState(JSON.parse(JSON.stringify(state)));assert.equal(restored.settings.botanicalModel,model);assert.equal(restored.settings.strikeStyle,'botanical');const html=renderToStaticMarkup(React.createElement(BotanicalStrike,{model}));assert.ok(html.includes('botanical-vine'));assert.ok(html.includes('aria-hidden="true"'));botanicalMarkup.add(html);}assert.equal(botanicalMarkup.size,9,'Each selected flower model has distinct artwork');
const {botanicalStemY,botanicalJoin}=await import('../.test-build/BotanicalStrike.js');
for(const length of [24,80,200]){assert.ok(Math.abs(botanicalStemY(length,0)-2)<1e-6);assert.ok(Math.abs(botanicalStemY(length,length*.4)+2)<1e-6);assert.ok(Math.abs(botanicalStemY(length,length)+1)<1e-6);}
for(const size of [.25,.65,1.5]){const join=botanicalJoin('daisy',size);assert.ok(Math.abs(Math.hypot(join.x,join.y)-4*size)<1e-8);assert.deepEqual(botanicalJoin('lily',size),{x:0,y:0});}
const {botanicalLayout}=await import('../.test-build/BotanicalStrike.js');
for(const model of Object.keys(botanicalModels))for(const width of [60,100,180,320])for(const size of [.25,.65,1.5]){
 const layout=botanicalLayout(model,width,size);assert.ok(layout.scale>0);assert.equal(layout.scale,size,'Botanical size must not depend on label width');
 for(let i=1;i<layout.positions.length;i++)assert.ok(layout.positions[i]-layout.positions[i-1]>48*layout.scale,'Adjacent flowers retain space');
 for(const botanicalStyle of ['bloom','vine']){const html=renderToStaticMarkup(React.createElement(BotanicalStrike,{model,size,botanicalStyle}));assert.equal(html.includes('class="botanical-leaf"'),botanicalStyle==='vine');}
}
for(const model of Object.keys(botanicalModels))for(const size of [.25,.65,1,1.5]){
 const layouts=[40,68,92,160,280].map(width=>botanicalLayout(model,width,size));
 assert.ok(layouts.every(layout=>layout.scale===size),'Short and long activities have identical flower and leaf scale');
 assert.ok(layouts[0].count<=layouts.at(-1).count,'Only density adapts to short labels');
}
assert.equal(botanicalLayout('lilyTrail',68,1).count,1);
assert.equal(botanicalLayout('lilyTrail',280,1).count,3);
for(const botanicalStyle of ['bloom','vine']){const data=d.initialState();data.settings.botanicalStyle=botanicalStyle;assert.equal(d.normalizeState(JSON.parse(JSON.stringify(data))).settings.botanicalStyle,botanicalStyle);}
assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,botanicalStyle:'invalid'}}).settings.botanicalStyle,'vine');
assert.equal(d.defaultSettings.flowerSize,.65);assert.equal(d.defaultSettings.flowerWidth,.75);
assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,botanicalModel:'bad'}}).settings.botanicalModel,'classicRose');
console.log('Botanical choices passed: nine distinct models, backup persistence and invalid/legacy normalization.');
await build({stdin:{contents:'export {Home} from "./src/Activities";export {AppProvider} from "./src/store";',resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',format:'esm',outfile:'.test-build/react-test.js',packages:'external',jsx:'automatic'});
const {Home,AppProvider}=await import('../.test-build/react-test.js');
const hostile=fixture();hostile.habits[0].name='<img src=x onerror=alert(1)>';
globalThis.localStorage={getItem:key=>key==='evola_v1'?JSON.stringify(hostile):'yes'};globalThis.location={search:''};
const markup=renderToStaticMarkup(React.createElement(AppProvider,null,React.createElement(Home,{onEdit(){},onAdd(){}})));
assert.ok(!markup.includes('<img src=x'));assert.ok(markup.includes('&lt;img'));assert.ok(markup.includes('Today'));assert.ok(!markup.includes('>Manage<'));assert.ok(!markup.includes('home-add-icon'),'Home add action lives in the bottom navigation');
console.log(`React migration checks passed: ${parityDays} daily parity cases, weekly/monthly/yearly parity, immutable CRUD/history, storage migration, validation, duplicates, drag geometry, swipe guards and escaped React rendering.`);

await build({entryPoints:['src/row-gestures.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/row-gestures.js'});
const {RowGesture,ROW_ACTION_WIDTH}=await import('../.test-build/row-gestures.js');
const g=new RowGesture();g.begin(200,50,false);assert.deepEqual(g.finish(200,50),{handled:false,open:false},'tap remains completion');
g.begin(200,50,false);assert.equal(g.move(188,51).kind,'reveal');assert.equal(g.finish(110,53).open,true,'left swipe opens actions');
g.begin(100,50,true);assert.equal(g.move(200,52).reveal,32);assert.equal(g.finish(220,52).open,false,'right swipe closes actions');
g.begin(200,50,false);assert.equal(g.move(195,120).kind,'vertical');assert.equal(g.longPress(),false);assert.equal(g.finish(195,120).handled,false,'vertical scroll does not open actions');
g.begin(200,50,false);assert.equal(g.longPress(),true);assert.deepEqual(g.finish(200,50),{handled:true,open:true},'held press opens actions without completing');
g.begin(200,50,false);g.move(180,50);assert.equal(g.longPress(),false,'movement cancels hold');assert.equal(g.finish(150,50).open,false,'short swipe snaps closed');
g.begin(200,50,true);assert.equal(g.cancel(),true);assert.equal(g.active,false);g.begin(200,50,false);assert.equal(g.move(-900,50).reveal,ROW_ACTION_WIDTH,'reveal is bounded');
console.log('Row action checks passed: tap, left/right swipe, vertical scroll, long press, short-swipe threshold, cancellation and bounded reveal.');

assert.equal(d.weekRangeLabel(d.dateFrom('2026-11-16'),d.dateFrom('2026-11-22')),'16–22 November 2026');
assert.equal(d.weekRangeLabel(d.dateFrom('2026-11-30'),d.dateFrom('2026-12-06')),'30 Nov – 6 Dec 2026');
assert.equal(d.weekRangeLabel(d.dateFrom('2026-12-28'),d.dateFrom('2027-01-03')),'28 Dec 2026 – 3 Jan 2027');

assert.ok(!markup.includes('type="checkbox"'),'Home completion uses tappable rows');
assert.ok(!markup.includes('completed-undo'),'No extra Undo chrome');
assert.ok(markup.includes('floating-actions'),'Floating action menus');
assert.ok(markup.includes('Hold briefly'),'Long press instructions');
assert.ok(markup.includes('Complete all'),'Bulk complete is available on Home');
assert.ok(markup.includes('home-tab-count'),'Remaining count stays visible');
assert.ok(markup.includes('home-tab-completed'),'Completed count stays visible even at zero');
assert.ok(markup.includes('aria-label="Activity actions"'));assert.ok(markup.includes('aria-haspopup="dialog"'));
assert.ok(!markup.includes('home-undo-all'),'Bulk Undo is inside a popover');
const bulkDay='2026-11-19',bulk=d.initialState('2026-11-01');bulk.habits[1].paused=true;bulk.habits[2].skips=[bulkDay];bulk.records={'2026-11-18':{'1':true},[bulkDay]:{'2':true,'3':true}};
const beforeBulk=JSON.stringify(bulk),allDone=d.markAllComplete(bulk,bulkDay,true,bulkDay);
assert.equal(JSON.stringify(bulk),beforeBulk,'Bulk action is immutable');assert.deepEqual(allDone.records['2026-11-18'],bulk.records['2026-11-18']);
assert.equal(d.stats(allDone,d.dateFrom(bulkDay)).done,7,'A paused activity retains its prior completion');assert.equal(allDone.records[bulkDay]['2'],true);assert.equal(allDone.records[bulkDay]['3'],true);
assert.equal(d.markAllComplete(allDone,bulkDay,true,bulkDay),allDone,'Repeated complete is a no-op');
const allUndone=d.markAllComplete(allDone,bulkDay,false,bulkDay);assert.equal(d.stats(allUndone,d.dateFrom(bulkDay)).done,1,'Bulk undo leaves the paused completion intact');assert.equal(allUndone.records[bulkDay]['2'],true);assert.equal(allUndone.records[bulkDay]['3'],true);
assert.equal(d.markAllComplete(bulk,'2026-11-18',true,bulkDay),bulk);assert.equal(d.markAllComplete(bulk,'2026-11-20',true,bulkDay),bulk);
console.log('Refined Home rendering checks passed.');

await build({entryPoints:['src/progress-chart.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/progress-chart.js'});
const {progressBuckets}=await import('../.test-build/progress-chart.js');
for(const period of ['week','month','year']){const r=d.range(today,period,0,'monday'),all=progressBuckets(saved,r.start,r.end,today,period),expected=d.totalStats(saved,r.start,r.end,today);assert.equal(all.reduce((n,b)=>n+b.done,0),expected.done);assert.equal(all.reduce((n,b)=>n+b.total,0),expected.total);assert.ok(all.every(b=>b.start<=b.end));if(period==='week')assert.equal(all.length,7);if(period==='year')assert.equal(all.length,12);for(let i=1;i<all.length;i++)assert.equal(d.iso(d.addDays(all[i-1].end,1)),d.iso(all[i].start),'buckets have no gaps or overlaps');}
const feb=progressBuckets(saved,d.dateFrom('2024-02-01'),d.dateFrom('2024-02-29'),d.dateFrom('2024-02-15'),'month');assert.equal(d.iso(feb.at(-1).end),'2024-02-29');assert.ok(feb.filter(b=>b.future).every(b=>b.total===0&&b.done===0));
console.log('Dashboard checks passed: bucket totals match summaries, contiguous spans, future exclusion, leap month and all 12 months.');

await build({stdin:{contents:'export {Progress} from "./src/Progress";export {AppProvider} from "./src/store";',resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',format:'esm',outfile:'.test-build/rhythm-test.js',packages:'external',jsx:'automatic'});
const rhythm=await import('../.test-build/rhythm-test.js');const rhythmMarkup=renderToStaticMarkup(React.createElement(rhythm.AppProvider,null,React.createElement(rhythm.Progress,{active:true})));
assert.ok(rhythmMarkup.includes('aria-label="Rhythm overview"'));assert.ok(rhythmMarkup.includes('rhythm-summary'));assert.ok(rhythmMarkup.includes('dashboard-chart-detail'),'Today detail is selected by default');assert.ok(!rhythmMarkup.includes('period-track'),'No redundant overall meter');assert.ok(!rhythmMarkup.includes('Your progress'));assert.ok(!rhythmMarkup.includes('Completed / scheduled'));assert.equal((rhythmMarkup.match(/class="dashboard-bar /g)||[]).length,7);assert.ok(rhythmMarkup.includes('&lt;img'),'User names remain escaped inside calendar details');
console.log('Rhythm card rendering passed: chart-first card, 7 bars, compact footer, no duplicate meter and today selected by default.');

assert.ok(!rhythmMarkup.includes("Activity breakdown"),"Activity breakdown removed from Progress");

const refined=await import('../.test-build/progress-chart.js');
const sampleBucket={start:d.dateFrom('2026-11-18'),end:d.dateFrom('2026-11-18'),label:'W',done:0,total:2,rate:0,future:false};
assert.equal(refined.bucketStatus(sampleBucket,today),'missed');
assert.equal(refined.bucketStatus({...sampleBucket,end:today},today),'pending');
assert.equal(refined.bucketStatus({...sampleBucket,total:0},today),'not-scheduled');
assert.equal(refined.bucketStatus({...sampleBucket,future:true,total:0},today),'upcoming');
assert.equal(refined.bucketStatus({...sampleBucket,done:2,rate:100},today),'completed');
assert.equal(refined.bucketStatus({...sampleBucket,done:1,rate:50},today),'partial');
assert.equal(d.iso(refined.calendarMonth(d.dateFrom('2026-01-31'),-1)),'2025-12-01');
assert.equal(d.iso(refined.calendarMonth(d.dateFrom('2024-03-31'),-1)),'2024-02-01');
assert.equal(refined.monthOffset(today,d.dateFrom('2025-12-01')),-11);
const linked=progressBuckets(saved,d.dateFrom('2026-11-16'),d.dateFrom('2026-11-22'),today,'week');
assert.equal(refined.bucketIndexForDate(linked,d.dateFrom('2026-11-18')),2);
assert.equal(refined.bucketIndexForDate(linked,d.dateFrom('2026-10-18')),-1);
assert.equal(refined.rhythmRangeLabel(d.dateFrom('2026-11-16'),d.dateFrom('2026-11-22'),'week'),'16–22 Nov 2026');
assert.equal(refined.rhythmRangeLabel(d.dateFrom('2026-12-28'),d.dateFrom('2027-01-03'),'week'),'28 Dec 2026 – 3 Jan 2027');
assert.ok(rhythmMarkup.includes('rhythm-period-label'));assert.ok(rhythmMarkup.includes('Previous month'));assert.ok(rhythmMarkup.includes('Previous week'));assert.ok(rhythmMarkup.includes('progress-period-tabs'));assert.ok(rhythmMarkup.includes('role="tablist"'));assert.equal((rhythmMarkup.match(/role="tab"/g)||[]).length,3);assert.ok(!rhythmMarkup.includes('rhythm-period-trigger'));assert.ok(!rhythmMarkup.includes('<select'));
console.log('Progress refinements passed: all six bucket states, linked-date matching, compact ranges, calendar month/year rollover and accessible floating period control.');

const defaultSelectedBars=[...rhythmMarkup.matchAll(/<button\b[^>]*class="dashboard-bar [^"]*"[^>]*>/g)].map(m=>m[0]).filter(tag=>tag.includes('aria-pressed="true"'));
assert.equal(defaultSelectedBars.length,1,'Exactly one Rhythm column selected initially');
assert.ok(defaultSelectedBars[0].includes(d.longDate(d.todayDate())),'Selected default column is the local current date');
console.log('Current-date default selection regression passed.');

assert.equal(d.normalizeState({...fixture(),settings:{...d.defaultSettings,completionStyle:"invalid"}}).settings.completionStyle,"strike");
assert.equal(d.normalizeState({...fixture(),settings:{...d.defaultSettings,completionStyle:"fill"}}).settings.completionStyle,"fill");
assert.ok(!markup.includes("completed-card"),"No separate heavy Completed card");
const completedFixture=fixture();completedFixture.records[d.iso(d.todayDate())]={'1':true};
globalThis.localStorage={getItem:key=>key==='evola_v1'?JSON.stringify(completedFixture):'yes'};
const completedMarkup=renderToStaticMarkup(React.createElement(AppProvider,null,React.createElement(Home,{onEdit(){},onAdd(){}})));
assert.ok(completedMarkup.includes('id="home-tab-completed"'),'Completed tab exists when there are completions');
assert.match(completedMarkup,/id="home-tab-completed"[^>]*aria-selected="false"/,'Activities is selected initially');
assert.ok(completedMarkup.includes('Undo completion of Water'),'Completed cards can be restored');
console.log("Completion preferences: legacy defaults, invalid normalization, fill preference persistence and single-list Home passed.");

assert.ok(!completedMarkup.includes('class="completion-undo"'),"Completed items have no separate Undo control");


assert.equal(d.normalizeState({...fixture(),settings:{...d.defaultSettings,appIcon:"leaf"}}).settings.appIcon,"sprout");
assert.equal(d.normalizeState({...fixture(),settings:{...d.defaultSettings,appIcon:"sunrise"}}).settings.appIcon,"sunrise");

// Preset names are immutable, while custom names and every schedule remain editable.
const presetState=d.addActivities({...fixture(),habits:[]},[{name:'Drink water',icon:'💧'}],'2026-11-19');
const presetHabit=presetState.habits[0];
assert.equal(presetHabit.origin,'preset');
const editedPreset=d.saveHabit(presetState,{...presetHabit,name:'Renamed',days:[1,0,1,0,1,0,0]},false,'2026-11-19');
assert.equal(editedPreset.habits[0].name,'Drink water');assert.deepEqual(editedPreset.habits[0].days,[1,0,1,0,1,0,0]);
assert.equal(d.isPresetHabit({...presetHabit,origin:undefined}),true,'Legacy library names are locked');
const customState=d.saveHabit({...fixture(),habits:[]},{...presetHabit,name:'My evening plan'},true,'2026-11-19');
assert.equal(customState.habits[0].origin,'custom');
assert.equal(d.saveHabit(customState,{...customState.habits[0],name:'My revised plan'},false,'2026-11-19').habits[0].name,'My revised plan');
assert.ok(validateState(editedPreset));
console.log('Preset name protection and custom name editing passed.');

const {sheetGestureResult,sheetContentGesture}=await import('../.test-build/sheet-gesture.js');
assert.equal(sheetContentGesture(0,5,0),'wait');assert.equal(sheetContentGesture(2,25,0),'drag');assert.equal(sheetContentGesture(2,25,10),'scroll');assert.equal(sheetContentGesture(25,2,0),'scroll');assert.equal(sheetContentGesture(0,-25,0),'scroll');
assert.equal(sheetGestureResult(-80,250,false),'expand');
assert.equal(sheetGestureResult(100,250,false),'dismiss');
assert.equal(sheetGestureResult(100,250,true),'collapse');
assert.equal(sheetGestureResult(30,40,false),'dismiss');
assert.equal(sheetGestureResult(10,250,false),'stay');
assert.equal(sheetGestureResult(-15,250,false),'stay');
console.log('Sheet swipe thresholds passed: expand, collapse, dismiss, flick and short gesture cancellation.');

for(const [key,period,delta,expected] of [
 ['2026-01-31','month',1,'2026-02-28'],['2024-03-31','month',-1,'2024-02-29'],
 ['2024-02-29','year',1,'2025-02-28'],['2026-12-31','month',1,'2027-01-31'],
 ['2026-01-02','week',-1,'2025-12-26']
])assert.equal(d.iso(refined.shiftProgressDate(d.dateFrom(key),period,delta)),expected);
console.log('Rhythm period navigation passed: short months, leap years, year rollover and weeks.');

const skipKey='2026-11-22',skipState=d.initialState('2026-11-01');
skipState.records={'2026-11-21':{'1':true}};
const skipBefore=JSON.stringify(skipState),skipped=d.skipActivityToday(skipState,1,skipKey);
assert.equal(JSON.stringify(skipState),skipBefore,'Skip must be immutable');
assert.equal(d.scheduled(skipped.habits[0],d.dateFrom(skipKey)),false);
assert.equal(d.scheduled(skipped.habits[0],d.dateFrom('2026-11-21')),true,'Skip preserves past schedule');
assert.equal(d.scheduled(skipped.habits[0],d.dateFrom('2026-11-23')),true,'Skip preserves tomorrow');
assert.deepEqual(skipped.records,skipState.records,'Skip preserves completion history');
assert.equal(d.stats(skipped,d.dateFrom(skipKey)).total,7,'Skip removes only one check-in from target');
assert.equal(d.skipActivityToday(skipped,1,skipKey),skipped,'Repeat skip is a no-op');
assert.equal(d.skipActivityToday(skipState,999,skipKey),skipState);
assert.equal(d.skipActivityToday(skipState,1,'invalid'),skipState);
const completeForSkip={...skipState,records:{[skipKey]:{'1':true}}};assert.equal(d.skipActivityToday(completeForSkip,1,skipKey),completeForSkip,'Completed items cannot be skipped');
const finishKey=d.iso(d.todayDate()),finished=d.markAllComplete(d.initialState(finishKey),finishKey,true,finishKey);
globalThis.localStorage={getItem:key=>key==='evola_v1'?JSON.stringify(finished):'yes'};
const finishMarkup=renderToStaticMarkup(React.createElement(AppProvider,null,React.createElement(Home,{onEdit(){},onAdd(){}})));
assert.ok(finishMarkup.includes('You’re done for today'));
assert.ok(!rhythmMarkup.includes('Through today'),'Progress summary omits scope text');
console.log('Home refinements passed: skip today, unchanged history and tomorrow, excluded denominator, no-op guards and completed-day message.');

for(const cardShape of ['standard','soft'])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardShape}}).settings.cardShape,cardShape);
assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardShape:'invalid'}}).settings.cardShape,'standard');

assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardShape:'full'}}).settings.cardShape,'standard','Retired Full curve migrates to Standard curve');

assert.ok(completedMarkup.includes('role="tablist" aria-label="Activity status"'),'Home uses accessible status tabs');
assert.match(completedMarkup,/id="completedActivities"[^>]*hidden/, 'Completed panel starts hidden');
assert.ok(completedMarkup.includes('aria-controls="pendingActivities"'));
assert.ok(completedMarkup.includes('aria-controls="completedActivities"'));

for(const cardStyle of ['satin','contrast'])assert.equal(d.normalizeState({...d.initialState(),settings:{...d.defaultSettings,cardStyle}}).settings.cardStyle,'frost','Retired card surfaces migrate to Glass');
assert.ok(rhythmMarkup.includes('class="progress-status-guide"'),'Progress has a tap-to-open status guide');
assert.ok(!rhythmMarkup.includes('class="progress-status-guide" open'),'Status guide starts closed');
