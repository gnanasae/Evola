import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/challenge-progress-react.mjs',`let s=[],i=0;export function begin(){i=0}export function reset(){s=[];i=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useEffect(){}`);
await writeFile('.test-build/challenge-progress-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/challenge-progress-store.mjs',`export const app={data:{habits:[],challenges:[],settings:{weekStart:'monday'}},today:new Date(2026,11,6,12)};export function useApp(){return app}`);
await writeFile('.test-build/challenge-progress-ui.mjs',`export const FixedPageHeader='FixedPageHeader',Icon='Icon'`);
const map={react:'challenge-progress-react.mjs','react/jsx-runtime':'challenge-progress-jsx.mjs','./store':'challenge-progress-store.mjs','./ui':'challenge-progress-ui.mjs'};
await build({entryPoints:['src/ChallengeProgress.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/challenge-progress-view.js',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/ui)$/},a=>({path:pathToFileURL(resolve('.test-build',map[a.path])).href,external:true}))}}]});
const {ChallengeProgress}=await import('../.test-build/challenge-progress-view.js'),{begin,reset}=await import('../.test-build/challenge-progress-react.mjs'),{app}=await import('../.test-build/challenge-progress-store.mjs');
function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}
function render(){begin();return nodes(ChallengeProgress())}
function control(tree,label){const item=tree.find(n=>n.type==='button'&&n.props['aria-label']===label);assert.ok(item,label);return item}
let tree=render();assert.ok(tree.some(n=>n.props?.children==='No challenges in this period.'));assert.ok(!tree.some(n=>n.props?.className==='challenge-status-guide'));assert.equal(control(tree,'Next week').props.disabled,true);assert.equal(control(tree,'Return challenge progress to today').props.disabled,true);
control(tree,'Previous week').props.onClick();tree=render();assert.equal(control(tree,'Next week').props.disabled,false);assert.equal(control(tree,'Return challenge progress to today').props.disabled,false);control(tree,'Return challenge progress to today').props.onClick();tree=render();assert.equal(control(tree,'Next week').props.disabled,true);
app.today=new Date(2026,10,29,12);tree=render();assert.equal(control(tree,'Next week').props.disabled,true,'A future period cannot navigate farther forward');assert.equal(control(tree,'Return challenge progress to today').props.disabled,false,'Today remains available if the device date moves backwards');app.today=new Date(2026,11,6,12);
app.data.challenges=[{id:'one',name:'Walk',start:'2026-12-01',days:7,goal:3,checkins:[]}];reset();tree=render();assert.ok(tree.some(n=>n.props?.className==='challenge-status-guide'));assert.ok(!tree.some(n=>n.props?.children==='No challenges in this period.'),'A scheduled challenge with zero check-ins is still shown');
console.log('Challenge progress empty state, scheduled zero, period navigation and today controls passed');
