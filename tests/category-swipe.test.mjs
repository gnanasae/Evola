import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/category-react.mjs',`export const effects=[];export const useRef=v=>({current:v});export const useState=v=>[v,()=>{}];export const useEffect=f=>effects.push(f);`);
await build({stdin:{contents:`export {useSwipe,useBackSwipe} from './src/hooks';export {effects} from './.test-build/category-react.mjs';`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',outfile:'.test-build/category-test.js',alias:{react:resolve('.test-build/category-react.mjs')}});
const {useSwipe,useBackSwipe,effects}=await import('../.test-build/category-test.js');
class Surface{listeners=new Map();listenerOptions=new Map();addEventListener(t,f,options){this.listenerOptions.set(f,options);this.listeners.set(t,[...this.listeners.get(t)??[],f])}removeEventListener(t,f){this.listeners.set(t,(this.listeners.get(t)??[]).filter(x=>x!==f))}emit(t,e){for(const f of this.listeners.get(t)??[])f(e)}querySelector(){return null}closest(selector){if(selector==='.add-library'||selector==='.welcome-panel')return this;return null}matches(){return false}}
globalThis.Element=Surface;globalThis.document=new Surface();globalThis.window=new Surface();
const target=new Surface();let category=1,back=0;
useSwipe(true,d=>category=Math.max(0,Math.min(2,category+d)),'.add-library');useBackSwipe(true,()=>back++,true);
const clean=effects.splice(0).map(f=>f());
function event(x,y=200){return {button:0,isPrimary:true,pointerId:1,pointerType:'touch',target,clientX:x,clientY:y,defaultPrevented:false,cancelable:true,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){}}}
function swipe(x1,x2,y2=200){document.emit('pointerdown',event(x1));document.emit('pointermove',event(x2,y2));document.emit('pointerup',event(x2,y2))}
swipe(240,100);assert.equal(category,2,'Left swipe advances category');assert.equal(back,0);
swipe(100,240);assert.equal(category,1,'Center right swipe returns category instead of Back');assert.equal(back,0);
swipe(10,180);assert.equal(back,1,'Left-edge right swipe goes Back');assert.equal(category,1,'Edge swipe never switches category');
swipe(10,180,400);assert.equal(back,1,'Vertical edge motion is scrolling, not Back');
swipe(200,200,400);assert.equal(category,1,'Vertical content scroll keeps category');
swipe(100,240);swipe(100,240);assert.equal(category,0,'No wrap at first category');assert.equal(back,1,'First category does not exit on center swipe');
clean.forEach(f=>f());useBackSwipe(true,()=>back++);const cleanup=effects.pop()();swipe(100,240);assert.equal(back,2,'Other dedicated pages retain full-screen Back');cleanup();
category=1;back=0;useSwipe(true,d=>category=Math.max(0,Math.min(2,category+d)),'.welcome-panel');useBackSwipe(true,()=>back++,true,'.welcome-panel');const welcomeClean=effects.splice(0).map(f=>f());swipe(240,100);swipe(100,240);assert.equal(category,1,'Welcome supports both category directions');assert.equal(back,0);swipe(10,180);assert.equal(back,1,'Welcome edge swipe returns to its introduction');assert.equal(category,1);welcomeClean.forEach(f=>f());
console.log('Category/back gesture integration passed: both category directions, edge priority, vertical scrolling, boundaries and other-page Back.');
const phases=[];let transitions=0;useSwipe(true,()=>transitions++,'.add-library',(dx,phase)=>phases.push({dx,phase}));const motionClean=effects.pop()();swipe(240,100);assert.ok(phases.some(p=>p.phase==='move'&&p.dx===-140),'Horizontal swipe reports movement before release');assert.equal(phases.at(-1).phase,'end');assert.equal(transitions,1);swipe(200,200,400);assert.equal(phases.at(-1).phase,'cancel','Vertical scrolling resets swipe feedback');assert.equal(transitions,1);document.emit('pointerdown',event(200));document.emit('pointermove',event(160));document.emit('pointercancel',event(160));assert.equal(phases.at(-1).phase,'cancel');motionClean();

// Progress dates and bars accept page swipes; controls and vertical scrolling retain their roles.
target.closest=selector=>selector==='.page-stage'||selector==='button'||selector==='.dashboard-bar,.date,.calendar-month-nav button,.calendar-current,.detailhead,.settings-link,.settings-icon-choices button'?target:null;
let pageChanges=0;const pagePhases=[];
useSwipe(true,()=>pageChanges++,'.page-stage',(dx,phase)=>pagePhases.push({dx,phase}));const pointerPageClean=effects.pop()();
swipe(100,240);assert.equal(pageChanges,1,'Swipe starting on a chart/date button navigates');assert.equal(pagePhases.at(-1).phase,'commit','Accepted page gesture does not bounce back first');
swipe(100,102,350);assert.equal(pageChanges,1);pointerPageClean();
globalThis.TouchEvent=class {};
useSwipe(true,()=>pageChanges++,'.page-stage',(dx,phase)=>pagePhases.push({dx,phase}));const touchPageClean=effects.pop()();
function touch(type,x,y=200){const point={identifier:7,clientX:x,clientY:y};const e={target,touches:type==='touchend'?[]:[point],changedTouches:[point],cancelable:true,defaultPrevented:false,preventDefault(){this.defaultPrevented=true}};document.emit(type,e);return e;}
touch('touchstart',100);document.emit('pointercancel',event(100));touch('touchmove',245);const touchRelease=touch('touchend',245);assert.equal(pageChanges,2,'Native touch survives browser pointer cancellation');assert.ok(touchRelease.defaultPrevented,'Swiping a calendar date cannot also select it');
touch('touchstart',100);const vertical=touch('touchmove',104,360);touch('touchend',104,360);assert.ok(!vertical.defaultPrevented,'Native vertical scrolling remains unblocked');assert.equal(pageChanges,2);
touch('touchstart',220);touch('touchmove',70);touch('touchend',70);assert.equal(pageChanges,3,'Both main-page directions work with native touch');
target.closest=selector=>selector==='.page-stage'||selector==='button'?target:null;
touch('touchstart',100);touch('touchmove',245);touch('touchend',245);assert.equal(pageChanges,3,'Other button controls are not swipe surfaces');
// Month title, month arrows, Today and details share the same calendar swipe policy.
for(const control of ['month title','month arrow','Today','day details']){
 target.closest=selector=>selector==='.page-stage'||selector==='button'||selector==='.dashboard-bar,.date,.calendar-month-nav button,.calendar-current,.detailhead,.settings-link,.settings-icon-choices button'?target:null;
 const before=pageChanges;
 touch('touchstart',80);touch('touchmove',230);const release=touch('touchend',230);
 assert.equal(pageChanges,before+1,control+' permits horizontal navigation');assert.ok(release.defaultPrevented,control+' does not activate after swipe');
 touch('touchstart',100);touch('touchmove',102,360);touch('touchend',102,360);assert.equal(pageChanges,before+1,control+' preserves vertical scrolling');
 touch('touchstart',100);const tap=touch('touchend',100);assert.equal(tap.defaultPrevented,false,control+' retains normal taps');
}
touchPageClean();delete globalThis.TouchEvent;
console.log('Main page swipes passed: chart/date starts, commit feedback, native touch, cancellation, tap suppression and vertical scrolling.');

// Settings rows are swipe surfaces, but a sheet and a vertical scroll are not.
globalThis.TouchEvent=class {};
target.closest=selector=>selector==='.page-stage'||selector==='button'||selector==='.dashboard-bar,.date,.calendar-month-nav button,.calendar-current,.detailhead,.settings-link,.settings-icon-choices button'?target:null;
let mainIndex=2;
useSwipe(true,d=>{mainIndex=Math.max(0,Math.min(2,mainIndex+d));},'.page-stage');const settingsClean=effects.pop()();
assert.ok(document.listeners.get('touchmove').every(fn=>document.listenerOptions.get(fn)?.passive===true),'Main-page swipe observation does not block native vertical momentum');
touch('touchstart',80);touch('touchmove',240);touch('touchend',240);assert.equal(mainIndex,1,'Settings right swipe returns to Progress');
touch('touchstart',80);touch('touchmove',240);touch('touchend',240);assert.equal(mainIndex,0,'Progress right swipe returns to Home');
touch('touchstart',240);touch('touchmove',80);touch('touchend',80);assert.equal(mainIndex,1);
touch('touchstart',240);touch('touchmove',80);touch('touchend',80);assert.equal(mainIndex,2,'Progress left swipe opens Settings');
const footerTarget=new Surface();footerTarget.closest=selector=>selector==='.bottom-navigation'?footerTarget:null;
const footerTap={target:footerTarget,defaultPrevented:false,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){}};document.emit('click',footerTap);assert.equal(footerTap.defaultPrevented,false,'A deliberate footer tap works immediately after a swipe');
const syntheticTap={...footerTap,target,defaultPrevented:false};document.emit('click',syntheticTap);assert.equal(syntheticTap.defaultPrevented,true,'Synthetic content clicks remain suppressed');
touch('touchstart',80);touch('touchmove',82,400);touch('touchend',82,400);assert.equal(mainIndex,2,'Vertical Settings scroll never switches tabs');
document.querySelector=selector=>selector==='dialog[open]'?{}:null;
touch('touchstart',80);touch('touchmove',240);touch('touchend',240);assert.equal(mainIndex,2,'Open bottom sheets block page switching');
document.querySelector=()=>null;settingsClean();delete globalThis.TouchEvent;
console.log('Three-page navigation passed: Settings row touch starts, Home/Progress/Settings order, vertical scrolling and sheet exclusion.');
