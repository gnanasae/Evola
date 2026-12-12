import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/choice-react.mjs',`let s=[],i=0;export function begin(){i=0}export function reset(){s=[];i=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){i++;return {current:v}}export function useEffect(){}export function useLayoutEffect(){}export function createContext(){return {}}export function useContext(){}export function useMemo(f){return f()}export function useCallback(f){return f}`);
await writeFile('.test-build/choice-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/choice-sheet.mjs',`export const SettingsSheet='SettingsSheet'`);
await writeFile('.test-build/choice-ui.mjs',`export const ConfirmDialog='ConfirmDialog',Icon='Icon',PageHeader='PageHeader',Switch='Switch'`);
const m={react:'choice-react.mjs','react/jsx-runtime':'choice-jsx.mjs','./SettingsSheet':'choice-sheet.mjs','./ui':'choice-ui.mjs'};
await build({entryPoints:['src/Settings.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/choice-test.js',packages:'external',plugins:[{name:'stub',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/SettingsSheet|\.\/ui)$/},a=>({path:pathToFileURL(resolve('.test-build',m[a.path])).href,external:true}))}}]});
const {ChoiceSheet}=await import('../.test-build/choice-test.js');const {begin,reset}=await import('../.test-build/choice-react.mjs');
let applied=[],closed=0;let sheet={label:'Icon style',value:'outline',options:[{value:'outline',name:'Clean outline'},{value:'duotone',name:'Soft duotone'}],select:v=>applied.push(v)};
function nodes(n){if(!n||typeof n!=='object')return [];const c=n.props?.children;return [n,...(Array.isArray(c)?c.flatMap(nodes):nodes(c))]}
function render(appIcon='sprout'){begin();const root=ChoiceSheet({sheet,appIcon,onClose:()=>closed++});const list=nodes(root);const shell=list.find(x=>x.type==='SettingsSheet');return {root,shell,content:nodes(shell.props.children(()=>{}))};}
let r=render();assert.equal(r.content.filter(x=>x.type==='Icon'&&x.props.name==='🌱').length,2);assert.equal(render('sunrise').content.filter(x=>x.type==='Icon'&&x.props.name==='🌅').length,2);assert.equal(r.shell.props.beforeClose(),true);let options=r.content.filter(x=>x.type==='button');assert.equal(options.filter(x=>x.props['aria-pressed']===true).length,1);options.find(x=>x.props['aria-pressed']===false).props.onClick();
r=render();assert.equal(r.content.filter(x=>x.type==='button'&&x.props['aria-pressed']===true).length,1);assert.equal(r.content.filter(x=>x.type==='button'&&x.props['aria-pressed']===false).length,1);assert.deepEqual(applied,[]);assert.equal(closed,0);assert.equal(r.shell.props.beforeClose(),false);r=render();let confirmation=nodes(r.root).find(x=>x.type==='ConfirmDialog');assert.ok(confirmation);confirmation.props.onCancel();r=render();assert.ok(!nodes(r.root).some(x=>x.type==='ConfirmDialog'));r.content.find(x=>x.type==='button'&&x.props.children==='Save changes').props.onClick();assert.deepEqual(applied,['duotone']);assert.equal(closed,1);r=render();assert.equal(r.shell.props.beforeClose(),false);r=render();nodes(r.root).find(x=>x.type==='ConfirmDialog').props.onConfirm();assert.equal(closed,2);assert.deepEqual(applied,['duotone']);
console.log('Settings selection, unsaved close, discard cancellation and save checks passed');

const css=await readFile('src/premium-refinements.css','utf8');assert.match(css,/settings-sheet-options button\[aria-pressed=true\]\{[^}]*box-shadow:inset/,'Selection border must persist independently of keyboard focus');

// Exercise the new appearance choices in both directions, including cancellation.
for(const [label,first,second] of [['Display mode','light','dark'],['Highlight style','soft','solid']]){
 for(const [current,next] of [[first,second],[second,first]]){
  reset();applied=[];closed=0;sheet={label,value:current,options:[{value:first,name:first},{value:second,name:second}],select:v=>applied.push(v)};
  let view=render();let choices=view.content.filter(x=>x.type==='button'&&typeof x.props['aria-pressed']==='boolean');
  assert.equal(choices[current===first?0:1].props['aria-pressed'],true);
  choices.find(x=>!x.props['aria-pressed']).props.onClick();view=render();assert.deepEqual(applied,[],`${label} remains a draft`);assert.equal(view.shell.props.beforeClose(),false);
  view=render();nodes(view.root).find(x=>x.type==='ConfirmDialog').props.onCancel();view=render();
  view.content.find(x=>x.type==='button'&&x.props.children==='Save changes').props.onClick();assert.deepEqual(applied,[next]);assert.equal(closed,1);
 }
}
console.log('Light, dark, soft and solid selections save only on confirmation in both directions');
