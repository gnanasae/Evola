import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/activity-menu-react.mjs',`let s=[],i=0;export const effects=[],layouts=[];export function begin(){i=0;effects.length=0;layouts.length=0}export function useRef(v){const n=i++;return s[n]??(s[n]={current:v})}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useEffect(f){effects.push(f)}export function useLayoutEffect(f){layouts.push(f)}`);
await writeFile('.test-build/activity-menu-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/activity-menu-store.mjs',`export const app={dayKey:'2026-12-05',data:{settings:{completionStyle:'strike',strikeStyle:'simple'},challenges:[]}};export function useApp(){return app}`);
await writeFile('.test-build/activity-menu-ui.mjs',`export const Icon='Icon',ConfirmDialog='ConfirmDialog'`);
await writeFile('.test-build/activity-menu-gesture.mjs',`export function useHomeActivityGesture(){return {dragging:false,suppress:{current:false}}}`);
await writeFile('.test-build/activity-menu-botanical.mjs',`export const BotanicalStrike='BotanicalStrike'`);
const map={react:'activity-menu-react.mjs','react/jsx-runtime':'activity-menu-jsx.mjs','./store':'activity-menu-store.mjs','./ui':'activity-menu-ui.mjs','./useHomeActivityGesture':'activity-menu-gesture.mjs','./BotanicalStrike':'activity-menu-botanical.mjs'};
await build({entryPoints:['src/SwipeActivity.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/activity-menu-test.js',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/ui|\.\/useHomeActivityGesture|\.\/BotanicalStrike)$/},a=>({path:pathToFileURL(resolve('.test-build',map[a.path])).href,external:true}))}}]});
const {SwipeActivity}=await import('../.test-build/activity-menu-test.js');
const {begin,effects,layouts}=await import('../.test-build/activity-menu-react.mjs');const {app}=await import('../.test-build/activity-menu-store.mjs');
function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}
const habit={id:1,name:'Walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:false};let closed=0;
const props={habit,complete:false,open:true,onOpen:value=>{if(!value)closed++},onToggle(){},onEdit(){},onDelete(){},onMove(){},onSkip(){},onPause(){},onChallenge(){}};
function render(){begin();return SwipeActivity(props)}
let tree=render(),all=nodes(tree),popup=all.find(n=>n.props?.className==='activity-row-actions floating-actions');
const list={getBoundingClientRect:()=>({top:300,bottom:500})},buttons=[0,1,2].map(i=>({focus(){globalThis.document.activeElement=this;focused=i}}));let focused=-1;
class FakeNode{}globalThis.Node=FakeNode;const inside=new FakeNode(),outside=new FakeNode();
const popupNode={scrollHeight:230,contains:target=>target===inside,querySelectorAll:()=>buttons};popup.props.ref.current=popupNode;
tree.props.ref.current={getBoundingClientRect:()=>({top:450}),closest:()=>list};
globalThis.document={activeElement:null,addEventListener(){},removeEventListener(){}};const listeners={};globalThis.window={innerHeight:800,visualViewport:null,addEventListener:(name,fn)=>listeners[name]=fn,removeEventListener(){}};
layouts[0]();effects.at(-1)();listeners.scroll({target:inside});assert.equal(closed,0,'Scrolling within the menu keeps it open');listeners.scroll({target:outside});assert.equal(closed,1,'Scrolling the activity list closes the menu');
let prevented=false;tree.props.onKeyDown({key:'ArrowDown',target:inside,preventDefault(){prevented=true}});assert.equal(focused,0);assert.equal(prevented,true);
tree.props.onKeyDown({key:'End',target:inside,preventDefault(){}});assert.equal(focused,2);tree.props.onKeyDown({key:'ArrowDown',target:inside,preventDefault(){}});assert.equal(focused,0);
tree=render();popup=nodes(tree).find(n=>n.props?.className==='activity-row-actions floating-actions');assert.deepEqual(popup.props.style,{top:-146,maxHeight:192,overflowY:'auto',overscrollBehavior:'contain'});
app.data.challenges=[{linked:true,habitId:1,start:'2026-11-01',days:10}];tree=render();assert.ok(!nodes(tree).some(n=>n.props?.className==='activity-challenge-marker'),'Finished challenges do not mark activities as active');
app.data.challenges[0].start='2026-12-01';tree=render();assert.ok(nodes(tree).some(n=>n.props?.className==='activity-challenge-marker'),'Active linked challenges remain visible');
console.log('Activity action menus fit the list, support keyboard/internal scrolling, and show only active challenge markers');

// Every activity action dismisses its menu before invoking the action, including navigation.
for(const [name,callback] of [['Edit','onEdit'],['Challenge','onChallenge'],['Skip','onSkip'],['Pause','onPause'],['Delete','onDelete']]){
 const calls=[];const actionProps={...props,onOpen:value=>calls.push(['open',value]),[callback]:(...args)=>calls.push([callback,...args])};
 begin();const actionTree=nodes(SwipeActivity(actionProps));
 const action=actionTree.find(n=>n.type==='button'&&n.props?.['aria-label']?.startsWith(name+' '));
 assert.ok(action,`${name} action exists`);action.props.onClick({detail:1});
 assert.deepEqual(calls[0],['open',false],`${name} closes the menu first`);
 assert.equal(calls[1][0],callback,`${name} invokes its original action`);
 if(['Challenge','Skip','Pause'].includes(name))assert.equal(calls[1][1],habit);
}
const css=await readFile('src/premium-refinements.css','utf8');
assert.match(css,/activity-row-actions\.floating-actions\{width:154px[^}]*padding:2px[^}]*var\(--theme-surface\)[^}]*0 7px 22px/);
assert.match(css,/activity-row-actions\.floating-actions>button\{[^}]*gap:7px[^}]*min-height:44px[^}]*padding:6px 8px/);
assert.match(css,/activity-row-actions\.floating-actions>button:focus-visible\{outline:0!important;box-shadow:inset 0 0 0 2px var\(--theme-accent\)!important/);
assert.match(css,/activity-row-actions\.floating-actions>\.row-delete-action\{[^}]*var\(--theme-danger/);
console.log('Long-press menu uses compact theme-aware styling and closes before every action');

let keyboardPause;begin();const keyboardMenu=nodes(SwipeActivity({...props,onPause:(_habit,keyboard)=>keyboardPause=keyboard}));keyboardMenu.find(n=>n.type==='button'&&n.props?.['aria-label']==='Pause Walk').props.onClick({detail:0});assert.equal(keyboardPause,true,'Keyboard-triggered pause preserves the focus context');
