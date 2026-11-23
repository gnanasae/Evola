import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/homeScrollSettle.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/home-scroll-settle.js'});
const {homeGapTarget}=await import('../.test-build/home-scroll-settle.js');
assert.equal(homeGapTarget(0,1000,600,[{top:580,bottom:640}]),null,'Never move the initial top stop');
assert.equal(homeGapTarget(1000,1000,600,[{top:580,bottom:640}]),null,'Never pull away from the final bottom stop');
assert.equal(homeGapTarget(100,1000,600,[{top:590,bottom:650}]),88,'Move the next card entirely below the viewport');
assert.equal(homeGapTarget(100,1000,600,[{top:550,bottom:620}]),126,'Bring the nearer card bottom into view with a six-pixel gap');
assert.equal(homeGapTarget(100,1000,600,[{top:530,bottom:594}]),null,'Already in the gap stays exactly where it is');
assert.equal(homeGapTarget(100,1000,600,[]),null);
let cases=0;
for(const height of [48,56,64,72,96,128])for(let clipped=2;clipped<height-1;clipped+=2){
 const row={top:600-clipped,bottom:600-clipped+height},result=homeGapTarget(500,2000,600,[row]);
 if(result!==null){const delta=result-500;assert.ok(Math.abs(delta)<=height+6);assert.ok(Math.abs(row.top-delta-602)<.01||Math.abs(row.bottom-delta-594)<.01,'Every correction ends in a gap, never inside a card');}
 cases++;
}
console.log(`Home scroll settling passed: ${cases} mixed-height boundaries, nearest gap, unchanged endpoints and no unnecessary movement.`);

// Exercise the actual hook: finger movement must never trigger alignment work.
await build({stdin:{contents:`export {useHomeScrollSettle} from './src/useHomeScrollSettle';export {effects} from './.test-build/gesture-react.mjs';`,resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.test-build/settle-hook.js',alias:{react:new URL('../.test-build/gesture-react.mjs',import.meta.url).pathname.replace(/^\/(\w:)/,'$1')}});
const {useHomeScrollSettle,effects}=await import('../.test-build/settle-hook.js');
class Surface{
 listeners=new Map();options=new Map();scrollTop=100;clientHeight=500;scrollHeight=1500;
 addEventListener(type,fn,options){this.listeners.set(type,[...this.listeners.get(type)??[],fn]);this.options.set(fn,options);}
 removeEventListener(type,fn){this.listeners.set(type,(this.listeners.get(type)??[]).filter(f=>f!==fn));}
 emit(type,event={}){for(const fn of this.listeners.get(type)??[])fn(event);}
 getBoundingClientRect(){return {bottom:600};}
 querySelector(){return null;}
 querySelectorAll(selector){this.lastSelector=selector;return [{getClientRects:()=>[{}],getBoundingClientRect:()=>({top:690-this.scrollTop,bottom:750-this.scrollTop})}];}
 scrollTo(value){corrections.push(value);this.scrollTop=value.top;this.emit('scroll');this.emit('scrollend');}
}
const stage=new Surface(),corrections=[],timers=new Map(),saved={setTimeout,clearTimeout};let serial=0,dialog=false;
globalThis.window=new Surface();globalThis.document={querySelector:()=>dialog?{}:null};globalThis.matchMedia=()=>({matches:false});
globalThis.setTimeout=fn=>{timers.set(++serial,fn);return serial;};globalThis.clearTimeout=id=>timers.delete(id);
const flush=()=>{const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn());};
useHomeScrollSettle({current:stage},true);const cleanup=effects.pop()();
stage.emit('scroll');flush();assert.equal(corrections.length,0,'Launch and route restoration never settle without user scrolling');
stage.emit('touchstart');stage.scrollTop=130;stage.emit('scroll');flush();assert.equal(corrections.length,0,'No correction while the finger is down');
stage.emit('touchend');flush();assert.equal(corrections.length,1);assert.equal(corrections[0].behavior,'smooth');assert.equal(corrections[0].top,156);flush();assert.equal(corrections.length,1,'Correction cannot trigger a settling loop');
stage.emit('touchstart');stage.emit('touchend');flush();assert.equal(corrections.length,1,'A tap never shifts the list');
stage.emit('touchstart');stage.emit('touchend');stage.scrollTop=130;stage.emit('scroll');flush();assert.equal(corrections.length,2,'A fast flick remains tracked when the first scroll event arrives after finger release');
stage.emit('wheel');stage.scrollTop=130;stage.emit('scroll');dialog=true;stage.emit('scrollend');flush();assert.equal(corrections.length,2,'Menus and dialogs keep ownership');dialog=false;
for(const type of ['touchstart','touchend','touchcancel','wheel','scroll'])assert.ok(stage.listeners.get(type).every(fn=>stage.options.get(fn)?.passive===true));
cleanup();useHomeScrollSettle({current:stage},true,'settings');const settingsCleanup=effects.pop()();stage.scrollTop=130;stage.emit('wheel');stage.emit('scroll');flush();assert.equal(corrections.at(-1).top,166,'Settings settles with its sixteen-pixel section gap');assert.equal(stage.lastSelector,'.settings-minimal>.settings-group','Settings uses section cards, not Home activity rows');settingsCleanup();
stage.onscrollend=null;useHomeScrollSettle({current:stage},true);const nativeCleanup=effects.pop()();const beforeNative=corrections.length;
stage.scrollTop=130;stage.emit('wheel');stage.emit('scroll');flush();assert.equal(corrections.length,beforeNative,'With native scrollend support, a timer cannot interrupt ongoing momentum');
stage.emit('scrollend');assert.equal(corrections.length,beforeNative+1,'The native scrollend signal performs the correction');flush();
const originalScrollTo=stage.scrollTo.bind(stage);let ignored=false;stage.scrollTo=value=>{if(!ignored){ignored=true;corrections.push(value);return;}originalScrollTo(value);};
stage.scrollTop=130;stage.emit('wheel');stage.emit('scroll');stage.emit('scrollend');assert.equal(stage.scrollTop,130,'Simulate iPhone ignoring the first position request');flush();assert.equal(stage.scrollTop,156,'A single verification retry completes an ignored iPhone adjustment');
ignored=false;stage.scrollTop=130;stage.emit('wheel');stage.emit('scroll');stage.emit('scrollend');const beforeNewGesture=corrections.length;stage.emit('touchstart');flush();assert.equal(corrections.length,beforeNewGesture,'A new gesture cancels pending correction retries');stage.emit('touchend');flush();
nativeCleanup();globalThis.setTimeout=saved.setTimeout;globalThis.clearTimeout=saved.clearTimeout;
console.log('Settling lifecycle passed: no work during touch, one smooth correction, no recursion, no tap movement and passive input.');
console.log('iPhone momentum regressions passed: native scrollend priority, bounded retry for ignored requests, and user interruption.');
