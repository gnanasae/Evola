import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/tabs-react.mjs',`let s=[],i=0;export function begin(){i=0}export function reset(){s=[];i=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useEffect(){}`);
await writeFile('.test-build/tabs-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/tabs-domain.mjs',`export const dateFrom=x=>new Date(x),addDays=(d,n)=>new Date(d.getTime()+n*86400000),iso=d=>d.toISOString().slice(0,10),isPresetHabit=()=>false,longDate=()=>'';export const scheduled=(h,d)=>!h.paused&&!h.archived&&!(h.skips||[]).includes('2026-12-04');export const completed=(d,h)=>!!d.records[h.id];export const countedActivity=(d,h)=>(!h.paused&&!h.archived&&!(h.skips||[]).includes('2026-12-04'))||!!d.records[h.id];export const stats=d=>({done:Object.values(d.records).filter(Boolean).length,total:d.habits.length,rate:0});export const markComplete=(d,id,k,v)=>({...d,records:{...d.records,[id]:v}});export const markAllComplete=(d,k,v)=>({...d,records:Object.fromEntries(d.habits.map(h=>[h.id,v]))});export const removeHabit=(d,id)=>({...d,habits:d.habits.filter(h=>h.id!==id)});export const skipActivityToday=(d,id,key)=>({...d,habits:d.habits.map(h=>h.id===id?{...h,skips:[...(h.skips||[]),key]}:h)});export const reorder=d=>d,saveHabit=(d,h)=>({...d,habits:d.habits.map(item=>item.id===h.id?h:item)})`);
await writeFile('.test-build/tabs-store.mjs',`export const state={data:{settings:{appIcon:'sprout'},habits:[{id:1,name:'Water'},{id:2,name:'Walk'}],records:{2:true}},today:new Date(),dayKey:'2026-12-04',announce(){},update(fn){state.data=fn(state.data)}};export function useApp(){return state}`);
await writeFile('.test-build/tabs-ui.mjs',`export const ConfirmDialog='ConfirmDialog',FixedPageHeader='FixedPageHeader',Icon='Icon',PageHeader='PageHeader',Switch='Switch'`);
await writeFile('.test-build/tabs-actions.mjs',`export const HomeBulkActions='HomeBulkActions'`);
await writeFile('.test-build/tabs-swipe.mjs',`export const SwipeActivity='SwipeActivity',DeleteActivityDialog='DeleteActivityDialog'`);
await writeFile('.test-build/tabs-hooks.mjs',`export function useFocus(){}export function useReorder(){}export function useSwipe(){}`);
await writeFile('.test-build/tabs-sheet.mjs',`export const SettingsSheet='SettingsSheet'`);
await writeFile('.test-build/tabs-guard.mjs',`export function useLeaveGuard(){return {}}`);
const m={react:'tabs-react.mjs','react/jsx-runtime':'tabs-jsx.mjs','./domain':'tabs-domain.mjs','./store':'tabs-store.mjs','./ui':'tabs-ui.mjs','./HomeBulkActions':'tabs-actions.mjs','./SwipeActivity':'tabs-swipe.mjs','./hooks':'tabs-hooks.mjs','./SettingsSheet':'tabs-sheet.mjs','./leave-guard':'tabs-guard.mjs'};
await build({entryPoints:['src/Activities.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/tabs-test.js',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/domain|\.\/store|\.\/ui|\.\/HomeBulkActions|\.\/SwipeActivity|\.\/hooks|\.\/SettingsSheet|\.\/leave-guard)$/},a=>({path:pathToFileURL(resolve('.test-build',m[a.path])).href,external:true}))}}]});
globalThis.sessionStorage={getItem:()=>null,setItem(){}};const {Home,PausedActivities,ActivityLibrary,Editor,Manage}=await import('../.test-build/tabs-test.js');const {begin,reset}=await import('../.test-build/tabs-react.mjs');function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}function render(){begin();return nodes(Home({onAdd(){},onEdit(){}}))}let n=render();const byId=id=>n.find(x=>x.props?.id===id);assert.equal(byId('home-tab-pending').props['aria-selected'],true);assert.equal(byId('completedActivities').props.hidden,true);assert.equal(byId('pendingActivities').props.hidden,false);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.completed,undefined);byId('home-tab-completed').props.onClick();n=render();assert.equal(byId('home-tab-completed').props['aria-selected'],true);assert.equal(byId('pendingActivities').props.hidden,true);assert.equal(byId('completedActivities').props.hidden,false);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.completed,true);n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===2).props.onToggle();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0);byId('home-tab-pending').props.onClick();n=render();assert.equal(n.filter(x=>x.type==='SwipeActivity'&&!x.props.complete).length,2);n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1).props.onToggle();n=render();assert.equal(n.filter(x=>x.type==='SwipeActivity'&&!x.props.complete).length,1);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,1);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();let confirm=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Complete all for today?');assert.ok(confirm);confirm.props.onCancel();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,1);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Complete all for today?').props.onConfirm();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,0);byId('home-tab-completed').props.onClick();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,2);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();confirm=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Undo all for today?');assert.ok(confirm);confirm.props.onCancel();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,2);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Undo all for today?').props.onConfirm();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0);byId('home-tab-pending').props.onClick();n=render();n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=render();assert.ok(n.some(x=>x.type==='button'&&x.props.children==='Cancel'));let checkbox=n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Select Water');assert.equal(checkbox.props['aria-checked'],false);let selectCard=n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1);assert.equal(selectCard.props.selecting,true);selectCard.props.onToggle();n=render();checkbox=n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Select Water');assert.equal(checkbox.props['aria-checked'],true);assert.equal(n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1).props.complete,false);checkbox.props.onClick();n=render();assert.equal(n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Select Water').props['aria-checked'],false);console.log('Home tab switching, completion, undo, counts and selection checks passed');

n.find(x=>x.type==='button'&&x.props.children==='Cancel').props.onClick();
const {state}=await import('../.test-build/tabs-store.mjs');
state.data.habits.push({id:3,name:'Yoga',icon:'✨',paused:true});
n=render();
const link=n.find(x=>x.props?.className==='home-paused-link');assert.ok(link,'Paused activities have a visible entry on Home');
assert.equal(n.filter(x=>x.type==='SwipeActivity'&&x.props.habit.id===3).length,0);
let edited=null;begin();let page=nodes(PausedActivities({onBack(){},onEdit(h){edited=h.id}}));
page.find(x=>x.props?.className==='paused-edit').props.onClick();assert.equal(edited,3);
page.find(x=>x.props?.['aria-label']==='Resume Yoga').props.onClick();
assert.equal(state.data.habits.find(h=>h.id===3).paused,false);
n=render();assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===3));
assert.ok(!n.some(x=>x.props?.className==='home-paused-link'));
begin();page=nodes(PausedActivities({onBack(){},onEdit(){}}));assert.ok(page.some(x=>x.props?.className==='paused-empty'));
console.log('Paused activity discovery, edit and resume passed');

reset();const libraryProps={session:{category:'Wellbeing',selected:new Set()},onSession(){},onBack(){},onOwn(){},onPick(){}};
function library(){begin();return nodes(ActivityLibrary(libraryProps));}
let items=library();const search=items.find(x=>x.type==='input'&&x.props.type==='search');assert.ok(search);
search.props.onChange({target:{value:'study'}});items=library();
assert.ok(items.some(x=>x.props?.className==='library-name'&&nodes(x).some(y=>y.props?.children?.includes?.('Study'))),'Search finds activities across categories');
items.find(x=>x.type==='input'&&x.props.type==='search').props.onChange({target:{value:'not-a-real-activity'}});items=library();
assert.ok(items.some(x=>x.props?.className==='library-no-results'));
console.log('Activity library searches across categories and shows an empty result');

reset();let opened=null;const editorProps={habit:null,onBack(){},onDone(){},backLabel:'Back',onExisting(h){opened=h.id}};
function editor(){begin();return nodes(Editor(editorProps));}
let fields=editor();fields.find(x=>x.type==='input'&&x.props.id==='editName').props.onChange({target:{value:' Water '}});fields=editor();
const duplicate=fields.find(x=>x.props?.className==='editor-duplicate');assert.ok(duplicate,'Duplicate name has a clear way to open the existing activity');
const openExisting=nodes(duplicate).find(x=>x.type==='button');openExisting.props.onClick();assert.equal(opened,1);
console.log('Duplicate activity guidance opens the existing item');

reset();fields=editor();
fields.find(x=>x.type==='button'&&x.props.className==='editor-schedule-row editor-option-row').props.onClick();fields=editor();
let sheet=fields.find(x=>x.type==='SettingsSheet');let choices=nodes(sheet.props.children(()=>sheet.props.onClose()));
choices.find(x=>x.type==='button'&&nodes(x).some(y=>y.props?.children==='Specific days')).props.onClick();fields=editor();
const daysButton=fields.find(x=>x.type==='button'&&x.props.children?.[0]?.props?.children==='Days');assert.ok(daysButton);daysButton.props.onClick();
fields=editor();sheet=fields.find(x=>x.type==='SettingsSheet');
assert.equal(sheet.props.label,'Days');choices=nodes(sheet.props.children(()=>sheet.props.onClose()));assert.ok(choices.some(x=>x.type==='button'&&x.props.children==='Weekdays'));assert.ok(choices.some(x=>x.type==='button'&&x.props.children==='Weekends'));
choices.find(x=>x.type==='button'&&x.props.children==='Weekdays').props.onClick();fields=editor();sheet=fields.find(x=>x.type==='SettingsSheet');choices=nodes(sheet.props.children(()=>sheet.props.onClose()));choices.find(x=>x.type==='button'&&x.props.children==='Done').props.onClick();fields=editor();assert.ok(JSON.stringify(fields).includes('5 selected'),'Weekday preset updates the draft after Done');
console.log('Weekday and weekend schedule presets are available');

reset();state.data.habits=[{id:8,name:'Stretch',icon:'sparkles',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={};
let openedArchived=0;function homeArchive(){begin();return nodes(Home({onAdd(){},onEdit(){},onPaused(){},onArchived(){openedArchived++}}));}
n=homeArchive();n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===8).props.onArchive(state.data.habits[0]);n=homeArchive();
assert.equal(state.data.habits[0].archived,true);const archiveLink=n.find(x=>x.props?.className==='home-paused-link home-archived-link');assert.ok(archiveLink);archiveLink.props.onClick();assert.equal(openedArchived,1);
begin();page=nodes(PausedActivities({archived:true,onBack(){},onEdit(){}}));page.find(x=>x.type==='button'&&x.props['aria-label']==='Restore Stretch').props.onClick();
assert.equal(state.data.habits[0].archived,false);n=homeArchive();assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===8));
console.log('Home archive entry and restore interaction passed');

state.data.records={8:true};n=homeArchive();n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===8).props.onArchive(state.data.habits[0]);n=homeArchive();
n.find(x=>x.props?.id==='home-tab-completed').props.onClick();n=homeArchive();
assert.ok(n.some(x=>x.props?.className==='home-archived-completion'),'Archived completion remains visible in Completed today');
assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0,'Undo all excludes archived activities');
n.find(x=>x.type==='button'&&x.props['aria-label']==='Restore Stretch').props.onClick();
n=homeArchive();assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===8&&x.props.complete),'Restoring returns the completed activity to normal controls');
console.log('Archived completion stays visible and can be restored');

reset();let picked=null;const messages=[];state.announce=message=>messages.push(message);
state.data.habits=[{id:9,name:'Meditation',icon:'🪷',days:[1,1,1,1,1,1,1],paused:true,archived:true}];state.data.records={9:true};
const archivedLibraryProps={...libraryProps,onPick:item=>{picked=item.name;}};
function archivedLibrary(){begin();return nodes(ActivityLibrary(archivedLibraryProps));}
items=archivedLibrary();let restore=items.find(x=>x.type==='button'&&x.props['aria-label']==='Restore Meditation');
assert.ok(restore&&!restore.props.disabled,'Archived presets can be restored directly');restore.props.onClick();
assert.equal(state.data.habits[0].archived,false);assert.equal(state.data.habits[0].paused,true,'Restoring preserves paused state');
assert.equal(state.data.records[9],true,'Restoring keeps completion history');assert.equal(picked,null,'Restore does not open a duplicate activity');
assert.match(messages.at(-1),/remains paused/);items=archivedLibrary();
assert.ok(items.some(x=>x.type==='button'&&x.props['aria-label']==='Meditation already added, paused'&&x.props.disabled));
assert.ok(items.some(x=>x.props?.className==='library-status'&&x.props.children==='Paused'));
state.data.habits=[{id:10,name:'Meditation',paused:false,archived:false},{id:11,name:'Meditation',paused:false,archived:true}];items=archivedLibrary();
assert.ok(items.some(x=>x.type==='button'&&x.props['aria-label']==='Meditation already added'&&x.props.disabled),'An active matching activity takes precedence');

reset();state.data.habits=[{id:12,name:'Yoga',icon:'🧘',days:[1,1,1,1,1,1,1],paused:false,archived:true}];state.data.records={12:true};fields=editor();
fields.find(x=>x.type==='input'&&x.props.id==='editName').props.onChange({target:{value:' Yoga '}});fields=editor();
let archivedDuplicate=fields.find(x=>x.props?.className==='editor-duplicate');assert.ok(JSON.stringify(archivedDuplicate).includes('archived'));
nodes(archivedDuplicate).find(x=>x.type==='button').props.onClick();fields=editor();
assert.equal(state.data.habits[0].archived,false);assert.equal(state.data.records[12],true);
assert.equal(fields.find(x=>x.type==='input'&&x.props.id==='editName').props.value,' Yoga ','Restoring does not discard the current draft');
assert.ok(JSON.stringify(fields.find(x=>x.props?.className==='editor-duplicate')).includes('Open existing'));
console.log('Archived presets and custom activities can be restored without duplication or lost drafts');

reset();state.data.habits=[{id:15,name:'Read',icon:'📖',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={15:true};
n=homeArchive();n.find(x=>x.props?.id==='home-tab-completed').props.onClick();n=homeArchive();
assert.ok(n.some(x=>x.props?.className==='home-archived-completion'),'A completion remains visible when its activity is paused');
const resumePaused=n.find(x=>x.type==='button'&&x.props['aria-label']==='Resume Read');assert.ok(resumePaused);resumePaused.props.onClick();
n=homeArchive();assert.equal(state.data.habits[0].paused,false);assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===15&&x.props.complete));
console.log('Paused completions remain visible and can be resumed');

reset();state.data.habits=[{id:16,name:'Walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:false,skips:[]}];state.data.records={};
n=homeArchive();let walk=n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===16);assert.ok(walk.props.onSkip);
walk.props.onSkip(state.data.habits[0]);n=homeArchive();assert.deepEqual(state.data.habits[0].skips,['2026-12-04']);
assert.ok(!n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===16),'Skipped activities leave the active list');
const undoSkip=n.find(x=>x.type==='button'&&x.props['aria-label']==='Undo skipping Walk');assert.ok(undoSkip,'The skipped item offers a visible undo');undoSkip.props.onClick();
n=homeArchive();assert.deepEqual(state.data.habits[0].skips,[]);assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===16));
assert.deepEqual(state.data.records,{},'Skipping and undoing do not mark the activity complete');
console.log('Skip today and undo preserve the activity and its completion state');

reset();state.data.habits=[{id:20,name:'Weekly walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:true,created:'2026-12-01',repeatRule:{mode:'weekly'}},{id:21,name:'One-off',icon:'✨',days:[1,1,1,1,1,1,1],paused:false,archived:true,created:'2026-12-01',specificDate:'2026-12-10'}];
begin();const manageRows=nodes(Manage({onBack(){},onAdd(){},onEdit(){}}));const labels=manageRows.filter(x=>x.props?.className==='manage-frequency').map(x=>x.props.children);
assert.match(labels[0],/Paused · Every week from/);assert.match(labels[1],/Archived · Once on/);
state.data.habits[1].paused=true;begin();page=nodes(PausedActivities({archived:true,onBack(){},onEdit(){}}));
assert.ok(page.some(x=>x.props?.className==='paused-status'&&x.props.children==='Paused after restore'),'Archived rows explain the paused state');
page.find(x=>x.type==='button'&&x.props['aria-label']==='Restore One-off').props.onClick();assert.match(messages.at(-1),/remains paused/);
console.log('Management labels reflect the actual schedule and archived paused state');
