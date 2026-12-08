import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/progress-react.mjs',`let s=[],i=0;export const effects=[];export function begin(){i=0;effects.length=0}export function reset(){s=[];i=0;effects.length=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useEffect(fn,deps){effects.push({fn,deps})}export function useLayoutEffect(fn,deps){effects.push({fn,deps})}export function useMemo(fn){return fn()}`);
await writeFile('.test-build/progress-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/progress-store.mjs',`export const state={data:{settings:{weekStart:'monday'},habits:[{id:1,name:'Walk',icon:'footprints',days:[1,1,1,1,1,1,1],paused:false,created:'2026-12-01'},{id:2,name:'Read',icon:'book',days:[1,1,1,1,1,1,1],paused:false,created:'2026-12-01'}],records:{'2026-12-04':{'1':true}},skips:{}},today:new Date(2026,11,5,12),dayKey:'2026-12-05'};export function useApp(){return state}`);
await writeFile('.test-build/progress-ui.mjs',`export const FixedPageHeader='FixedPageHeader',Icon='Icon',StatusBox='StatusBox'`);
await writeFile('.test-build/progress-advanced.mjs',`export const AdvancedProgress='AdvancedProgress'`);
await writeFile('.test-build/progress-outline.mjs',`export const UpcomingOutline='UpcomingOutline'`);
const m={react:'progress-react.mjs','react/jsx-runtime':'progress-jsx.mjs','./store':'progress-store.mjs','./ui':'progress-ui.mjs','./AdvancedProgress':'progress-advanced.mjs','./UpcomingOutline':'progress-outline.mjs'};
await build({entryPoints:['src/Progress.tsx','src/progress-chart.ts'],bundle:true,platform:'node',format:'esm',outdir:'.test-build/progress',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/ui|\.\/AdvancedProgress|\.\/UpcomingOutline)$/},a=>({path:pathToFileURL(resolve('.test-build',m[a.path])).href,external:true}))}}]});
const {Progress}=await import('../.test-build/progress/Progress.js');
const helpers=await import('../.test-build/progress/progress-chart.js');
const {begin,reset,effects}=await import('../.test-build/progress-react.mjs');
const {state}=await import('../.test-build/progress-store.mjs');
let focus='';globalThis.requestAnimationFrame=fn=>{fn();return 1};globalThis.matchMedia=()=>({matches:true});globalThis.document={getElementById:id=>({focus(){focus=id},closest(){return {scrollTo(){}}}})};
function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}
let n;function render(active=true){begin();n=nodes(Progress({active}));return n}
const label=x=>n.find(y=>y.props?.['aria-label']===x),id=x=>n.find(y=>y.props?.id===x);
function key(target,k,extra={}){let prevented=false;target.props.onKeyDown({key:k,...extra,preventDefault(){prevented=true}});assert.equal(prevented,true)}
render();assert.equal(label('Return Rhythm to today').props.disabled,true);assert.equal(label('Return calendar to today').props.disabled,true);
assert.equal(n.filter(x=>x.props?.id?.startsWith('progress-date-')&&x.props.tabIndex===0).length,1);
assert.match(id('progress-date-2026-12-04').props['aria-label'],/Partially complete, 1 of 2/);
assert.match(id('progress-date-2026-12-03').props['aria-label'],/Missed, 0 of 2/);
assert.match(id('progress-date-2026-12-05').props['aria-label'],/Today, 0 of 2/);
assert.match(id('progress-date-2026-12-06').props['aria-label'],/Upcoming/);
assert.equal(n.filter(x=>x.props?.className==='dow').length,7);
label('Previous month').props.onClick();render();assert.equal(label('Return Rhythm to today').props.disabled,true,'Calendar browsing must not enable Rhythm Today');assert.equal(label('Return calendar to today').props.disabled,false);
assert.equal(n.filter(x=>x.props?.id?.startsWith('progress-date-')&&x.props.tabIndex===0).length,1,'A browsed month has one keyboard entry');
label('Show advanced progress').props.onClick();render();assert.equal(n.find(x=>x.type==='AdvancedProgress').props.showToday,false,'Advanced navigation ignores the calendar month');
label('Show basic progress').props.onClick();render();label('Next month').props.onClick();render();assert.equal(label('Return calendar to today').props.disabled,true);
key(id('progress-date-2026-12-01'),'ArrowLeft');render();assert.ok(id('progress-date-2026-11-30'));assert.equal(id('progress-date-2026-11-30').props['aria-pressed'],true);assert.equal(focus,'progress-date-2026-11-30');
label('Return calendar to today').props.onClick();render();key(id('progress-bucket-2026-12-05'),'ArrowLeft');render();assert.equal(id('progress-bucket-2026-12-04').props['aria-pressed'],true);assert.equal(focus,'progress-bucket-2026-12-04');
id('progress-tab-month').props.onClick();render();assert.equal(id('progress-tab-month').props['aria-selected'],true);
render(false);const inactiveEffect=effects.find(x=>x.deps?.length===1&&x.deps[0]===false);inactiveEffect.fn();render();assert.equal(id('progress-tab-month').props['aria-selected'],true,'Returning to Progress preserves the selected period');
label('Return calendar to today').props.onClick();render();key(id('progress-date-2026-12-05'),'PageDown');render();assert.ok(id('progress-date-2027-01-05'));const calendarButton=name=>nodes(n.find(x=>x.props?.className==='activity-calendar-card')).find(x=>x.props?.['aria-label']===name);assert.equal(calendarButton('Next month').props.disabled,true);calendarButton('Previous month').props.onClick();render();assert.equal(calendarButton('Next month').props.disabled,false,'Future selected months can be revisited');calendarButton('Next month').props.onClick();render();assert.ok(id('progress-date-2027-01-05'));
id('progress-date-2027-01-05').props.onClick();render();n.find(x=>x.props?.className==='detailhead').props.onClick();render();assert.equal(n.filter(x=>x.props?.className==='progress-upcoming-label').length,2,'Future activities are upcoming, not pending');
// The date picker stays accessible and returns focus to the chosen date.
label('Choose calendar date').props.onClick();render();assert.equal(id('calendarDatePickerPanel').props.hidden,false);id('calendarDatePicker').props.ref.current={value:'2026-12-02'};id('calendarDatePickerPanel').props.onSubmit({preventDefault(){}});render();assert.equal(id('calendarDatePickerPanel').props.hidden,true);assert.equal(id('progress-date-2026-12-02').props['aria-pressed'],true);assert.equal(focus,'progress-date-2026-12-02');
label('Choose calendar date').props.onClick();render();let pickerFocus=false;label('Choose calendar date').props.ref.current={focus(){pickerFocus=true}};let stopped=false;id('calendarDatePickerPanel').props.onKeyDown({key:'Escape',preventDefault(){},stopPropagation(){stopped=true}});render();assert.equal(id('calendarDatePickerPanel').props.hidden,true);assert.equal(pickerFocus,true);assert.equal(stopped,true);
// Period tabs use keyboard controls and preserve selection between visits.
key(id('progress-tab-month'),'End');render();assert.equal(id('progress-tab-year').props['aria-selected'],true);assert.equal(focus,'progress-tab-year');assert.equal(n.filter(x=>x.props?.id?.startsWith('progress-bucket-')).length,12);
id('progress-tab-week').props.onClick();render();assert.equal(n.filter(x=>x.props?.id?.startsWith('progress-bucket-')).length,7);
state.data.settings.weekStart='sunday';render();assert.equal(n.filter(x=>x.props?.className==='dow')[0].props.children[0].props.children,'Sunday');state.data.settings.weekStart='monday';
// At midnight a current selection follows today while an older browsed month stays put.
reset();state.dayKey='2026-12-31';state.today=new Date(2026,11,31,12);render();label('Previous month').props.onClick();render();assert.match(n.find(x=>x.props?.className==='activity-calendar-card').props['aria-label'],/November 2026/);
state.dayKey='2027-01-01';state.today=new Date(2027,0,1,12);render();effects.find(x=>x.deps?.length===1&&x.deps[0]==='2027-01-01').fn();render();assert.match(n.find(x=>x.props?.className==='activity-calendar-card').props['aria-label'],/November 2026/);assert.equal(label('Return Rhythm to today').props.disabled,true);assert.equal(label('Return calendar to today').props.disabled,false);
label('Return calendar to today').props.onClick();render();assert.equal(id('progress-date-2027-01-01').props['aria-pressed'],true);
// Empty history has a clear summary without an unexplained percentage dash.
state.data.habits=[];render();const summary=n.find(x=>x.props?.className==='rhythm-summary');assert.ok(JSON.stringify(summary).includes('No check-ins scheduled'));assert.ok(!JSON.stringify(summary).includes('—'));
const d=(y,m,day)=>new Date(y,m-1,day,12),iso=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
for(const [date,k,start,shift,expected] of [[d(2026,12,2),'Home','monday',false,'2026-11-30'],[d(2026,12,2),'Home','sunday',false,'2026-11-29'],[d(2026,12,2),'End','monday',false,'2026-12-06'],[d(2024,3,31),'PageUp','monday',false,'2024-02-29'],[d(2024,2,29),'PageDown','monday',true,'2025-02-28']])assert.equal(iso(helpers.calendarKeyboardDate(date,k,start,shift)),expected);
assert.equal(helpers.calendarKeyboardDate(d(2026,12,2),'Escape','monday'),null);
assert.equal(helpers.rolloverCalendarOffset(d(2026,12,31),d(2027,1,1),-2),-3);
assert.equal(helpers.rolloverCalendarOffset(d(2026,12,31),d(2027,1,1),0),0);
assert.deepEqual(helpers.progressTodayStates('2026-12-05','2026-12-05','day',-1),{rhythm:false,calendar:true});
console.log('Progress calendar, chart, navigation, rollover, future dates and keyboard interactions passed');
reset();
let calendarScrolls=0,calendarScrollBehavior='';
globalThis.document={getElementById:id=>id==='progress-calendar'?{scrollIntoView(options){calendarScrolls++;calendarScrollBehavior=options.behavior}}:{focus(){},closest(){return {scrollTo(){}}}}};
begin();nodes(Progress({active:true}));
let initial=nodes(Progress({active:true}));
let advancedButton=initial.find(x=>x.props?.['aria-label']==='Show advanced progress');advancedButton.props.onClick();
begin();nodes(Progress({active:true,calendarRequest:1}));
let calendarEffect=effects.find(x=>x.deps?.length===11&&x.deps[1]===1);assert.ok(calendarEffect);calendarEffect.fn();
begin();const openedCalendar=nodes(Progress({active:true,calendarRequest:1}));
assert.equal(openedCalendar.find(x=>x.props?.id==='progress-tab-week').props['aria-selected'],true);
assert.ok(openedCalendar.some(x=>x.props?.id==='progress-calendar'));calendarEffect=effects.find(x=>x.deps?.length===11&&x.deps[1]===1);calendarEffect.fn();assert.equal(calendarScrolls,1);assert.equal(calendarScrollBehavior,'instant','Calendar is positioned without a second visible scroll animation');
calendarEffect.fn();assert.equal(calendarScrolls,1,'The same calendar request is handled once');
console.log('Header calendar opens the current weekly calendar from advanced mode');
