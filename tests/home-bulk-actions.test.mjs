import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/bulk-react.mjs',`let s=[],i=0;export const effects=[];export function begin(){i=0;effects.length=0}export function reset(){s=[];i=0;effects.length=0}export function useId(){i++;return 'test-home-menu'}export function useState(v){const n=i++;if(!(n in s))s[n]=v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){const n=i++;if(!(n in s))s[n]={current:v};return s[n]}export function useLayoutEffect(fn){effects.push(fn)}`);
await writeFile('.test-build/bulk-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/bulk-ui.mjs',`export const Icon='Icon'`);
const m={react:'bulk-react.mjs','react/jsx-runtime':'bulk-jsx.mjs','./ui':'bulk-ui.mjs'};
await build({entryPoints:['src/HomeBulkActions.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/bulk-test.js',plugins:[{name:'stub',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/ui)$/},a=>({path:pathToFileURL(resolve('.test-build',m[a.path])).href,external:true}))}}]});
const {HomeBulkActions}=await import('../.test-build/bulk-test.js');const {begin,reset,effects}=await import('../.test-build/bulk-react.mjs');function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}let calls=0;function render(props){begin();return nodes(HomeBulkActions({onAction:()=>calls++,onAdd(){},onSelect(){},onDeleteAll(){},...props}))}let n=render({count:3,actionCount:0});let action=n.find(x=>x.type==='button'&&x.props['aria-label']==='Complete all 0 activities for today');assert.equal(action.props.disabled,true);assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-bulk-delete').props.disabled,false);reset();n=render({count:3,actionCount:2});action=n.find(x=>x.type==='button'&&x.props['aria-label']==='Complete all 2 activities for today');assert.equal(action.props.disabled,false);action.props.onClick();assert.equal(calls,1);reset();n=render({completed:true,count:2,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});action=n.find(x=>x.type==='button'&&x.props['aria-label']==='Undo all 2 completed activities for today');assert.equal(action.props.disabled,false);console.log('Bulk menu availability and action counts passed');

reset();n=render({count:3,actionCount:1});
const trigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');
assert.equal(trigger.props['aria-expanded'],false);trigger.props.onClick({detail:1});n=render({count:3,actionCount:1});
assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-expanded'],true);
const dialog=n.find(x=>x.type==='dialog');let focused=-1;
const buttons=[0,1,2].map(i=>({focus(){focused=i;globalThis.document.activeElement=this;}}));
globalThis.document={activeElement:null};let prevented=false;
const event={key:'ArrowDown',currentTarget:{querySelectorAll:()=>buttons},preventDefault(){prevented=true;}};
dialog.props.onKeyDown(event);assert.equal(focused,0);assert.equal(prevented,true);
event.key='End';dialog.props.onKeyDown(event);assert.equal(focused,2);
event.key='ArrowDown';dialog.props.onKeyDown(event);assert.equal(focused,0);
event.key='ArrowUp';dialog.props.onKeyDown(event);assert.equal(focused,2);
dialog.props.onCancel({preventDefault(){}});n=render({count:3,actionCount:1});assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-expanded'],false);
console.log('Action popover opens, closes and supports keyboard navigation');
reset();n=render({count:3,actionCount:0,selectCount:0});
assert.equal(n.find(x=>x.type==='button'&&Array.isArray(x.props.children)&&x.props.children.at(-1)?.props?.children==='Select activities').props.disabled,true,'Selection is disabled when no pending activities exist');
assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-bulk-delete').props.disabled,false,'Delete all remains available for paused or archived activities');

reset();let selectionKeyboard=null;n=render({count:3,actionCount:1,selectCount:1,onSelect:keyboard=>selectionKeyboard=keyboard});
assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-controls'],'test-home-menu');
assert.ok(!n.some(x=>x.props?.className==='home-bulk-heading'),'The compact menu does not repeat the tab heading');
assert.ok(n.some(x=>x.type==='button'&&x.props['aria-label']==='Complete all 1 activity for today'),'The action uses singular wording');
assert.ok(n.some(x=>x.type==='button'&&x.props['aria-label']==='Delete all 3 activities'),'The destructive action exposes its full count');
assert.deepEqual(n.filter(x=>x.props?.className==='home-bulk-count').map(x=>x.props.children),[1,3],'Complete and delete counts have separate badges');
assert.ok(n.some(x=>x.type==='span'&&x.props.children==='Delete all'),'The visual label stays compact');
assert.ok(n.some(x=>x.type==='Icon'&&x.props.name==='check-check'));assert.ok(n.some(x=>x.type==='Icon'&&x.props.name==='list-checks'));
n.find(x=>x.type==='button'&&Array.isArray(x.props.children)&&x.props.children.at(-1)?.props?.children==='Select activities').props.onClick({detail:0});assert.equal(selectionKeyboard,true,'Keyboard selection asks Home to move focus into selection mode');

reset();n=render({count:3,actionCount:2});let menuTrigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');menuTrigger.props.onClick({detail:0});n=render({count:3,actionCount:2});
menuTrigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');let menuDialog=n.find(x=>x.type==='dialog'),focusedFirst=0,focusedDialog=0;
const firstButton={focus(){focusedFirst++}},fakeDialog={open:false,style:{},offsetWidth:190,offsetHeight:150,showModal(){this.open=true},close(){this.open=false},focus(){focusedDialog++},querySelector(){return firstButton},contains(){return false}};
menuTrigger.props.ref.current={getBoundingClientRect:()=>({left:190,right:230,top:70,bottom:114}),focus(){}};menuDialog.props.ref.current=fakeDialog;
const visualViewport={offsetLeft:10,offsetTop:40,width:240,height:260,addEventListener(){},removeEventListener(){}};
globalThis.window={visualViewport,addEventListener(){},removeEventListener(){}};globalThis.innerWidth=240;globalThis.innerHeight=260;
const dispose=effects[0]();assert.equal(fakeDialog.style.minWidth,'154px');assert.equal(fakeDialog.style.maxWidth,'216px');assert.equal(fakeDialog.style.maxHeight,'236px');assert.equal(fakeDialog.style.left,'40px');assert.equal(fakeDialog.style.top,'118px');assert.equal(focusedFirst,1,'Keyboard opening focuses the first enabled action');assert.equal(focusedDialog,0);dispose();

reset();n=render({count:3,actionCount:2});menuTrigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');menuTrigger.props.onClick({detail:1});n=render({count:3,actionCount:2});menuDialog=n.find(x=>x.type==='dialog');
const target={getBoundingClientRect:()=>({left:100,right:250,top:100,bottom:300})},outside={currentTarget:target,target,clientX:50,clientY:50};menuDialog.props.onPointerDown(outside);menuDialog.props.onPointerCancel();menuDialog.props.onClick(outside);n=render({count:3,actionCount:2});assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-expanded'],true,'A cancelled pointer does not dismiss the menu');
menuDialog=n.find(x=>x.type==='dialog');menuDialog.props.onPointerDown(outside);menuDialog.props.onClick(outside);n=render({count:3,actionCount:2});assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-expanded'],false,'A deliberate outside tap dismisses the menu');
console.log('Home menu context, counts, viewport sizing, keyboard focus and outside dismissal passed');

reset();let tabFocus=0;n=render({completed:true,count:1,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});
menuTrigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');menuTrigger.props.onClick({detail:1});n=render({completed:true,count:1,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});
menuTrigger=n.find(x=>x.type==='button'&&x.props.className==='home-more-action');menuDialog=n.find(x=>x.type==='dialog');
focusedDialog=0;focusedFirst=0;const mobileDialog={...fakeDialog,style:{},open:false};menuDialog.props.ref.current=mobileDialog;
menuTrigger.props.ref.current={getBoundingClientRect:()=>({left:190,right:230,top:70,bottom:114}),closest:()=>({querySelector:()=>({focus(){tabFocus++}})})};
const disposeMobile=effects[0]();assert.equal(focusedDialog,1,'Pointer opening does not focus an action and display a focus ring');assert.equal(focusedFirst,0);
n=render({completed:true,count:0,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});effects[1]();n=render({completed:true,count:0,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});
assert.equal(n.find(x=>x.type==='button'&&x.props.className==='home-more-action').props['aria-expanded'],false,'The menu closes if there are no remaining completed actions');assert.equal(tabFocus,1);disposeMobile();
console.log('Pointer focus remains minimal and empty completed menus close safely');
const css=await readFile('src/premium-refinements.css','utf8');
assert.match(css,/\.home-bulk-menu\{[^}]*background:var\(--theme-surface\)/,'Menu surface follows the selected theme');
assert.match(css,/\.home-bulk-menu>button\{[^}]*min-height:44px/,'Action rows retain comfortable touch targets');
assert.match(css,/\.home-bulk-menu\{width:max-content;padding:2px/,'The menu sizes to its content with compact padding');
assert.match(css,/:root\[data-theme\] \.home-bulk-menu:focus\{outline:none!important\}/,'The menu itself does not show a second focus outline');
assert.match(css,/:root\[data-theme\] \.home-bulk-menu>button:focus-visible\{outline:0!important;box-shadow:inset 0 0 0 2px var\(--theme-accent\)!important/,'Keyboard focus follows the row boundary');
console.log('Home menu theme tokens, touch targets and inset focus styling passed');

reset();n=render({completed:true,count:2,onAdd:undefined,onSelect:undefined,onDeleteAll:undefined});
assert.ok(!n.some(x=>x.props?.className==='home-bulk-heading'));
assert.deepEqual(n.filter(x=>x.props?.className==='home-bulk-count').map(x=>x.props.children),[2],'Completed actions use the same compact count badge');
assert.ok(n.some(x=>x.type==='button'&&x.props['aria-label']==='Undo all 2 completed activities for today'));
console.log('Completed menu shares the compact treatment and accessible count');

assert.match(css,/\.home-bulk-menu \.home-bulk-count\{[^}]*background:color-mix\(in srgb,var\(--theme-accent\) 18%,var\(--theme-surface\)\);color:var\(--theme-text\)/,'Count badges contrast with themed surfaces');
assert.match(css,/\.home-bulk-menu>\.home-bulk-delete \.home-bulk-count\{[^}]*18%,var\(--theme-surface\)\);color:var\(--theme-text\)/,'Destructive count stays readable in light and dark themes');
console.log('Activity and completed menu count badges use visible theme-aware colors');

// Verify count text contrast with the actual light and dark theme palettes.
const themeCss=await readFile('src/styles.css','utf8');
const themes=['mint','ocean','lavender','dusk','paper','ink','glacier','rose','orchid','mono','cloud','lemon','noirgold','cobalt'];
const rgb=hex=>{let h=hex.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const luminance=color=>color.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const [low,high]=[luminance(a),luminance(b)].sort((x,y)=>x-y);return (high+.05)/(low+.05)};
for(const theme of themes){
 const pattern=theme==='mint'?/:root\s*\{\s*color-scheme:\s*light;([^}]+)\}/:new RegExp(':root\\[data-theme="'+theme+'"\\]\\s*\\{([^}]+)\\}');
 const block=themeCss.match(pattern)?.[1];assert.ok(block,theme);
 const color=name=>{const value=block.match(new RegExp('--theme-'+name+':\\s*(#[0-9a-fA-F]{3,6})'))?.[1];assert.ok(value,theme+' '+name);return rgb(value)};
 const page=color('page'),accent=color('accent'),text=color('text');
 const surface=page.map((v,i)=>v*.98+accent[i]*.02);
 for(const tint of [accent,rgb('#b84b59')]){const badge=surface.map((v,i)=>v*.82+tint[i]*.18);assert.ok(contrast(text,badge)>=4.5,theme+' badge text contrast');}
}
console.log('Count badge text contrast checked across all 14 theme palettes');
