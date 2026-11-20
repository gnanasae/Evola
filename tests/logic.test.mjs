import vm from 'node:vm';
import { appIcons } from '../src/app-icons.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateState } from '../src/backup.js';

const source = readFileSync(new URL('./legacy-app.js', import.meta.url), 'utf8').replace(/^import[^\n]+\n/gm, '');
const copy = value => JSON.parse(JSON.stringify(value));
function app(saved,options={}) {
  let clock = '2026-11-19T10:00:00';
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [clock])); }
    static now() { return new Date(clock).getTime(); }
  }
  const events = {}, windowEvents = {}, fields = new Map(), rows=[];
  let pointerHit=null;
  const element = () => {
    const classes=new Set();
    return {style:{}, dataset:{}, parentElement:null,
      classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name)},
      innerHTML:'', textContent:'', addEventListener(){}, focus(){}, querySelector(){return null;},
      querySelectorAll(){return [];}, closest(selector){return selector.split(',').some(part=>
        part.trim().startsWith('.')&&classes.has(part.trim().slice(1)))?this:null;}};
  };
  for (const id of ['nav','view','topSettings','welcome','welcomeContent','welcomeHeading','app-status','editError']) fields.set(id,element());
  const storage = new Map([['evola_setup_done_v1','yes'], ...saved === undefined ? [] : [['evola_v1',JSON.stringify(saved)]]]);
  const root=element();
  const document={ documentElement:root, hidden:false, body:element(),
    getElementById:id=>fields.get(id)??null, querySelector:()=>null,
    querySelectorAll:selector=>rows.filter(row=>row.closest(selector)),elementFromPoint:()=>pointerHit,
    addEventListener(type,fn){(events[type]??=[]).push(fn);} };
  const window={location:{search:options.search||''},scrollTo(){},scrollBy(){},matchMedia:()=>({matches:false}),confirm:()=>true,
    addEventListener(type,fn){(windowEvents[type]??=[]).push(fn);}};
  const context=vm.createContext({Date:TestDate,document,window,console,validateState,appIcons,URLSearchParams,
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    getComputedStyle:()=>({getPropertyValue:()=>''}),setTimeout:()=>1,clearTimeout(){},
    setInterval:()=>1,clearInterval(){},requestAnimationFrame:fn=>fn(),innerHeight:900});
  vm.runInContext(source+`
    this.audit={
      get state(){return state}, get day(){return dayKey}, get selected(){return selectedDate},
      get dragging(){return touchDrag?{id:touchDrag.id,active:touchDrag.active,target:touchDrag.target}:null},
      stats:key=>stats(dateFrom(key)), scheduled:(habit,key)=>scheduled(habit,dateFrom(key)),
      start:key=>iso(startWeek(dateFrom(key))),
      range:()=>{const r=periodRange();return [iso(r.start),iso(r.end)]},
      mark, startEdit, moveActivity, render,
      draft:values=>Object.assign(draft,values),
      period:p=>{period=p;periodOffset=0;selectedDate=dayKey},
      setState:value=>{state=value;statsByDay.clear()},
      home, progress:()=>progressPage(), renderWelcome,addCustomStarter,selectedStarterActivities,insertStarterActivities,
      get starterCategory(){return starterCategory},
      setStarter:(category,custom=[])=>{starterCategory=category;starterSelection=new Set();customStarterActivities=custom;},
    };`,context);
  return {audit:context.audit, document, fields, storage,
    click(dataset,className=''){const target={dataset,classList:{contains:name=>name===className},closest(selector){if(selector==='.weekly-days')return ['weekly-day','weekly-cell'].includes(className)?{}:null;return this;}};
      const event={target,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true}};for(const fn of events.click??[]){fn(event);if(event.stopped)break;}},
    change(dataset,value,type='select-one',id=''){const target={dataset,value,type,id,checked:value,checkValidity:()=>true};
      for(const fn of events.change??[])fn({target});},
    fire(type,props={}) {const event={preventDefault(){this.defaultPrevented=true;},stopImmediatePropagation(){this.stopped=true;},...props};
      for(const fn of events[type]??[]){fn(event);if(event.stopped)break;}return event;},
    rows(ids) {rows.length=0;const parent=element();parent.querySelectorAll=selector=>selector==='[data-sort-id]'?rows:[];return ids.map(id=>{
      const row=element(),handle=element();row.dataset.sortId=String(id);row.classList.add('sortable-row');row.parentElement=parent;
      handle.closest=selector=>selector==='.drag-handle'?handle:['.sortable-row','[data-sort-id]'].includes(selector)?row:null;
      handle.setPointerCapture=()=>{};rows.push(row);return {row,handle};});},
    hit(row){pointerHit=row;},
    advance(value){clock=value;for(const fn of windowEvents.focus??[])fn({});
      for(const fn of events.visibilitychange??[])fn({});},
  };
}

const fixture=()=>({habits:[
  {id:1,name:'Water',icon:'💧',days:[1,1,1,1,1,1,1],paused:false,created:'2026-11-14'},
  {id:2,name:'Walk',icon:'🚶',days:[1,1,1,1,1,0,0],paused:false,created:'2026-11-14'},
  {id:3,name:'Future',icon:'✨',days:[1,1,1,1,1,1,1],paused:false,created:'2026-11-20'},
],records:{'2026-11-16':{1:true,2:false}},settings:{weekStart:'monday',timeFormat:'12'}});

const test=app(fixture());
assert.deepEqual(copy(test.audit.stats('2026-11-16')),{total:2,done:1,rate:50});
assert.equal(test.audit.stats('2026-11-14').total,1,'weekdays schedule excludes Saturday');
assert.equal(test.audit.stats('2026-11-13').total,0,'activities excluded before creation');
test.audit.mark(1,'2026-11-19',true);
assert.equal(test.audit.stats('2026-11-19').done,1,'record invalidates cached daily stats');
test.audit.mark(1,'2026-11-20',true);
assert.equal(test.audit.state.records['2026-11-20'],undefined,'future records are blocked');
test.audit.mark(1,'2026-11-19',false);
assert.equal(test.audit.stats('2026-11-19').done,0,'completion undo invalidates cached stats');

// Schedule changes preserve previous dates and apply to the editing date forward.
test.audit.startEdit(1);
test.audit.draft({paused:true});
test.click({action:'save-edit'});
assert.equal(test.audit.stats('2026-11-18').total,2,'pause keeps yesterday scheduled');
assert.equal(test.audit.stats('2026-11-19').total,1,'pause removes today');
test.audit.startEdit(1);
test.audit.draft({paused:false,days:[1,1,1,1,1,0,0],skips:['2026-11-20']});
test.click({action:'save-edit'});
assert.equal(test.audit.stats('2026-11-14').total,1,'same-day edits keep original historical schedule');
assert.equal(test.audit.scheduled(test.audit.state.habits[0],'2026-11-20'),false,'specific date excluded');
assert.equal(test.audit.scheduled(test.audit.state.habits[0],'2026-11-21'),false,'new weekend schedule applies');

// Empty days are rejected, new IDs stay unique, order moves preserve check-ins.
test.audit.startEdit(null);
test.audit.draft({name:'Read',days:[0,0,0,0,0,0,0]});
test.click({action:'save-edit'});
assert.equal(test.audit.state.habits.length,3);
assert.equal(test.fields.get('editError').hidden,false);
test.audit.draft({days:[1,1,1,1,1,1,1]});
test.click({action:'save-edit'});
assert.equal(test.audit.state.habits.length,4);
assert.equal(test.audit.state.habits[0].id,4);
assert.equal(test.audit.state.habits[0].icon,'📖');
test.audit.moveActivity(1,4);
assert.deepEqual(copy(test.audit.state.habits.map(h=>h.id)),[1,4,2,3]);
assert.equal(test.audit.state.records['2026-11-16'][1],true);
test.audit.startEdit(1);test.click({action:'delete-edit'});
assert.equal(test.audit.state.habits.some(h=>h.id===1),false);
assert.equal(test.audit.state.records['2026-11-16'][1],undefined,'delete clears removed activity history');
const beforeReset=copy(test.audit.state.habits);
test.click({action:'confirm-reset'});
assert.deepEqual(copy(test.audit.state.records),{});
assert.deepEqual(copy(test.audit.state.habits),beforeReset,'reset preserves routine');
assert.ok(validateState(JSON.parse(test.storage.get('evola_v1'))),'saved CRUD state can be restored');

test.audit.period('week');
assert.deepEqual(copy(test.audit.range()),['2026-11-16','2026-11-22']);
test.click({action:'next-period'});
assert.deepEqual(copy(test.audit.range()),['2026-11-16','2026-11-22'],'next cannot enter a future period');
test.click({action:'prev-period'});
assert.deepEqual(copy(test.audit.range()),['2026-11-09','2026-11-15']);
test.click({action:'period-today'});
assert.deepEqual(copy(test.audit.range()),['2026-11-16','2026-11-22']);
assert.doesNotMatch(test.audit.progress(),/data-check=|type="checkbox"|data-toggle-activity/,'Progress is read-only');

// These regressions previously broke legacy backups, settings, and overnight sessions.
const legacy=fixture();delete legacy.habits[0].created;
const legacyApp=app(legacy);
legacyApp.audit.startEdit(1);legacyApp.audit.draft({paused:true});legacyApp.click({action:'save-edit'});
assert.equal(legacyApp.audit.scheduled(legacyApp.audit.state.habits[0],'2026-11-18'),true,'legacy schedule history stays stable');
const sunday=app(fixture());sunday.change({setting:'weekStart'},'sunday');
assert.deepEqual(copy(sunday.audit.range()),['2026-11-15','2026-11-21'],'Sunday preference changes displayed week');
const overnight=app(fixture());overnight.advance('2026-11-20T08:00:00');
assert.equal(overnight.audit.day,'2026-11-20','resume updates current day');
assert.match(overnight.audit.home(),/20 November 2026/);
const corrupt=app({});
assert.ok(Array.isArray(corrupt.audit.state.habits),'malformed local state recovers safely');
const blankTime=app(fixture());
blankTime.audit.startEdit(1);blankTime.audit.draft({time:'',reminder:true});blankTime.click({action:'save-edit'});
assert.ok(validateState(copy(blankTime.audit.state)),'cleared reminder time never saves an unrestorable state');
assert.match(blankTime.fields.get('editError').textContent,/valid reminder time/,'blank enabled reminder is rejected explicitly');
assert.equal(blankTime.audit.state.habits[0].reminder,undefined,'invalid edit never replaces the saved habit');
blankTime.audit.draft({reminder:false});blankTime.click({action:'save-edit'});
assert.equal(blankTime.audit.state.habits[0].time,'07:00','disabled reminder receives a valid fallback time');
const newAcrossMidnight=app(fixture());
newAcrossMidnight.audit.startEdit(null);newAcrossMidnight.audit.draft({name:'Read'});
newAcrossMidnight.advance('2026-11-20T08:00:00');newAcrossMidnight.click({action:'save-edit'});
assert.equal(newAcrossMidnight.audit.state.habits.find(h=>h.name==='Read').created,'2026-11-20','new activity creation is its save date');

// Exercise the Home event handler, including completion order, undo and mode guards.
const home=app(fixture());
assert.doesNotMatch(home.audit.home(),/type="checkbox"|data-check=/,'Home has no completion checkboxes');
home.click({homeComplete:'1'});
assert.equal(home.audit.state.records['2026-11-19'][1],true);
assert.equal(home.audit.stats('2026-11-19').rate,50);
assert.ok(home.audit.home().indexOf('data-home-complete="2"')<home.audit.home().indexOf('data-home-complete="1"'),'completed activity moves below pending activities');
assert.match(home.audit.home(),/class="home-checkin activity-toggle is-complete"[^>]*data-home-complete="1"[^>]*aria-pressed="true"/);
assert.equal(home.fields.get('app-status').textContent,'Water completed.');
home.click({homeComplete:'1'});
assert.equal(home.audit.state.records['2026-11-19'][1],false);
assert.ok(home.audit.home().indexOf('data-home-complete="1"')<home.audit.home().indexOf('data-home-complete="2"'),'undo restores routine order');
assert.equal(home.fields.get('app-status').textContent,'Water restored.');
home.click({homeComplete:'3'});
assert.equal(home.audit.state.records['2026-11-19'][3],undefined,'unscheduled future habit cannot be completed');
home.click({action:'manage'});
assert.doesNotMatch(home.audit.home(),/data-home-complete=/,'Manage exposes editing and reorder only');
const manageRecords=copy(home.audit.state.records);
home.click({homeComplete:'1'});
assert.deepEqual(copy(home.audit.state.records),manageRecords,'Manage ignores completion actions');
home.click({action:'manage'});home.click({page:'Progress'});
home.click({homeComplete:'1'});
assert.deepEqual(copy(home.audit.state.records),manageRecords,'Progress ignores Home completion actions');

// Date selections highlight one entire weekly column and never change records.
const navigation=app(fixture());navigation.click({page:'Progress'});
const recordsBeforeNavigation=copy(navigation.audit.state.records);
navigation.click({dateSelect:'2026-11-18'},'weekly-day');
assert.equal(navigation.audit.selected,'2026-11-18');
const weekly=navigation.audit.progress();
const weeklyCells=[...weekly.matchAll(/class="weekly-cell([^"]*)"/g)].map(match=>match[1]);
assert.equal(weeklyCells.length,21,'weekly grid includes all three scheduled habits for the week');
assert.deepEqual(weeklyCells.flatMap((classes,index)=>classes.includes('selected')?[index%7]:[]),[2,2,2],'each activity highlights the selected Wednesday column');
assert.equal((weekly.match(/class="weekly-day[^"]*selected[^"]*"/g)||[]).length,1);
assert.match(weekly,/class="weekly-day[^"]*selected[^"]*" data-date-select="2026-11-18"[^>]*aria-pressed="true"/);
navigation.click({action:'prev-period'});
assert.equal(navigation.audit.selected,'2026-11-11','previous week preserves selected weekday');
navigation.click({action:'period-today'});
assert.equal(navigation.audit.selected,'2026-11-19');
navigation.click({action:'expand'});navigation.click({action:'expand'});

// Month/year picker offsets and Gregorian layout stay consistent across views.
navigation.click({period:'month'});
assert.deepEqual(copy(navigation.audit.range()),['2026-11-01','2026-11-30']);
navigation.click({action:'period-picker'});
assert.match(navigation.audit.progress(),/id="periodDatePicker"[^>]*max="2026-11-19"/);
navigation.change({},'2024-02-29','date','periodDatePicker');
assert.deepEqual(copy(navigation.audit.range()),['2024-02-01','2024-02-29']);
assert.equal(navigation.audit.selected,'2024-02-29');
assert.equal((navigation.audit.progress().match(/data-date-select="2024-02-/g)||[]).length,29,'leap February has 29 dates');
assert.doesNotMatch(navigation.audit.progress(),/id="periodDatePicker"/,'choosing a date closes the picker');
navigation.click({period:'year'});
navigation.change({},'2024-07-13','date','periodDatePicker');
assert.deepEqual(copy(navigation.audit.range()),['2024-01-01','2024-12-31']);
assert.equal((navigation.audit.progress().match(/data-month-select=/g)||[]).length,12);
navigation.click({monthSelect:'11'});
assert.deepEqual(copy(navigation.audit.range()),['2024-12-01','2024-12-31'],'year month drill-down preserves the chosen year');
assert.equal(navigation.audit.selected,'2024-12-01');
navigation.click({action:'period-today'});
assert.deepEqual(copy(navigation.audit.range()),['2026-11-01','2026-11-30']);
const calendarPrefix=html=>html.match(/<div class="cal">((?:<div class="dow">[A-Z]<\/div>){7})((?:<span><\/span>)*)<button class="date/);
let prefix=calendarPrefix(navigation.audit.progress());
assert.ok(prefix);
assert.deepEqual([...prefix[1].matchAll(/class="dow">([A-Z])/g)].map(match=>match[1]),['M','T','W','T','F','S','S']);
assert.equal((prefix[2].match(/<span><\/span>/g)||[]).length,6,'Monday calendar places November 1 under Sunday');
navigation.change({setting:'weekStart'},'sunday');
prefix=calendarPrefix(navigation.audit.progress());
assert.deepEqual([...prefix[1].matchAll(/class="dow">([A-Z])/g)].map(match=>match[1]),['S','M','T','W','T','F','S']);
assert.equal(prefix[2],'','Sunday calendar starts November 1 in first column');
navigation.click({period:'week'});
assert.deepEqual(copy(navigation.audit.range()),['2026-11-15','2026-11-21']);
navigation.click({dateSelect:'2026-11-18'},'weekly-day');navigation.click({action:'prev-period'});
assert.equal(navigation.audit.selected,'2026-11-11','Sunday preference preserves weekday when moving periods');
assert.deepEqual(copy(navigation.audit.state.records),recordsBeforeNavigation,'all Progress navigation remains read-only');

// Pointer drag tests dispatch real registered event handlers with small DOM doubles.
const drag=app(fixture());drag.click({action:'manage'});
let mounted=drag.rows([1,2,3]);
const pointer=(type,index,y,pointerId=1,button=0)=>drag.fire(type,{target:mounted[index].handle,clientX:40,clientY:y,pointerId,button});
const dragRecords=copy(drag.audit.state.records);
drag.hit(mounted[1].row);
pointer('pointerdown',0,200,1,2);
assert.equal(drag.audit.dragging,null,'secondary button does not start a drag');
pointer('pointerdown',0,200);
pointer('pointermove',0,205);
assert.equal(drag.audit.dragging.active,false,'five-pixel movement remains a click');
assert.equal(mounted[0].row.classList.contains('dragging'),false);
pointer('pointerup',0,205);
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'below-threshold release does not reorder');
pointer('pointerdown',0,200);
pointer('pointermove',0,250,2);
assert.equal(drag.audit.dragging.active,false,'another pointer cannot drive the drag');
pointer('pointermove',0,250);
assert.equal(drag.audit.dragging.active,true);
assert.equal(mounted[0].row.classList.contains('dragging'),true);
assert.equal(mounted[1].row.classList.contains('drop-target'),true);
drag.fire('pointercancel');
assert.equal(drag.audit.dragging,null);
assert.equal(mounted[0].row.style.transform,'');
assert.equal(mounted[0].row.classList.contains('dragging'),false);
assert.equal(mounted[1].row.classList.contains('drop-target'),false);
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'cancel preserves order');
pointer('pointerdown',0,200);pointer('pointermove',0,250);
drag.document.hidden=true;drag.fire('visibilitychange');drag.document.hidden=false;
assert.equal(drag.audit.dragging,null,'backgrounding cancels an active drag');
assert.equal(mounted[0].row.style.transform,'');
pointer('pointerdown',0,200);drag.hit(null);pointer('pointermove',0,250);pointer('pointerup',0,250);
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'drop outside list preserves order');
const foreign={...mounted[1].row,parentElement:{}};
drag.hit(foreign);pointer('pointerdown',0,200);pointer('pointermove',0,250);pointer('pointerup',0,250);
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'drop target from another list is ignored');
drag.hit(mounted[1].row);pointer('pointerdown',0,200);pointer('pointermove',0,250);pointer('pointerup',0,250,2);
assert.ok(drag.audit.dragging,'another pointer cannot release an active drag');
pointer('pointerup',0,250);
assert.equal(drag.audit.dragging,null);
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[2,1,3],'drop moves the selected activity');
assert.deepEqual(JSON.parse(drag.storage.get('evola_v1')).habits.map(habit=>habit.id),[2,1,3],'drop persists order');
assert.deepEqual(copy(drag.audit.state.records),dragRecords,'drag never changes completion records');
assert.equal(mounted[0].row.style.transform,'');
assert.equal(mounted[1].row.classList.contains('drop-target'),false);
mounted=drag.rows([2,1,3]);
drag.fire('keydown',{target:mounted[1].handle,key:'ArrowUp'});
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'keyboard handle moves activity upward');
assert.equal(drag.fields.get('app-status').textContent,'Activity moved.');
mounted=drag.rows([1,2,3]);
drag.fire('keydown',{target:mounted[0].handle,key:'ArrowUp'});
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[1,2,3],'keyboard cannot move beyond first row');
drag.fire('keydown',{target:mounted[0].handle,key:'ArrowDown'});
assert.deepEqual(copy(drag.audit.state.habits.map(habit=>habit.id)),[2,1,3],'keyboard handle moves activity downward');
assert.deepEqual(copy(drag.audit.state.records),dragRecords,'keyboard reorder preserves records');
console.log('Logic checks passed: CRUD, history, dates, Home strike/undo, Manage guards, Progress read-only navigation, selected columns, month/year pickers, Sunday calendar, pointer drag threshold/cancel/drop, persistence and midnight recovery.');

// Frozen geometry must remain stable even while the visual rows slide.
const stable=app(fixture());stable.click({action:'manage'});
const stableRows=stable.rows([1,2,3]);
stableRows[0].row.parentElement.querySelectorAll=()=>stableRows.map(x=>x.row);
stableRows[0].row.parentElement.getBoundingClientRect=()=>({top:200});
stableRows[0].row.parentElement.style.setProperty=(key,value)=>{stableRows[0].row.parentElement.style[key]=value;};
stableRows.forEach((x,i)=>x.row.getBoundingClientRect=()=>({top:200+i*68,bottom:268+i*68,height:68,left:0,right:300}));
const stablePointer=(type,y)=>stable.fire(type,{target:stableRows[0].handle,clientX:40,clientY:y,pointerId:4,button:0});
stablePointer('pointerdown',234);
stablePointer('pointermove',302);
for(let i=0;i<10;i++){
 stable.hit(stableRows[i%2?0:2].row);
 stableRows[1].row.getBoundingClientRect=()=>({top:200,bottom:268,height:68,left:0,right:300});
 stablePointer('pointermove',302);
 assert.equal(stableRows[1].row.style.transform,undefined,'nearby rows stay still while choosing the drop position');
 assert.ok(stableRows[0].row.parentElement.classList.contains('is-dropping'),'insertion marker remains active');
 assert.equal(stableRows[0].row.parentElement.style['--drop-y'],'136px','marker points to the exact final insertion edge');
}
stablePointer('pointerup',302);
assert.deepEqual(copy(stable.audit.state.habits.map(h=>h.id)),[2,1,3],'drop uses the frozen target rather than animated hit testing');

assert.equal(stableRows[0].row.parentElement.classList.contains('is-dropping'),false,'drop marker is removed on release');

const smartIcons=app(fixture());
for(const [name,expected] of [['Cycle to work','🚴'],['Coffee break','☕'],['Learn Spanish','🌐'],['Read a novel','📖'],['Photography practice','📷']]){
 smartIcons.audit.startEdit(null);smartIcons.audit.draft({name});smartIcons.click({action:'save-edit'});
 assert.equal(smartIcons.audit.state.habits[0].icon,expected,'suggest matching icon for '+name);
}
smartIcons.audit.startEdit(null);smartIcons.audit.draft({name:'Cycle to work'});smartIcons.click({pickIcon:'🎯'});smartIcons.click({action:'save-edit'});
assert.equal(smartIcons.audit.state.habits[0].icon,'🎯','manual icon overrides automatic suggestion');

const appearance=app(fixture());
appearance.click({appearance:'iconStyle',value:'outline'});
assert.equal(appearance.audit.state.settings.iconStyle,'outline');
appearance.click({appearance:'strikeStyle',value:'adaptive'});
appearance.change({setting:'strikeWidth'},'4.5','range');
appearance.change({setting:'strikeSparkles'},true,'checkbox');
appearance.click({appearance:'theme',value:'lavender'});
const appearanceReload=app(JSON.parse(appearance.storage.get('evola_v1')));
assert.equal(appearanceReload.audit.state.settings.iconStyle,'outline');
assert.equal(appearanceReload.audit.state.settings.strikeWidth,4.5);
assert.equal(appearanceReload.audit.state.settings.strikeSparkles,true);
assert.equal(appearanceReload.audit.state.settings.theme,'lavender');
appearance.change({setting:'strikeWidth'},'99','range');
assert.equal(appearance.audit.state.settings.strikeWidth,5,'width is clamped');
appearance.click({appearance:'iconStyle',value:'invalid'});
assert.equal(appearance.audit.state.settings.iconStyle,'outline');

// Approved Progress redesign: one weekly grid, exact totals, collapsed read-only details.
const redesign=app(fixture());redesign.click({page:'Progress'});
let redesigned=redesign.audit.progress();
assert.equal((redesigned.match(/id="weeklyDetailScroll"/g)||[]).length,1);
assert.doesNotMatch(redesigned,/weekly-timeline|timeline-track|period-completion/,'duplicate date strip and summary bars removed');
assert.doesNotMatch(redesigned,/progressDayDetails|data-action="expand"/,'Week has no daily dropdown');
assert.match(redesigned,/data-date-select="2026-11-16"[^>]*aria-label="[^"]*1 of 2 completed"/,'weekly header announces daily totals');
redesign.click({action:'expand'});
assert.doesNotMatch(redesign.audit.progress(),/progressDayDetails/,'Week cannot reveal a dropdown');
redesign.click({dateSelect:'2026-11-18'},'weekly-day');
assert.doesNotMatch(redesign.audit.progress(),/progressDayDetails/,'selecting a weekday does not create a dropdown');
redesign.click({period:'month'});
redesigned=redesign.audit.progress();
assert.match(redesigned,/id="progressDayDetails" hidden/,'Month dropdown starts collapsed');
redesign.click({action:'expand'});
assert.match(redesign.audit.progress(),/id="progressDayDetails">/,'Month dropdown opens');
assert.doesNotMatch(redesigned,/date-progress|progressbar|year-month-bar/,'month uses colors without bars');
assert.match(redesigned,/class="date partial [^"]*" style="--partial-strength:25%" data-date-select="2026-11-16"/,'half completion maps to intermediate intensity');
assert.match(redesigned,/class="date missed [^"]*"[^>]*data-date-select="2026-11-17"/);
assert.match(redesigned,/class="date future [^"]*"[^>]*data-date-select="2026-11-20"/,'future dates are not marked missed');
redesign.click({period:'year'});
redesigned=redesign.audit.progress();
assert.equal((redesigned.match(/data-month-select=/g)||[]).length,12);
assert.doesNotMatch(redesigned,/year-month-bar|progressbar/,'year uses percentages instead of bars');
assert.match(redesigned,/data-month-select="11"[^>]*disabled/,'future month disabled');
redesign.click({monthSelect:'11'});
assert.match(redesign.audit.progress(),/data-progress-view="year"/,'future month cannot bypass the period boundary');
redesign.click({monthSelect:'10'});
assert.deepEqual(copy(redesign.audit.range()),['2026-11-01','2026-11-30']);
assert.match(redesign.audit.progress(),/id="progressDayDetails" hidden/,'month drill-down starts collapsed');

// A rounded 100% must not falsely paint an incomplete month as completed.
const almost=fixture();almost.habits=Array.from({length:251},(_,i)=>({id:i+1,name:'Activity '+i,icon:'✨',paused:false,created:'2026-11-19',days:[1,1,1,1,1,1,1]}));
almost.records={'2026-11-19':Object.fromEntries(Array.from({length:250},(_,i)=>[i+1,true]))};
const rounding=app(almost);rounding.click({period:'year'});
assert.match(rounding.audit.progress(),/class="year-month some selected"[^>]*data-month-select="10"/,'status uses exact completed count, independent of rounded percentage');
console.log('Progress redesign checks passed: collapsed defaults, weekly daily totals, intensity, no bars, neutral future dates, year drill-down and exact completion status.');


const missedMark=app(fixture());missedMark.click({page:'Progress'});
assert.match(missedMark.audit.progress(),/class="status-box missed"[^>]*><span aria-hidden="true">×<\/span>/,'missed activity has a cross');
missedMark.click({period:'month'});
assert.match(missedMark.audit.progress(),/class="date missed [^"]*"[^>]*>[^]*?<small class="missed-mark" aria-hidden="true">×<\/small>/,'missed calendar day has a cross');
assert.doesNotMatch(missedMark.audit.progress(),/data-home-complete|type="checkbox"/,'missed symbols never introduce editing');

// Swipe navigation runs the real gesture handlers without changing activity records.
const swipe=app(fixture());swipe.fields.get('welcome').hidden=true;
const swipeTarget={closest:selector=>selector==='#view'?swipe.fields.get('view'):null};
const gesture=(type,x,y,extra={})=>swipe.fire(type,{target:swipeTarget,pointerType:'touch',pointerId:7,isPrimary:true,cancelable:true,clientX:x,clientY:y,...extra});
const swipeRecords=copy(swipe.audit.state.records);
gesture('pointerdown',280,220);gesture('pointermove',150,224);gesture('pointerup',100,228);
assert.equal(swipe.fields.get('app-status').textContent,'Progress page','left swipe opens Progress');
const synthetic=swipe.fire('click',{target:{closest(){return {dataset:{homeComplete:'1'}}}}});
assert.equal(synthetic.defaultPrevented,true,'swipe consumes its synthetic click');
assert.deepEqual(copy(swipe.audit.state.records),swipeRecords);
gesture('pointerdown',60,220);gesture('pointermove',180,222);gesture('pointerup',230,222);
assert.equal(swipe.fields.get('app-status').textContent,'Home page','right swipe returns Home');
gesture('pointerdown',280,220);gesture('pointermove',260,300);gesture('pointerup',100,380);
assert.equal(swipe.fields.get('app-status').textContent,'Home page','vertical scroll never changes page');
gesture('pointerdown',280,220);gesture('pointermove',250,220);gesture('pointerup',245,220);
assert.equal(swipe.fields.get('app-status').textContent,'Home page','short swipe does not navigate');
gesture('pointerdown',280,220);gesture('pointermove',120,220);gesture('pointercancel',120,220);gesture('pointerup',100,220);
assert.equal(swipe.fields.get('app-status').textContent,'Home page','cancelled swipe never navigates');
gesture('pointerdown',280,220,{pointerType:'mouse'});gesture('pointermove',120,220);gesture('pointerup',100,220);
assert.equal(swipe.fields.get('app-status').textContent,'Home page','mouse text selection never navigates');
swipe.click({action:'manage'});gesture('pointerdown',280,220);gesture('pointermove',120,220);gesture('pointerup',100,220);
assert.match(swipe.audit.home(),/is-managing/,'Manage remains active during horizontal movement');
swipe.click({action:'manage'});swipe.audit.startEdit(1);gesture('pointerdown',280,220);gesture('pointermove',120,220);gesture('pointerup',100,220);
assert.match(swipe.audit.home(),/id="editName"/,'editing cannot be interrupted by a swipe');
assert.deepEqual(copy(swipe.audit.state.records),swipeRecords,'all gestures preserve records');
console.log('Swipe checks passed: both directions, synthetic click suppression, vertical/short/cancel/mouse guards, Manage and editor isolation.');

// Blank space inside the app and outside the cards also supports navigation.
const blankSwipe=app(fixture());blankSwipe.fields.get('welcome').hidden=true;
const blankTarget={closest:selector=>selector==='.app'?blankSwipe.fields.get('view'):null};
const blankGesture=(target,start,end)=>{
 for(const [type,x] of [['pointerdown',start],['pointermove',(start+end)/2],['pointerup',end]])blankSwipe.fire(type,{target,pointerType:'touch',pointerId:11,isPrimary:true,cancelable:true,clientX:x,clientY:500});
};
blankGesture(blankTarget,280,60);
assert.equal(blankSwipe.fields.get('app-status').textContent,'Progress page','blank app area opens Progress');
blankGesture(blankSwipe.document.body,60,280);
assert.equal(blankSwipe.fields.get('app-status').textContent,'Home page','blank document area returns Home');
const headerTarget={closest:selector=>selector==='.app'?blankSwipe.fields.get('view'):selector.includes('.header')?{}:null};
blankGesture(headerTarget,280,60);
assert.equal(blankSwipe.fields.get('app-status').textContent,'Home page','header controls are excluded from page swipes');
console.log('Blank-screen swipe checks passed for app whitespace and document background.');

const mouseSwipe=app(fixture());mouseSwipe.fields.get('welcome').hidden=true;
for(const [type,x] of [['pointerdown',280],['pointermove',140],['pointerup',60]])mouseSwipe.fire(type,{target:mouseSwipe.document.body,pointerType:'mouse',button:0,pointerId:20,isPrimary:true,cancelable:true,clientX:x,clientY:500});
assert.equal(mouseSwipe.fields.get('app-status').textContent,'Progress page','primary mouse drag works on blank background');


// Any weekly cell selects its date; outside taps clear selection without editing.
const columnTap=app(fixture());columnTap.click({page:'Progress'});
const columnRecords=copy(columnTap.audit.state.records);
assert.equal((columnTap.audit.progress().match(/class="weekly-cell[^"\n]*" data-date-select=/g)||[]).length,21,'all activity cells carry their column date');
columnTap.click({dateSelect:'2026-11-18'},'weekly-cell');
assert.equal(columnTap.audit.selected,'2026-11-18','tap within a cell selects the day');
assert.equal((columnTap.audit.progress().match(/class="weekly-cell[^"\n]*selected/g)||[]).length,3,'entire selected column is highlighted');
columnTap.click({});
assert.equal(columnTap.audit.selected,'2026-11-19','tap outside restores the default today selection');
assert.match(columnTap.audit.progress(),/class="weekly-day today selected"/,'today remains selected');
columnTap.click({dateSelect:'2026-11-20'},'weekly-cell');
assert.equal(columnTap.audit.selected,'2026-11-20','future column can be inspected');
assert.deepEqual(copy(columnTap.audit.state.records),columnRecords,'column selection is read-only');
columnTap.click({period:'month'});columnTap.click({dateSelect:'2026-11-18'});columnTap.click({});
assert.equal(columnTap.audit.selected,'2026-11-18','month selection is preserved on outside taps');
console.log('Column selection checks passed: whole-cell selection, full-column highlight, outside clearing and read-only records.');


const newest=app(fixture()),oldOrder=copy(newest.audit.state.habits.map(h=>h.id)),oldRecords=copy(newest.audit.state.records);
newest.audit.startEdit(null);newest.audit.draft({name:'Evening stretch'});newest.click({action:'save-edit'});
assert.equal(newest.audit.state.habits[0].name,'Evening stretch','newly added activity appears first');
assert.deepEqual(copy(newest.audit.state.habits.slice(1).map(h=>h.id)),oldOrder,'existing manual order stays intact');
assert.deepEqual(copy(newest.audit.state.records),oldRecords,'adding at top preserves check-in history');

const fullSettings=app(fixture());fullSettings.click({page:'Settings'});
assert.equal(fullSettings.document.documentElement.dataset.screen,'settings','Settings has a dedicated screen state');
assert.match(fullSettings.fields.get('view').innerHTML,/<h1 class="title" tabindex="-1">App Setting<\/h1>/);
assert.match(fullSettings.fields.get('view').innerHTML,/aria-label="Back to Home"/);
fullSettings.click({page:'Home'});
assert.equal(fullSettings.document.documentElement.dataset.screen,'list','Back restores normal navigation');

// Welcome custom activity validation, duplicate prevention and additive library use.
const library=app(fixture());library.audit.setStarter('Wellbeing');
assert.equal(library.audit.addCustomStarter('   '),false,'custom name is required');
assert.equal(library.audit.addCustomStarter('x'.repeat(81)),false,'custom name length is bounded');
assert.equal(library.audit.addCustomStarter('  Practice   guitar  '),true);
assert.equal(library.audit.selectedStarterActivities()[0].name,'Practice guitar');
assert.equal(library.audit.addCustomStarter('practice guitar'),true);
assert.equal(library.audit.selectedStarterActivities().length,1,'custom duplicates are reused');
assert.equal(library.audit.addCustomStarter('Drink water'),true);
assert.equal(library.audit.selectedStarterActivities().length,2,'catalog match selects an existing choice');
library.audit.addCustomStarter('<b>My task</b>');library.audit.renderWelcome(true);
assert.match(library.fields.get('welcomeContent').innerHTML,/&lt;b&gt;My task&lt;\/b&gt;/,'custom markup is escaped');
const libraryRecords=copy(library.audit.state.records),libraryOrder=copy(library.audit.state.habits.map(h=>h.id));
assert.equal(library.audit.insertStarterActivities([{name:'Water',icon:'💧'},{name:'New routine',icon:'✨'}]),1,'existing routine names are not duplicated');
assert.equal(library.audit.state.habits[0].name,'New routine');
assert.deepEqual(copy(library.audit.state.habits.slice(1).map(h=>h.id)),libraryOrder);
assert.deepEqual(copy(library.audit.state.records),libraryRecords,'adding templates preserves history');
assert.ok(validateState(copy(library.audit.state)),'template-added state remains restorable');
console.log('Welcome library checks passed: custom validation, icons, escaping, duplicates and additive history preservation.');

// Category swipes preserve custom choices and never toggle a checkbox by accident.
const starterSwipe=app(fixture());starterSwipe.audit.setStarter('Wellbeing',[{name:'Custom routine',icon:'✨',selected:true}]);starterSwipe.fields.get('welcome').hidden=false;
const starterCards={style:{}};
starterSwipe.fields.get('welcome').querySelector=selector=>selector==='.starter-categories'?{}:selector==='.starter-catalog'?starterCards:selector==='#starterCustomEditor'?{open:false}:null;
const starterTarget={closest:selector=>selector==='.welcome-panel'?{}:null};
const starterGesture=(start,end,dy=0)=>{for(const [type,x,y] of [['pointerdown',start,200],['pointermove',(start+end)/2,200+dy],['pointerup',end,200+dy]])starterSwipe.fire(type,{target:starterTarget,pointerType:'touch',pointerId:30,isPrimary:true,cancelable:true,clientX:x,clientY:y});};
starterGesture(280,60);assert.equal(starterSwipe.audit.starterCategory,'Movement');
starterGesture(280,60);assert.equal(starterSwipe.audit.starterCategory,'Growth');
starterGesture(280,60);assert.equal(starterSwipe.audit.starterCategory,'Growth','last category does not wrap');
starterGesture(60,280);assert.equal(starterSwipe.audit.starterCategory,'Movement');
assert.equal(starterSwipe.audit.selectedStarterActivities().length,1);
starterGesture(280,270,150);assert.equal(starterSwipe.audit.starterCategory,'Movement','vertical onboarding scroll does not change category');
console.log('Category swipe checks passed in both directions with selection preservation and edge/scroll guards.');

const weekLegend=app(fixture());weekLegend.click({page:'Progress'});
assert.match(weekLegend.audit.progress(),/legend-pending/);
assert.doesNotMatch(weekLegend.audit.progress(),/In progress · light to dark/,'Week uses the binary Pending legend');
weekLegend.click({period:'month'});assert.match(weekLegend.audit.progress(),/In progress · light to dark/,'Month keeps intensity legend');

const iconPreference=app(fixture());iconPreference.click({page:'Settings'});
for(const key of Object.keys(appIcons)){iconPreference.click({appearance:'appIcon',value:key});assert.equal(iconPreference.audit.state.settings.appIcon,key);assert.equal(iconPreference.document.documentElement.dataset.appIcon,key);assert.equal(JSON.parse(iconPreference.storage.get('evola_v1')).settings.appIcon,key);}
iconPreference.click({appearance:'appIcon',value:'../../invalid'});assert.equal(iconPreference.audit.state.settings.appIcon,'spark','invalid icon keys are rejected');
const fromInstall=app(fixture(),{search:'?appIcon=leaf'});assert.equal(fromInstall.audit.state.settings.appIcon,'leaf','new install honors the selected icon');
const remembered=fixture();remembered.settings.appIcon='compass';assert.equal(app(remembered,{search:'?appIcon=leaf'}).audit.state.settings.appIcon,'compass','saved user choice overrides an older install URL');
for(const [key,icon] of Object.entries(appIcons)){for(const size of [32,180,192,512]){const png=readFileSync(new URL(`../src/${icon.path}/icon-${size}.png`,import.meta.url));assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);}const manifest=JSON.parse(readFileSync(new URL(`../src/manifests/${key}.webmanifest`,import.meta.url),'utf8'));assert.ok(manifest.start_url.includes('appIcon='+key));assert.equal(manifest.icons.length,2);}
console.log('App icon checks passed: five packs, PNG dimensions, persisted choice, install URL and invalid-key guards.');

const addCatalog=app(fixture());const originalCatalog=copy(addCatalog.audit.state);
addCatalog.click({action:'add'});assert.match(addCatalog.audit.home(),/Create your own/);assert.match(addCatalog.audit.home(),/Activity category/);
const categoryHtml=addCatalog.audit.home();assert.match(categoryHtml,/Wellbeing/);
addCatalog.click({addStarter:'1'});addCatalog.click({addCategory:'Movement'});addCatalog.click({addStarter:'10'});
assert.match(addCatalog.audit.home(),/2 selected/,'selection survives category changes');
addCatalog.click({action:'add-own'});assert.match(addCatalog.audit.home(),/Back to Add activity/);
addCatalog.click({action:'back-list'});assert.match(addCatalog.audit.home(),/2 selected/,'custom editor back preserves selections');
addCatalog.click({action:'add-library-submit'});assert.equal(addCatalog.audit.state.habits.length,originalCatalog.habits.length+2);
assert.equal(addCatalog.audit.state.habits[0].name,'Meditation');assert.equal(addCatalog.audit.state.habits[1].name,'Workout');
assert.deepEqual(copy(addCatalog.audit.state.records),originalCatalog.records,'adding does not replace history');
assert.deepEqual(copy(addCatalog.audit.state.settings),originalCatalog.settings,'adding does not replace preferences');
addCatalog.click({action:'add'});const alreadyHtml=addCatalog.audit.home();assert.match(alreadyHtml,/Already added: Meditation/);
addCatalog.click({addStarter:'1'});addCatalog.click({action:'add-library-submit'});assert.equal(addCatalog.audit.state.habits.length,originalCatalog.habits.length+2,'already-added catalog items cannot be duplicated');
addCatalog.click({action:'add'});addCatalog.click({action:'add-own'});addCatalog.audit.draft({name:'Practice guitar'});addCatalog.click({action:'save-edit'});
assert.equal(addCatalog.audit.state.habits[0].name,'Practice guitar');
addCatalog.click({action:'add'});addCatalog.click({action:'back-list'});assert.doesNotMatch(addCatalog.audit.home(),/Create your own/,'back leaves library after custom save');
console.log('Add library checks passed: category selection, batch add, duplicates, custom editor back/save, history/settings preservation.');
