import assert from 'node:assert/strict';
import {waitForStartupFont} from '../src/startup-font.js';
let finish;let ready=false;
const pending=waitForStartupFont({load:()=>new Promise(resolve=>{finish=resolve})},1000).then(()=>{ready=true});
await Promise.resolve();assert.equal(ready,false);finish([]);await pending;assert.equal(ready,true);
await waitForStartupFont({load:()=>Promise.reject(Error('offline'))},100);
await waitForStartupFont({load:()=>new Promise(()=>{})},10);
await waitForStartupFont(undefined);
console.log('Startup font readiness, error and timeout checks passed');
