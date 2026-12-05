import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/gesture-react-dom.mjs',`export function flushSync(fn){fn()}`);
await writeFile('.test-build/gesture-react.mjs',`export const effects=[];export function useRef(value){return {current:value}}export function useState(value){return [value,()=>{}]}export function useEffect(effect){effects.push(effect)}`);
// Run the actual hook in a deterministic event/timer harness, without a browser.
// Expose effect registration through the same bundled shim.
await build({stdin:{contents:`export {useHomeActivityGesture} from './src/useHomeActivityGesture';export {homeDropLayout} from './src/homeDropLayout';export {effects} from './.test-build/gesture-react.mjs';`,resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.test-build/home-gesture.js',alias:{react:resolve('.test-build/gesture-react.mjs'),'react-dom':resolve('.test-build/gesture-react-dom.mjs')}});
const {useHomeActivityGesture,homeDropLayout,effects}=await import('../.test-build/home-gesture.js');
let cases=0;
for(const heights of [[50,50,50,50,50],[50,90,62,110,54]]){
 let top=100;const boxes=heights.map((height,i)=>{const box={id:i+1,top,bottom:top+height,left:0,right:300};top+=height+10;return box});
 for(let from=0;from<boxes.length;from++)for(let to=0;to<boxes.length;to++)for(const scroll of [0,60])for(const grab of [5,heights[from]/2,heights[from]-5]){
  const center=(boxes[to].top+boxes[to].bottom)/2,pointer=center-scroll;
  if(pointer+scroll<boxes[0].top||pointer+scroll>boxes.at(-1).bottom)continue;
  const result=homeDropLayout(boxes,boxes[from].id,100,pointer,grab,scroll);
  if(from===to){assert.equal(result.targetId,boxes[from].id,'Original slot remains a visible drop target');assert.ok(result.shifts.every(s=>s.offset===0),'Original slot does not shift peers');assert.equal(result.markerY,boxes[from].top-5-scroll,'Original slot uses the same gap marker');continue;}
  assert.equal(result.targetId,boxes[to].id,'Finger position gives the same destination for every grab position');
  const final=[...boxes],active=final.splice(from,1)[0];final.splice(to,0,active);let y=100;
  for(const box of final){if(box===active)assert.equal(result.markerY,y-5-scroll,'Gap always marks the start of the final slot');else assert.equal(result.shifts.find(s=>s.id===box.id).offset,y-box.top,'Live movement matches final order for mixed heights');y+=heights[box.id-1]+10;}
  cases++;
 }
 assert.equal(homeDropLayout(boxes,1,-1,150,25),null,'Outside horizontal bounds cancels');
 assert.equal(homeDropLayout(boxes,1,100,boxes.at(-1).bottom+30,25)?.targetId,boxes.at(-1).id,'Below the list selects the last slot');
 assert.equal(homeDropLayout(boxes,boxes.at(-1).id,100,boxes[0].top-30,25)?.targetId,boxes[0].id,'Above the list selects the first slot');
}
console.log(`Drop layout matrix passed: ${cases} destinations across equal/mixed heights, grip offsets, scrolling, first/middle/last cards.`);
class Surface{
 listeners=new Map();listenerOptions=new Map();style={transform:'',setProperty(name,value){this[name]=value},removeProperty(name){delete this[name]}};dataset={};scrollTop=0;
 classes=new Set();classList={add:(...vs)=>vs.forEach(v=>this.classes.add(v)),remove:(...vs)=>vs.forEach(v=>this.classes.delete(v)),toggle:(v,on)=>on?this.classes.add(v):this.classes.delete(v)};
 addEventListener(type,fn,options){this.listenerOptions.set(fn,options);const all=this.listeners.get(type)??[];all.push(fn);this.listeners.set(type,all)}
 removeEventListener(type,fn){this.listeners.set(type,(this.listeners.get(type)??[]).filter(f=>f!==fn))}
 emit(type,event={}){for(const fn of [...this.listeners.get(type)??[]])fn(event)}
 setPointerCapture(){}getBoundingClientRect(){this.rectReads=(this.rectReads??0)+1;const r=this.rect??{top:0,bottom:600};const offset=Number(this.style.transform.match(/translateY\(([-\d.]+)px\)/)?.[1]??0);return {...r,top:r.top+offset,bottom:r.bottom+offset}}
 scrollBy({top}){this.scrollTop+=top}
 closest(selector){if(selector==='.page-stage')return stage;if(selector==='.today-list')return list;if(selector==='.home-checkin')return this===button?button:null;return null}
 querySelectorAll(selector){if(selector.includes('home-drop-target'))return rows.filter(r=>r.classes.has('home-drop-target'));return selector===':scope > .home-selectable-row > [data-activity-id]'?rows:[]}
}
const stage=new Surface(),list=new Surface(),row=new Surface(),other=new Surface(),button=new Surface(),rows=[row,other];
row.dataset.activityId='1';other.dataset.activityId='2';row.rect={top:100,bottom:160,left:0,right:300};other.rect={top:170,bottom:230,left:0,right:300};
const saved={setTimeout,clearTimeout,DateNow:Date.now};let clock=0,id=0;const tasks=new Map();
globalThis.Element=Surface;globalThis.document=new Surface();globalThis.window=new Surface();globalThis.matchMedia=()=>({matches:false});
globalThis.setTimeout=(fn,delay=0)=>{const key=++id;tasks.set(key,{fn,at:clock+delay});return key};globalThis.clearTimeout=key=>tasks.delete(key);
globalThis.requestAnimationFrame=fn=>setTimeout(fn,16);globalThis.cancelAnimationFrame=clearTimeout;Date.now=()=>clock;
const advance=ms=>{const end=clock+ms;while(true){const next=[...tasks].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;clock=next[1].at;tasks.delete(next[0]);next[1].fn()}clock=end};
const menus=[],moves=[];const gesture=useHomeActivityGesture({current:row},{enabled:true,onMenu:v=>menus.push(v),onMove:id=>moves.push(id)});const cleanup=effects.pop()();
const event=(y,type='touch')=>({pointerId:1,isPrimary:true,button:0,clientX:50,clientY:y,pointerType:type,target:button,preventDefault(){}});
row.emit('pointerdown',event(130));advance(560);assert.equal(menus.at(-1),true,'First hold opens actions');advance(600);assert.equal(menus.at(-1),true,'Actions remain visible during a continued hold');advance(250);assert.equal(menus.at(-1),false,'Longer hold closes actions for drag');
advance(20);assert.ok(list.classes.has('home-is-dropping'),'Original slot shows the insertion marker immediately');assert.equal(list.style['--home-drop-y'],'95px','Original slot marker appears at the original gap');document.emit('pointermove',event(195));advance(20);assert.ok(other.classes.has('home-drop-target'),'Drag identifies the drop row');assert.ok(list.classes.has('home-is-dropping'),'Visible insertion marker is enabled');assert.equal(other.style.transform,'translateY(-70px)','Other card moves aside while dragging');assert.equal(list.style['--home-drop-y'],'165px','Marker stays in the newly opened gap');advance(100);assert.ok(other.classes.has('home-drop-target'),'Animated card does not cause target oscillation');document.emit('pointerup',event(195));assert.deepEqual(moves,[2]);assert.equal(gesture.suppress.current,true,'Drop cannot complete the activity');assert.equal(row.style.transform,'');assert.equal(other.style.transform,'','Drop removes peer transforms');assert.ok(!list.classes.has('home-is-dropping'),'Drop clears marker');
row.emit('pointerdown',event(130));advance(1410);document.emit('pointermove',event(195));advance(20);document.emit('pointermove',event(130));advance(20);assert.ok(list.classes.has('home-is-dropping'),'Original slot reappears after moving away');assert.equal(list.style['--home-drop-y'],'95px','Returning to the origin marks the original gap');document.emit('pointerup',event(130));assert.deepEqual(moves,[2],'Returning to the original slot does not announce a move');
row.emit('pointerdown',event(130));advance(1410);document.emit('pointermove',event(195));advance(20);document.emit('pointermove',event(130));document.emit('pointerup',event(130));assert.deepEqual(moves,[2],'Release before the next frame uses the final position, including a return to the first slot');
row.emit('pointerdown',event(130));advance(100);document.emit('pointermove',event(95));assert.equal(stage.scrollTop,35,'Early touch movement scrolls');advance(1200);assert.equal(menus.at(-1),false,'Scrolling does not activate a hold');document.emit('pointerup',event(95));assert.deepEqual(moves,[2]);
row.emit('pointerdown',event(130));advance(1200);document.emit('pointercancel');document.emit('pointerup',event(195));assert.deepEqual(moves,[2],'Cancelled drag never reorders');assert.equal(row.style.transform,'');
row.emit('pointerdown',event(130));advance(1200);document.emit('pointerup',{...event(195),clientX:500});assert.deepEqual(moves,[2],'Dropping outside the list never reorders');
row.emit('pointerdown',event(130));advance(560);const scrollBefore=stage.scrollTop;document.emit('pointermove',event(195));advance(20);assert.equal(stage.scrollTop,scrollBefore,'Moving after menu hold starts drag, not scrolling');assert.ok(other.classes.has('home-drop-target'));document.emit('pointerup',event(195));assert.deepEqual(moves,[2,2],'Drag works immediately after menu appears');
row.emit('pointerdown',event(130));advance(1200);document.emit('pointermove',event(175));advance(20);assert.ok(other.classes.has('home-drop-target'),'Gap targets the nearest row');document.emit('pointerup',event(175));assert.deepEqual(moves,[2,2,2],'Drop in gap commits the highlighted target');
row.emit('pointerdown',event(130));advance(1200);document.emit('pointermove',event(300));document.emit('pointerup',event(300));assert.deepEqual(moves,[2,2,2,2],'Below-list drop uses the final pointer position');moves.pop();
row.emit('pointerdown',event(130));let prevented=false;row.emit('touchmove',{touches:[{}],cancelable:true,preventDefault(){prevented=true}});assert.ok(prevented,'Owned touch prevents WebKit native panning');advance(1200);row.emit('touchmove',{touches:[{},{}],cancelable:true,preventDefault(){}});document.emit('pointerup',event(195));assert.deepEqual(moves,[2,2,2],'Second finger safely cancels the drag');assert.ok(!list.classes.has('home-is-dropping'));
rows.reverse();row.rect={top:170,bottom:230,left:0,right:300};other.rect={top:100,bottom:160,left:0,right:300};row.emit('pointerdown',event(200));advance(1200);document.emit('pointermove',event(130));advance(40);assert.equal(other.style.transform,'translateY(70px)','Moving up pushes the preceding card down');assert.equal(list.style['--home-drop-y'],'95px','Upward drop also uses the leading gap');advance(100);assert.ok(other.classes.has('home-drop-target'),'Upward target stays stable');document.emit('pointerup',event(130));assert.deepEqual(moves,[2,2,2,2]);assert.equal(other.style.transform,'');
// A quick upward release must use the finger position even before another frame.
row.emit('pointerdown',event(200));advance(560);document.emit('pointermove',event(130));document.emit('pointerup',event(130));assert.deepEqual(moves,[2,2,2,2,2],'Fast release above the first row commits the top target');
// Small finger movements within the first slot must not make the target oscillate.
row.emit('pointerdown',event(200));advance(560);document.emit('pointermove',event(130));advance(20);
for(const y of [128,132,129,131,130]){document.emit('pointermove',event(y));advance(20);assert.ok(other.classes.has('home-drop-target'),'Top target stays stable while the finger jitters');assert.equal(list.style['--home-drop-y'],'95px');}
document.emit('pointerup',event(130));assert.deepEqual(moves,[2,2,2,2,2,2]);
cleanup();
// A selection or page change can disable gestures while a hold is in progress.
const guardedMenus=[],guardedMoves=[],guardedOptions={enabled:true,onMenu:value=>guardedMenus.push(value),onMove:target=>guardedMoves.push(target)};
useHomeActivityGesture({current:row},guardedOptions);const cleanGuarded=effects.pop()();
row.emit('pointerdown',event(200));guardedOptions.enabled=false;advance(600);
assert.ok(!guardedMenus.includes(true),'Disabling a hold prevents its action menu from opening');
guardedOptions.enabled=true;row.emit('pointerdown',event(200));advance(560);assert.equal(guardedMenus.at(-1),true);
guardedOptions.enabled=false;document.emit('pointermove',event(130));document.emit('pointerup',event(130));
assert.deepEqual(guardedMoves,[],'Disabling after a menu hold prevents accidental dragging');cleanGuarded();
// Dropping near the first row commits layout and starts the settle animation
// in the same event, rather than flashing the untransformed old position.
let settleFrames;row.isConnected=true;row.animate=(keyframes)=>{settleFrames=keyframes;return {cancel(){}}};stage.scrollTop=0;
useHomeActivityGesture({current:row},{enabled:true,onMenu:()=>{},onMove:target=>{assert.equal(target,2);row.rect={top:100,bottom:160,left:0,right:300};}});const cleanSettle=effects.pop()();
row.emit('pointerdown',event(200));advance(560);document.emit('pointermove',event(145));advance(20);document.emit('pointerup',event(145));assert.deepEqual(settleFrames,[{transform:'translateY(15px)'},{transform:'translateY(0)'}],'Settle animation starts synchronously from the released position');cleanSettle();delete row.isConnected;delete row.animate;row.rect={top:170,bottom:230,left:0,right:300};
// Modern mobile browsers use native Touch Events: early motion must stay scrollable.
globalThis.TouchEvent=class {};
const touchMoves=[];const touchGesture=useHomeActivityGesture({current:row},{enabled:true,onMenu:v=>menus.push(v),onMove:id=>touchMoves.push(id)});const cleanTouch=effects.pop()();
assert.ok(row.listeners.get('touchmove').every(fn=>row.listenerOptions.get(fn)?.passive===false),'The touch observer can claim only a deliberate held drag');
const touch=(y)=>({identifier:7,clientX:50,clientY:y});
const touchEvent=y=>({target:button,touches:[touch(y)],changedTouches:[touch(y)],cancelable:true,prevented:false,preventDefault(){this.prevented=true}});
const readsBeforeScroll=rows.reduce((sum,r)=>sum+(r.rectReads??0),0);
row.emit('touchstart',touchEvent(200));assert.equal(rows.reduce((sum,r)=>sum+(r.rectReads??0),0),readsBeforeScroll,'Touch start never measures activity geometry');assert.ok(row.classes.has('home-touch-contact'),'Touch immediately suppresses press tint');advance(50);const scrollMove=touchEvent(160);row.emit('touchmove',scrollMove);assert.equal(scrollMove.prevented,false,'Early movement keeps native scrolling and momentum');assert.equal(rows.reduce((sum,r)=>sum+(r.rectReads??0),0),readsBeforeScroll,'Ordinary scrolling performs no row layout measurements');advance(1200);assert.equal(menus.at(-1),false,'Scrolling never opens actions');assert.equal(touchGesture.suppress.current,true,'A scroll cannot complete an activity');assert.ok(row.classes.has('home-touch-contact'),'Tint stays suppressed throughout the scroll');document.emit('touchend',touchEvent(160));assert.ok(!row.classes.has('home-touch-contact'),'Finger release clears touch styling');
row.emit('touchstart',touchEvent(200));advance(50);const tapEnd=touchEvent(200);document.emit('touchend',tapEnd);assert.equal(tapEnd.prevented,false,'Quick tap keeps its native click');assert.equal(touchGesture.suppress.current,false);
row.emit('touchstart',touchEvent(200));advance(560);document.emit('pointercancel');const dragMove=touchEvent(130);row.emit('touchmove',dragMove);assert.equal(dragMove.prevented,true,'Held drag takes ownership only after the hold');advance(40);assert.equal(other.style.transform,'translateY(70px)');const dragEnd=touchEvent(130);document.emit('touchend',dragEnd);assert.deepEqual(touchMoves,[2],'Touch drag reorders even if its pointer sequence was cancelled');assert.equal(dragEnd.prevented,true,'Drag release cannot create a completion click');assert.equal(other.style.transform,'');assert.ok(row.listeners.get('touchmove').every(fn=>row.listenerOptions.get(fn)?.passive===false),'The touch listener remains ready for the next deliberate drag');
row.emit('touchstart',touchEvent(200));advance(1200);document.emit('touchcancel');document.emit('touchend',touchEvent(130));assert.deepEqual(touchMoves,[2],'Cancelled native touch cannot reorder');
row.emit('touchstart',touchEvent(200));advance(560);row.emit('touchmove',touchEvent(130));document.emit('touchend',touchEvent(130));assert.deepEqual(touchMoves,[2,2],'Fast native touch release commits the top target before a paint');
cleanTouch();delete globalThis.TouchEvent;globalThis.setTimeout=saved.setTimeout;globalThis.clearTimeout=saved.clearTimeout;Date.now=saved.DateNow;
console.log('Home gesture integration passed: menu hold, extended hold, drop target, reorder, scroll, click suppression and cancellation.');
