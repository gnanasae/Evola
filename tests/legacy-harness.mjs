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


export {app};
