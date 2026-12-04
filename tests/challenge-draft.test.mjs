import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/challenge-react.mjs',`let state=[],cursor=0;export function begin(){cursor=0}export function useState(initial){const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return [state[i],v=>state[i]=typeof v==='function'?v(state[i]):v]}export function useRef(initial){const i=cursor++;if(!(i in state))state[i]={current:initial};return state[i]}export function useEffect(){}`);
await writeFile('.test-build/challenge-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/challenge-store.mjs',`const app={data:{challenges:[],settings:{}},today:new Date(2026,11,4,12),dayKey:'2026-12-04',announce(){},update(fn){app.data=fn(app.data)}};export function useApp(){return app}export {app}`);
await writeFile('.test-build/challenge-ui.mjs',`export const ConfirmDialog='ConfirmDialog',FixedPageHeader='FixedPageHeader',Icon='Icon'`);
const map={react:'challenge-react.mjs','react/jsx-runtime':'challenge-jsx.mjs','./store':'challenge-store.mjs','./ui':'challenge-ui.mjs'};
await build({entryPoints:['src/Challenges.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/challenge-test.js',plugins:[{name:'test-stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/ui)$/},a=>({path:pathToFileURL(resolve('.test-build',map[a.path])).href,external:true}));b.onLoad({filter:/\.css$/},()=>({contents:'',loader:'css'}));}}]});
const {Challenges}=await import('../.test-build/challenge-test.js');
const {begin}=await import('../.test-build/challenge-react.mjs');
function render(){begin();return Challenges({active:true,onExit(){}})}
function nodes(node){if(!node||typeof node!=='object')return [];const children=node.props?.children;return [node,...(Array.isArray(children)?children.flatMap(nodes):nodes(children))]}
function find(tree,predicate){const result=nodes(tree).find(predicate);assert.ok(result,'Required control is present');return result;}
let tree=render();find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.onChange({target:{value:'Read'}});tree=render();
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-row challenge-goal-choice').props.onClick();tree=render();
find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.onChange({target:{value:''}});tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.value,'','Clearing duration stays empty');
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Goal in days').props.value,'7','Clearing duration does not change the custom goal');
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();assert.match(find(tree,n=>n.props.role==='alert').props.children,/goal within/i);
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();
let confirm=find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?');confirm.props.onCancel();tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.value,'Read','Cancelling discard keeps draft');
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
assert.equal(nodes(tree).some(n=>n.type==='input'&&n.props.id==='challenge-name'),false,'Confirming discard closes the draft');
console.log('Challenge draft editing and discard checks passed');
