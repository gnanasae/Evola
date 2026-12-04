import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/guard-react.mjs',`let s=[],i=0,effects=[];export function begin(){i=0}export function useState(v){const n=i++;if(!(n in s))s[n]=v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useEffect(f){const n=i++;if(!(n in s)){s[n]=true;effects.push(f())}}export function cleanup(){effects.forEach(f=>f?.())}`);
await build({entryPoints:['src/leave-guard.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/guard-test.js',plugins:[{name:'react-stub',setup(b){b.onResolve({filter:/^react$/},()=>({path:pathToFileURL(resolve('.test-build/guard-react.mjs')).href,external:true}))}}]});
globalThis.window=new EventTarget();const {useLeaveGuard,requestLeave}=await import('../.test-build/guard-test.js');const {begin,cleanup}=await import('../.test-build/guard-react.mjs');let left=0;function render(dirty){begin();return useLeaveGuard(dirty)}
let guard=render(false);requestLeave(()=>left++);assert.equal(left,1);guard=render(true);requestLeave(()=>left++);assert.equal(left,1);guard=render(true);assert.ok(guard.confirming);guard.cancel();guard=render(true);assert.equal(guard.confirming,false);requestLeave(()=>left++);guard=render(true);guard.discard();assert.equal(left,2);guard=render(true);guard.bypass(()=>requestLeave(()=>left++));assert.equal(left,3);cleanup();console.log('Unsaved navigation guard, cancel, discard and save bypass checks passed');
