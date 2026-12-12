import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/tabs-react.mjs',`let s=[],i=0;export const effects=[];export function begin(){i=0;effects.length=0}export function reset(){s=[];i=0;effects.length=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useEffect(fn,deps){effects.push({fn,deps})}export const useLayoutEffect=useEffect`);
await writeFile('.test-build/tabs-dom.mjs',`export let lastTarget=null;export function createPortal(child,target){lastTarget=target;return child}`);
await writeFile('.test-build/tabs-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/tabs-domain.mjs',`export const dateFrom=x=>new Date(x),addDays=(d,n)=>new Date(d.getTime()+n*86400000),iso=d=>d.toISOString().slice(0,10),isPresetHabit=()=>false,longDate=()=>'';export const scheduled=(h,d)=>!h.paused&&!h.archived&&!(h.skips||[]).includes('2026-12-04');export const completed=(d,h)=>!!d.records[h.id];export const countedActivity=(d,h)=>(!h.paused&&!h.archived&&!(h.skips||[]).includes('2026-12-04'))||!!d.records[h.id];export const stats=d=>({done:Object.values(d.records).filter(Boolean).length,total:d.habits.length,rate:0});export const markComplete=(d,id,k,v)=>({...d,records:{...d.records,[id]:v}});export const markAllComplete=(d,k,v)=>({...d,records:Object.fromEntries(d.habits.map(h=>[h.id,v]))});export const removeHabit=(d,id)=>({...d,habits:d.habits.filter(h=>h.id!==id)});export const skipActivityToday=(d,id,key)=>({...d,habits:d.habits.map(h=>h.id===id?{...h,skips:[...(h.skips||[]),key]}:h)});export const reorder=d=>d,saveHabit=(d,h)=>({...d,habits:d.habits.map(item=>item.id===h.id?h:item)})`);
await writeFile('.test-build/tabs-store.mjs',`export const state={data:{settings:{appIcon:'sprout',colorMode:'light',theme:'mint'},habits:[{id:1,name:'Water'},{id:2,name:'Walk'}],records:{2:true}},today:new Date(),dayKey:'2026-12-04',announce(){},update(fn){state.data=fn(state.data)}};export function useApp(){return state}`);
await writeFile('.test-build/tabs-ui.mjs',`export const ConfirmDialog='ConfirmDialog',FixedPageHeader='FixedPageHeader',Icon='Icon',PageHeader='PageHeader',Switch='Switch'`);
await writeFile('.test-build/tabs-actions.mjs',`export const HomeBulkActions='HomeBulkActions'`);
await writeFile('.test-build/tabs-swipe.mjs',`export const SwipeActivity='SwipeActivity',DeleteActivityDialog='DeleteActivityDialog'`);
await writeFile('.test-build/tabs-hooks.mjs',`export function useFocus(){}export function useReorder(){}export function useSwipe(){}`);
await writeFile('.test-build/tabs-sheet.mjs',`export const SettingsSheet='SettingsSheet'`);
await writeFile('.test-build/tabs-guard.mjs',`export function useLeaveGuard(){return {}}`);
const m={'react-dom':'tabs-dom.mjs',react:'tabs-react.mjs','react/jsx-runtime':'tabs-jsx.mjs','./domain':'tabs-domain.mjs','./store':'tabs-store.mjs','./ui':'tabs-ui.mjs','./HomeBulkActions':'tabs-actions.mjs','./SwipeActivity':'tabs-swipe.mjs','./hooks':'tabs-hooks.mjs','./SettingsSheet':'tabs-sheet.mjs','./leave-guard':'tabs-guard.mjs'};
await build({entryPoints:['src/Activities.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/tabs-test.js',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react-dom|react\/jsx-runtime|\.\/domain|\.\/store|\.\/ui|\.\/HomeBulkActions|\.\/SwipeActivity|\.\/hooks|\.\/SettingsSheet|\.\/leave-guard)$/},a=>({path:pathToFileURL(resolve('.test-build',m[a.path])).href,external:true}))}}]});
globalThis.sessionStorage={getItem:()=>null,setItem(){}};const {Home,PausedActivities,ActivityLibrary,Editor,Manage}=await import('../.test-build/tabs-test.js');const {begin,reset,effects}=await import('../.test-build/tabs-react.mjs');function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}function render(){begin();return nodes(Home({onAdd(){},onEdit(){}}))}let n=render();const byId=id=>n.find(x=>x.props?.id===id);assert.equal(byId('home-tab-pending').props['aria-selected'],true);assert.equal(byId('completedActivities').props.hidden,true);assert.equal(byId('pendingActivities').props.hidden,false);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.completed,undefined);byId('home-tab-completed').props.onClick();n=render();assert.equal(byId('home-tab-completed').props['aria-selected'],true);assert.equal(byId('pendingActivities').props.hidden,true);assert.equal(byId('completedActivities').props.hidden,false);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.completed,true);n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===2).props.onToggle();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0);byId('home-tab-pending').props.onClick();n=render();assert.equal(n.filter(x=>x.type==='SwipeActivity'&&!x.props.complete).length,2);n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1).props.onToggle();n=render();assert.equal(n.filter(x=>x.type==='SwipeActivity'&&!x.props.complete).length,1);assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,1);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();let confirm=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Complete all for today?');assert.ok(confirm);confirm.props.onCancel();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,1);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Complete all for today?').props.onConfirm();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.actionCount,0);byId('home-tab-completed').props.onClick();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,2);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();confirm=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Undo all for today?');assert.ok(confirm);confirm.props.onCancel();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,2);n.find(x=>x.type==='HomeBulkActions').props.onAction();n=render();n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Undo all for today?').props.onConfirm();n=render();assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0);byId('home-tab-pending').props.onClick();n=render();n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=render();assert.ok(n.some(x=>x.type==='button'&&x.props.children==='Cancel'));let checkbox=n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Select Water');assert.equal(checkbox.props['aria-checked'],false);let selectCard=n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1);assert.equal(selectCard.props.selecting,true);selectCard.props.onToggle();n=render();checkbox=n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Deselect Water');assert.equal(checkbox.props['aria-checked'],true);assert.equal(n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===1).props.complete,false);checkbox.props.onClick();n=render();assert.equal(n.find(x=>x.type==='button'&&x.props.role==='checkbox'&&x.props['aria-label']==='Select Water').props['aria-checked'],false);console.log('Home tab switching, completion, undo, counts and selection checks passed');

const {state}=await import('../.test-build/tabs-store.mjs');
const headerActions=[];begin();const headerNodes=nodes(Home({onAdd:()=>headerActions.push('add'),onSearch:()=>headerActions.push('search'),onNotifications:()=>headerActions.push('notifications'),onEdit(){},onPaused(){}}));const header=headerNodes.find(x=>x.props?.className==='home-today-header');assert.ok(header);let modeButton=nodes(header).find(x=>x.type==='button'&&x.props['aria-label']==='Switch to dark mode');assert.ok(modeButton);assert.equal(nodes(modeButton).find(x=>x.type==='Icon').props.name,'moon');modeButton.props.onClick();assert.equal(state.data.settings.colorMode,'dark');assert.equal(state.data.settings.theme,'mint');begin();const darkHeader=nodes(Home({onAdd(){},onSearch(){},onNotifications(){},onEdit(){},onPaused(){}})).find(x=>x.props?.className==='home-today-header');modeButton=nodes(darkHeader).find(x=>x.type==='button'&&x.props['aria-label']==='Switch to light mode');assert.ok(modeButton);assert.equal(nodes(modeButton).find(x=>x.type==='Icon').props.name,'sun');modeButton.props.onClick();assert.equal(state.data.settings.colorMode,'light');assert.equal(state.data.settings.theme,'mint');for(const name of ['Search activities','Notifications'])nodes(header).find(x=>x.type==='button'&&x.props['aria-label']===name).props.onClick();assert.deepEqual(headerActions,['search','notifications']);assert.ok(nodes(header).some(x=>x.type==='h1'&&x.props.children==='EVOLA'));const overview=headerNodes.find(x=>x.props?.className==='home-overview');assert.ok(nodes(overview).some(x=>x.type==='time'&&x.props.dateTime==='2026-12-04'),'The date is inside the progress card');console.log('Home header actions and progress-card date passed');

n.find(x=>x.type==='button'&&x.props.children==='Cancel').props.onClick();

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

reset();globalThis.document={body:{id:'test-body'}};let customOpened=0,customName,picks=[];const libraryProps={session:{category:'Wellbeing',selected:new Set()},onSession(next){libraryProps.session=next;},onBack(){},onOwn(name){customOpened++;customName=name},onPick(item){picks.push(item.name)}};
function library(){begin();return nodes(ActivityLibrary(libraryProps));}
let items=library();const row=items.find(x=>x.type==='button'&&x.props['aria-label']==='Add Meditation');assert.ok(row);assert.equal(nodes(row).filter(x=>x.type==='button').length,1);row.props.onClick();assert.deepEqual(picks,['Meditation']);const search=items.find(x=>x.type==='input'&&x.props.type==='search');assert.ok(search);
search.props.onChange({target:{value:'study'}});items=library();
assert.ok(items.some(x=>x.props?.className==='library-name'&&nodes(x).some(y=>y.props?.children?.includes?.('Study'))),'Search finds activities across categories');reset();items=library();assert.equal(items.find(x=>x.type==='input'&&x.props.type==='search').props.value,'study','Search survives reopening the library');items.find(x=>x.type==='button'&&x.props.children==='Movement').props.onClick();items=library();assert.equal(libraryProps.session.query,'');assert.equal(libraryProps.session.category,'Movement');assert.ok(items.some(x=>x.props?.['aria-label']==='Add Cycling'),'Changing category clears the search');
items.find(x=>x.type==='input'&&x.props.type==='search').props.onChange({target:{value:'not-a-real-activity'}});items=library();
assert.ok(items.some(x=>x.props?.className==='library-no-results'));
const custom=items.find(x=>x.type==='button'&&x.props.className==='library-own');assert.ok(custom);assert.ok(custom.props.children.includes(' Add custom activity'));custom.props.onClick();assert.equal(customOpened,1,'Custom activity remains available when search has no matches');assert.equal(customName,'not-a-real-activity','Unmatched search prefills the custom name');assert.ok(items.some(x=>x.props?.role==='status'&&String(x.props.children).includes('No activities found')));items.find(x=>x.type==='button'&&x.props['aria-label']==='Clear search').props.onClick();items=library();assert.equal(libraryProps.session.query,'');assert.ok(items.some(x=>x.props?.['aria-label']==='Add Cycling'));items.find(x=>x.type==='input'&&x.props.type==='search').props.onChange({target:{value:'  STUDY  '}});items=library();assert.ok(items.some(x=>x.props?.['aria-label']==='Add Study'),'Search ignores case and surrounding space');let prevented=false;items.find(x=>x.type==='input'&&x.props.type==='search').props.onKeyDown({key:'Escape',preventDefault(){prevented=true},stopPropagation(){}});assert.equal(prevented,true);assert.equal(libraryProps.session.query,'');const {lastTarget}=await import('../.test-build/tabs-dom.mjs');assert.equal(lastTarget,document.body,'The floating button is mounted outside the scroll container');delete globalThis.document;libraryProps.session={category:'Wellbeing',selected:new Set()};
console.log('Activity library searches across categories and shows an empty result');

reset();begin();items=nodes(ActivityLibrary({...libraryProps,autoFocusSearch:true}));let focusOptions=null;items.find(x=>x.type==='input'&&x.props.type==='search').props.ref.current={focus(options){focusOptions=options}};effects.find(effect=>effect.deps?.[0]===true).fn();assert.deepEqual(focusOptions,{preventScroll:true},'Search shortcut focuses the search field without jumping');
reset();begin();items=nodes(ActivityLibrary(libraryProps));let normalFocused=false;items.find(x=>x.type==='input'&&x.props.type==='search').props.ref.current={focus(){normalFocused=true}};effects.find(effect=>effect.deps?.[0]===false).fn();assert.equal(normalFocused,false,'Regular library visits do not open the keyboard');
console.log('Activity library search shortcut focus passed');

reset();let opened=null;const editorProps={habit:null,onBack(){},onDone(){},backLabel:'Back',onExisting(h){opened=h.id}};
function editor(){begin();return nodes(Editor(editorProps));}
reset();begin();let prefilled=nodes(Editor({...editorProps,initialName:'Practice guitar'}));assert.equal(prefilled.find(x=>x.type==='input'&&x.props.id==='editName').props.value,'Practice guitar');assert.equal(prefilled.find(x=>x.type==='input'&&x.props.id==='editName').props.readOnly,false);reset();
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
let openedPaused=0;function homeView(){begin();return nodes(Home({onAdd(){},onEdit(){},onPaused(){openedPaused++}}));}
n=homeView();const pauseAction=n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===8).props.onPause;assert.ok(pauseAction);pauseAction(state.data.habits[0]);n=homeView();
assert.equal(state.data.habits[0].paused,true);const pausedLink=n.find(x=>x.props?.className==='home-paused-link');assert.ok(pausedLink);pausedLink.props.onClick();assert.equal(openedPaused,1);
begin();page=nodes(PausedActivities({onBack(){},onEdit(){}}));assert.ok(!page.some(x=>x.type==='button'&&nodes(x).some(y=>y.props?.children==='Archive')));page.find(x=>x.type==='button'&&x.props['aria-label']==='Resume Stretch').props.onClick();
assert.equal(state.data.habits[0].paused,false);n=homeView();assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===8));
console.log('Home pause action, paused list and resume passed');

state.data.records={8:true};n=homeView();n.find(x=>x.props?.id==='home-tab-completed').props.onClick();n=homeView();n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===8).props.onPause(state.data.habits[0]);n=homeView();
assert.ok(n.some(x=>x.props?.className==='home-inactive-completion'),'Paused completion remains visible in Completed today');assert.ok(n.some(x=>x.props?.className==='home-inactive-label'),'Paused completed name supports the selected completion style');state.data.settings.completionStyle='strike';state.data.settings.strikeStyle='botanical';n=homeView();assert.ok(nodes(n.find(x=>x.props?.className==='home-inactive-label')).some(x=>typeof x.type==='function'&&x.type.name==='BotanicalStrike'),'Paused completion uses the selected botanical artwork');state.data.settings.strikeStyle='simple';n=homeView();assert.ok(!nodes(n.find(x=>x.props?.className==='home-inactive-label')).some(x=>typeof x.type==='function'&&x.type.name==='BotanicalStrike'),'Simple strike does not render botanical artwork');state.data.settings.completionStyle='fill';n=homeView();assert.ok(n.some(x=>x.props?.className==='home-inactive-check'),'Fill style displays a tick for paused completion');state.data.settings.completionStyle='strike';n=homeView();assert.ok(!n.some(x=>x.props?.className==='home-inactive-check'),'Strike style does not display the fill tick');assert.equal(n.find(x=>x.type==='HomeBulkActions').props.count,0,'Undo all excludes paused activities');n.find(x=>x.type==='button'&&x.props['aria-label']==='Resume Stretch').props.onClick();n=homeView();assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===8&&x.props.complete));
console.log('Pausing a completed activity preserves progress and allows resume');

reset();let picked=null;const messages=[];state.announce=message=>messages.push(message);
state.data.habits=[{id:9,name:'Meditation',icon:'🪷',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={9:true};
const pausedLibraryProps={...libraryProps,onPick:item=>{picked=item.name;}};function pausedLibrary(){begin();return nodes(ActivityLibrary(pausedLibraryProps));}
items=pausedLibrary();assert.ok(items.some(x=>x.type==='button'&&x.props['aria-label']==='Meditation already added, paused'&&x.props.disabled));assert.ok(items.some(x=>x.props?.className==='library-status'&&x.props.children==='Paused'));assert.equal(picked,null);assert.equal(state.data.records[9],true);
state.data.habits=[{id:10,name:'Meditation',paused:true},{id:11,name:'Meditation',paused:false}];items=pausedLibrary();assert.ok(items.some(x=>x.type==='button'&&x.props['aria-label']==='Meditation already added'&&x.props.disabled),'An active duplicate takes priority over a paused one');
reset();state.data.habits=[{id:12,name:'Yoga',icon:'🧘',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={12:true};fields=editor();fields.find(x=>x.type==='input'&&x.props.id==='editName').props.onChange({target:{value:' Yoga '}});fields=editor();
const pausedDuplicate=fields.find(x=>x.props?.className==='editor-duplicate');assert.ok(JSON.stringify(pausedDuplicate).includes('Open existing'));nodes(pausedDuplicate).find(x=>x.type==='button').props.onClick();assert.equal(opened,12);assert.equal(state.data.records[12],true);assert.equal(fields.find(x=>x.type==='input'&&x.props.id==='editName').props.value,' Yoga ');
console.log('Paused activities remain discoverable without creating duplicates');

reset();state.data.habits=[{id:15,name:'Read',icon:'📖',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={15:true};
n=homeView();n.find(x=>x.props?.id==='home-tab-completed').props.onClick();n=homeView();
assert.ok(n.some(x=>x.props?.className==='home-inactive-completion'),'A completion remains visible when its activity is paused');
const resumePaused=n.find(x=>x.type==='button'&&x.props['aria-label']==='Resume Read');assert.ok(resumePaused);resumePaused.props.onClick();
n=homeView();assert.equal(state.data.habits[0].paused,false);assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===15&&x.props.complete));
console.log('Paused completions remain visible and can be resumed');

reset();state.data.habits=[{id:16,name:'Walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:false,skips:[]}];state.data.records={};
n=homeView();let walk=n.find(x=>x.type==='SwipeActivity'&&x.props.habit.id===16);assert.ok(walk.props.onSkip);
walk.props.onSkip(state.data.habits[0]);n=homeView();assert.deepEqual(state.data.habits[0].skips,['2026-12-04']);
assert.ok(!n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===16),'Skipped activities leave the active list');
const undoSkip=n.find(x=>x.type==='button'&&x.props['aria-label']==='Undo skipping Walk');assert.ok(undoSkip,'The skipped item offers a visible undo');undoSkip.props.onClick();
n=homeView();assert.deepEqual(state.data.habits[0].skips,[]);assert.ok(n.some(x=>x.type==='SwipeActivity'&&x.props.habit.id===16));
assert.deepEqual(state.data.records,{},'Skipping and undoing do not mark the activity complete');
console.log('Skip today and undo preserve the activity and its completion state');

reset();state.data.habits=[{id:20,name:'Weekly walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:true,created:'2026-12-01',repeatRule:{mode:'weekly'}},{id:21,name:'One-off',icon:'✨',days:[1,1,1,1,1,1,1],paused:false,created:'2026-12-01',specificDate:'2026-12-10'}];
begin();const manageRows=nodes(Manage({onBack(){},onAdd(){},onEdit(){}}));const labels=manageRows.filter(x=>x.props?.className==='manage-frequency').map(x=>x.props.children);
assert.match(labels[0],/Paused · Every week from/);assert.match(labels[1],/Once on/);
state.data.habits[1].paused=true;begin();page=nodes(PausedActivities({onBack(){},onEdit(){}}));page.find(x=>x.type==='button'&&x.props['aria-label']==='Resume One-off').props.onClick();assert.match(messages.at(-1),/resumed/);
console.log('Management labels and paused activity resumption reflect their schedule');

reset();state.data.habits=[{id:30,name:'Walk',days:[1,1,1,1,1,1,1],paused:false},{id:31,name:'Read',days:[1,1,1,1,1,1,1],paused:false},{id:32,name:'Paused',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={};
n=homeView();n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=homeView();
n.find(x=>x.type==='button'&&x.props.children==='Select all').props.onClick();n=homeView();
assert.ok(n.some(x=>x.props?.className==='home-selection-label'&&x.props.children[0]===2),'Select all selects visible pending activities');
assert.equal(n.filter(x=>x.props?.role==='checkbox'&&x.props['aria-checked']).length,2);
n.find(x=>x.type==='button'&&x.props.children==='Clear').props.onClick();n=homeView();assert.equal(n.filter(x=>x.props?.role==='checkbox'&&x.props['aria-checked']).length,0);
n.find(x=>x.type==='button'&&x.props.children==='Select all').props.onClick();n=homeView();state.data.habits[1].paused=true;n=homeView();
assert.ok(n.some(x=>x.props?.className==='home-selection-label'&&x.props.children[0]===1),'Hidden selections are not counted');
n.find(x=>x.props?.className==='home-selection-delete').props.onClick();n=homeView();
const selectedDialog=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete selected activities?');assert.ok(selectedDialog);selectedDialog.props.onConfirm();
assert.ok(!state.data.habits.some(h=>h.id===30));assert.ok(state.data.habits.some(h=>h.id===31),'A newly paused activity is not deleted as a stale selection');
console.log('Selection supports select all, clear and safe deletion of currently visible activities');

reset();let addCalls=0;state.data.habits=[];state.data.records={};
function emptyHome(){begin();return nodes(Home({onAdd(){addCalls++},onEdit(){},onPaused(){},onArchived(){}}))}
n=emptyHome();assert.ok(n.some(x=>x.type==='strong'&&x.props.children==='A fresh start'));
n.find(x=>x.type==='button'&&x.props.className==='home-empty-add').props.onClick();assert.equal(addCalls,1,'Empty Home provides an add action');
assert.equal(n.find(x=>x.props?.role==='progressbar').props['aria-valuetext'],'0 of 0 activities complete');
state.data.habits=[{id:41,name:'Walk',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={41:true};n=emptyHome();
assert.ok(n.some(x=>x.type==='strong'&&x.props.children==='You’re done for today'));
n.find(x=>x.type==='button'&&x.props.children==='View completed').props.onClick({detail:1});n=emptyHome();
assert.equal(n.find(x=>x.props?.id==='home-tab-completed').props['aria-selected'],true,'The empty state can open completed activities');
state.data.records={};n=emptyHome();assert.ok(n.some(x=>x.type==='strong'&&x.props.children==='Nothing completed yet'));
n.find(x=>x.type==='button'&&JSON.stringify(x.props.children).includes('View My Day')).props.onClick({detail:1});n=emptyHome();
assert.equal(n.find(x=>x.props?.id==='home-tab-pending').props['aria-selected'],true);
n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=emptyHome();let escapePrevented=false;
n.find(x=>x.type==='section'&&x.props.className.includes('home-stream')).props.onKeyDown({key:'Escape',preventDefault(){escapePrevented=true}});n=emptyHome();
assert.equal(escapePrevented,true);assert.ok(!n.some(x=>x.props?.className==='home-selection-label'),'Escape leaves selection mode');
console.log('Home empty actions, tab navigation, progress wording and selection Escape passed');

reset();state.data.habits=[{id:42,name:'Read',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={};n=emptyHome();n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=emptyHome();
n.find(x=>x.type==='button'&&x.props.children==='Select all').props.onClick();n=emptyHome();n.find(x=>x.props?.className==='home-selection-delete').props.onClick();n=emptyHome();
state.data.habits[0].paused=true;n=emptyHome();const staleDialog=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete selected activities?');
assert.ok(JSON.stringify(staleDialog.props.children).includes('no longer available'));staleDialog.props.onConfirm();n=emptyHome();
assert.equal(state.data.habits.length,1,'No longer selected activities are not deleted');assert.ok(!n.some(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete selected activities?'),'A stale confirmation closes safely');
console.log('Stale selection confirmations close without deleting hidden activities');

reset();state.dayKey='2026-12-04';state.data.habits=[{id:44,name:'Walk',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={};
n=emptyHome();n.find(x=>x.type==='HomeBulkActions').props.onSelect();n=emptyHome();n.find(x=>x.type==='button'&&x.props.children==='Select all').props.onClick();n=emptyHome();n.find(x=>x.props?.className==='home-selection-delete').props.onClick();n=emptyHome();
assert.ok(n.some(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete selected activities?'));
state.dayKey='2026-12-05';n=emptyHome();const rollover=effects.find(effect=>effect.deps?.length===1&&effect.deps[0]==='2026-12-05');assert.ok(rollover);rollover.fn();n=emptyHome();
assert.ok(!n.some(x=>x.props?.className==='home-selection-label'),'A new day clears selection');assert.ok(!n.some(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete selected activities?'),'A new day dismisses stale confirmations');
state.dayKey='2026-12-04';console.log('Day rollover clears Home selection and pending confirmations');

reset();state.data.habits=[{id:45,name:'Paused',days:[1,1,1,1,1,1,1],paused:true},{id:46,name:'Paused too',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={};
n=emptyHome();let bulk=n.find(x=>x.type==='HomeBulkActions');assert.equal(bulk.props.selectCount,0,'Select is unavailable when there are no pending activities');
bulk.props.onDeleteAll();n=emptyHome();const allDialog=n.find(x=>x.type==='ConfirmDialog'&&x.props.title==='Delete all activities?');
assert.match(JSON.stringify(allDialog.props.children),/including paused activities/);assert.match(JSON.stringify(allDialog.props.children),/Linked challenges/);
allDialog.props.onCancel();assert.equal(state.data.habits.length,2,'Cancelling delete all keeps every activity');
console.log('Delete-all messaging includes paused activities and linked challenges');

reset();state.data.habits=[{id:51,name:'Walk',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={};let frame,selectionFocused=0;
const oldFrame=globalThis.requestAnimationFrame;globalThis.requestAnimationFrame=fn=>{frame=fn;return 1};
try{n=emptyHome();n.find(x=>x.type==='HomeBulkActions').props.onSelect(true);n=emptyHome();const selectAll=n.find(x=>x.type==='button'&&x.props.className==='home-selection-all');selectAll.props.ref.current={focus(){selectionFocused++}};frame();assert.equal(selectionFocused,1,'Keyboard users land on selection controls after closing the menu');}finally{globalThis.requestAnimationFrame=oldFrame;}
console.log('Keyboard focus transfers from the action menu to selection controls');

reset();state.dayKey='2026-12-04';state.data.habits=[{id:70,name:'Walk',days:[1,1,1,1,1,1,1],paused:false},{id:71,name:'Read',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={71:true};
n=emptyHome();let capsule=n.find(x=>x.props?.className==='home-tab-track');assert.equal(capsule.props['data-active'],'pending');assert.equal(capsule.props.role,'presentation');
let pendingTab=n.find(x=>x.props?.id==='home-tab-pending'),completedTab=n.find(x=>x.props?.id==='home-tab-completed');assert.equal(pendingTab.props['aria-selected'],true);assert.equal(completedTab.props['aria-selected'],false);
completedTab.props.onClick();n=emptyHome();capsule=n.find(x=>x.props?.className==='home-tab-track');assert.equal(capsule.props['data-active'],'completed');assert.equal(n.find(x=>x.props?.id==='home-tab-completed').props['aria-selected'],true);
// A clipped selected tab is revealed inside the strip without moving the page.
let stripRight=220,resizeHandler;const strip={scrollLeft:0,getBoundingClientRect:()=>({left:0,right:stripRight})};
n.find(x=>x.props?.id==='home-tab-completed').props.ref.current={closest:()=>strip,getBoundingClientRect:()=>({left:155-strip.scrollLeft,right:280-strip.scrollLeft})};
const revealEffect=effects.find(effect=>effect.deps?.length===4&&effect.deps[0]==='completed'&&effect.deps[1]===false);assert.ok(revealEffect);
const oldWindow=globalThis.window;globalThis.window={addEventListener:(name,fn)=>{if(name==='resize')resizeHandler=fn},removeEventListener(){}};try{const cleanup=revealEffect.fn();assert.equal(strip.scrollLeft,64,'The tab strip reveals the selected segment');stripRight=200;resizeHandler();assert.equal(strip.scrollLeft,84,'A narrower viewport keeps the selected segment visible');cleanup();}finally{globalThis.window=oldWindow}
let keyHandled=false;n.find(x=>x.props?.id==='home-tab-completed').props.onKeyDown({key:'ArrowLeft',preventDefault(){keyHandled=true}});n=emptyHome();assert.equal(keyHandled,true);assert.equal(n.find(x=>x.props?.className==='home-tab-track').props['data-active'],'pending');assert.equal(n.find(x=>x.props?.id==='home-tab-pending').props['aria-selected'],true);
console.log('Soft capsule follows pointer and keyboard tab selection without changing counts');

reset();state.data.habits=[{id:72,name:'Focus walk',days:[1,1,1,1,1,1,1],paused:false}];state.data.records={};let pauseFrame,tabFocused=false;const oldPauseFrame=globalThis.requestAnimationFrame;globalThis.requestAnimationFrame=fn=>{pauseFrame=fn;return 1};try{n=homeView();n.find(x=>x.props?.id==='home-tab-pending').props.ref.current={focus(){tabFocused=true}};n.find(x=>x.type==='SwipeActivity').props.onPause(state.data.habits[0],true);n=homeView();pauseFrame();assert.equal(tabFocused,true,'Keyboard focus returns to the active tab after pausing');}finally{globalThis.requestAnimationFrame=oldPauseFrame;}
console.log('Keyboard pause returns focus to the current tab');

// Quiet center supports both tabs even when the routine has no activities.
reset();state.data.habits=[];state.data.records={};n=emptyHome();const myDayTab=n.find(x=>x.props?.id==='home-tab-pending');assert.ok(JSON.stringify(myDayTab.props.children).includes('My Day'));assert.equal(n.find(x=>x.props?.className==='home-list-viewport home-accordion-viewport').props['aria-label'],'My Day');let blank=n.find(x=>x.props?.className==='home-empty');assert.ok(nodes(blank).some(x=>x.props?.className==='home-empty-icon'&&x.props['aria-hidden']==='true'));assert.ok(nodes(blank).some(x=>x.type==='strong'&&x.props.children==='A fresh start'));
n.find(x=>x.props?.id==='home-tab-completed').props.onClick();n=emptyHome();assert.equal(n.find(x=>x.props?.className==='home-list-viewport home-accordion-viewport').props['aria-label'],'Completed activities');const panel=n.find(x=>x.props?.id==='completedActivities');assert.equal(panel.props.hidden,false);assert.ok(nodes(panel).some(x=>x.type==='strong'&&x.props.children==='Nothing completed yet'));assert.ok(nodes(panel).some(x=>x.props?.role==='status'&&x.props.children==='Your completed activities will appear here.'));
const backToDay=nodes(panel).find(x=>x.type==='button'&&JSON.stringify(x.props.children).includes('View My Day'));assert.ok(backToDay);let returnedFocus=false;n.find(x=>x.props?.id==='home-tab-pending').props.ref.current={focus(){returnedFocus=true}};backToDay.props.onClick({detail:0});n=emptyHome();assert.equal(returnedFocus,true);assert.equal(n.find(x=>x.props?.id==='home-tab-pending').props['aria-selected'],true);
reset();state.data.habits=[{id:90,name:'Rest',days:[1,1,1,1,1,1,1],paused:true}];state.data.records={};n=emptyHome();assert.ok(n.some(x=>x.type==='strong'&&x.props.children==='Your activities are paused'));assert.ok(n.some(x=>x.props?.className==='home-paused-link'),'Paused activities stay accessible below the empty state');
console.log('Quiet empty states, My Day labels, completed return action and paused access passed');
