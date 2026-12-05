import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/challenge-react.mjs',`let state=[],cursor=0;export function begin(){cursor=0}export function useState(initial){const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return [state[i],v=>state[i]=typeof v==='function'?v(state[i]):v]}export function useRef(initial){const i=cursor++;if(!(i in state))state[i]={current:initial};return state[i]}export function useEffect(){}`);
await writeFile('.test-build/challenge-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/challenge-store.mjs',`const app={data:{habits:[],records:{},challenges:[],settings:{}},today:new Date(2026,11,4,12),dayKey:'2026-12-04',announce(){},update(fn){app.data=fn(app.data)}};export function useApp(){return app}export {app}`);
await writeFile('.test-build/challenge-ui.mjs',`export const ConfirmDialog='ConfirmDialog',FixedPageHeader='FixedPageHeader',Icon='Icon'`);
const map={react:'challenge-react.mjs','react/jsx-runtime':'challenge-jsx.mjs','./store':'challenge-store.mjs','./ui':'challenge-ui.mjs'};
await build({entryPoints:['src/Challenges.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/challenge-test.js',plugins:[{name:'test-stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/ui)$/},a=>({path:pathToFileURL(resolve('.test-build',map[a.path])).href,external:true}));b.onLoad({filter:/\.css$/},()=>({contents:'',loader:'css'}));}}]});
const {Challenges}=await import('../.test-build/challenge-test.js');
const {begin}=await import('../.test-build/challenge-react.mjs');
function render(){begin();return Challenges({active:true,onExit(){}})}
function nodes(node){if(Array.isArray(node))return node.flatMap(nodes);if(!node||typeof node!=='object')return [];const children=node.props?.children;return [node,...(Array.isArray(children)?children.flatMap(nodes):nodes(children))]}
function find(tree,predicate){const result=nodes(tree).find(predicate);assert.ok(result,'Required control is present');return result;}
let tree=render();find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.onChange({target:{value:'Read'}});tree=render();
find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.onChange({target:{value:''}});tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.value,'','Clearing duration stays empty');
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Goal in days').props.value,'5','Clearing duration does not change the goal');
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();assert.match(find(tree,n=>n.props.role==='alert').props.children,/goal within/i);
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();
let confirm=find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?');confirm.props.onCancel();tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.value,'Read','Cancelling discard keeps draft');
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
assert.equal(nodes(tree).some(n=>n.type==='input'&&n.props.id==='challenge-name'),false,'Confirming discard closes the draft');
console.log('Challenge draft editing and discard checks passed');

const {app}=await import('../.test-build/challenge-store.mjs');
app.data.habits=[{id:9,name:'Walk',icon:'footprints',days:[1,1,1,1,1,1,1],paused:false,created:'2026-12-01'}];
find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='select'&&n.props.id==='challenge-activity').props.onChange({target:{value:'9'}});tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.value,'Walk');
assert.equal(find(tree,n=>n.type==='input'&&n.props.type==='checkbox').props.checked,true);
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();
assert.equal(app.data.challenges.length,1);assert.equal(app.data.challenges[0].habitId,9);assert.equal(app.data.challenges[0].linked,true);assert.equal(app.data.challenges[0].syncCompletion,true);
console.log('Challenge form links an existing activity and defaults to synced completion');

find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='select'&&n.props.id==='challenge-activity').props.onChange({target:{value:'new'}});tree=render();
find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.onChange({target:{value:'Read more'}});tree=render();
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();
const created=app.data.habits.find(h=>h.name==='Read more');assert.ok(created);
assert.equal(app.data.challenges.at(-1).habitId,created.id);assert.equal(created.startDate,'2026-12-04');
console.log('Creating a challenge can create and link a normal activity');

find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='select'&&n.props.id==='challenge-activity').props.onChange({target:{value:'9'}});tree=render();
find(tree,n=>n.type==='input'&&n.props.type==='checkbox').props.onChange({target:{checked:false}});tree=render();
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();
assert.equal(app.data.challenges.at(-1).syncCompletion,false,'Independent tracking preference is saved');

assert.ok(nodes(tree).some(n=>n.props?.className==='challenge-meta'),'Challenges describe their link and milestone');
find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='button'&&Array.isArray(n.props.children)&&n.props.children.join('')==='14 days').props.onClick();tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.value,'14');
const suggestions=nodes(tree).filter(n=>n.type==='button'&&Array.isArray(n.props.children)&&n.props.children[0]==='Steady');assert.equal(suggestions.length,1);
suggestions[0].props.onClick();tree=render();assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Goal in days').props.value,'11');
console.log('Challenge duration and suggested goal controls passed');

find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();
find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
app.data.challenges.push({id:'past-check',name:'Old reading',start:'2026-11-01',days:7,goal:4,checkins:['2026-11-02']});
tree=render();let opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Old reading');
assert.ok(opts?.props.onRepeat);opts.props.onArchive();tree=render();
assert.equal(app.data.challenges.find(c=>c.id==='past-check').archived,true);
opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Old reading');assert.equal(opts.props.archived,true);opts.props.onArchive();tree=render();
assert.equal(app.data.challenges.find(c=>c.id==='past-check').archived,false);
opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Old reading');opts.props.onRepeat();tree=render();
assert.equal(find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.value,'Old reading');
assert.equal(find(tree,n=>n.type==='input'&&n.props['aria-label']==='Duration in days').props.value,'7');
console.log('Past challenge archive, restore and repeat draft passed');

find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Old reading');opts.props.onRename();tree=render();
let modal=find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Rename challenge');nodes(modal).find(n=>n.type==='input').props.onChange({target:{value:'Reading'}});tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Rename challenge').props.onConfirm();tree=render();
assert.equal(app.data.challenges.find(c=>c.id==='past-check').name,'Reading');
opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Walk');const active=app.data.challenges.filter(c=>c.habitId===9).at(-1);opts.props.onExtend();tree=render();
modal=find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Extend challenge');nodes(modal).find(n=>n.type==='input').props.onChange({target:{value:'3'}});tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Extend challenge').props.onConfirm();tree=render();assert.equal(app.data.challenges.find(c=>c.id===active.id).days,10);
opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Walk'&&n.props.onSync);opts.props.onSync();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Completion sync').props.onConfirm();tree=render();assert.equal(app.data.challenges.find(c=>c.id===active.id).syncCompletion,true);
console.log('Challenge rename, extend and sync dialogs save their changes');

app.data.habits.push({id:40,name:'Archived walk',icon:'footprints',days:[1,1,1,1,1,1,1],paused:false,archived:true,created:'2026-11-01'});
app.data.challenges.push({id:'old-linked',name:'Old name',habitId:40,linked:true,syncCompletion:true,start:'2026-11-01',days:7,goal:4,checkins:[]});
tree=render();opts=nodes(tree).find(n=>typeof n.type==='function'&&n.type.name==='ChallengeOptions'&&n.props.name==='Archived walk');opts.props.onRepeat();tree=render();
assert.equal(find(tree,n=>n.type==='select'&&n.props.id==='challenge-activity').props.value,'','Repeating an archived activity does not silently retain a hidden link');
assert.equal(find(tree,n=>n.type==='input'&&n.props.id==='challenge-name').props.value,'Archived walk');
assert.match(find(tree,n=>n.props.role==='alert').props.children,/archived/i);
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
find(tree,n=>n.type==='button'&&n.props.children==='＋ New').props.onClick();tree=render();
find(tree,n=>n.type==='select'&&n.props.id==='challenge-activity').props.onChange({target:{value:'9'}});tree=render();
app.data.habits.find(h=>h.id===9).archived=true;const before=app.data.challenges.length;
find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});tree=render();
assert.match(find(tree,n=>n.props.role==='alert').props.children,/unavailable/i);assert.equal(app.data.challenges.length,before);
console.log('Repeating or saving a challenge handles archived linked activities safely');
find(tree,n=>n.type==='button'&&n.props.className==='challenge-create-cancel').props.onClick();tree=render();find(tree,n=>n.type==='ConfirmDialog'&&n.props.title==='Discard challenge?').props.onConfirm();tree=render();
app.data.challenges.push({id:'future-check',name:'Future check test',start:'2026-12-04',days:3,goal:1,checkins:['2026-12-04','2026-12-05']});tree=render();
const progressCard=nodes(tree).find(n=>n.type==='article'&&nodes(n).some(child=>child.type==='h2'&&child.props.children==='Future check test'));assert.ok(progressCard);
assert.ok(nodes(progressCard).some(n=>n.props?.children==='Goal reached'),'Reached goals are identified clearly');
assert.equal(nodes(progressCard).filter(n=>n.props?.className==='challenge-day-bar done').length,1,'Future check-ins are not displayed as completed');
assert.ok(nodes(progressCard).some(n=>n.props?.className==='challenge-day-bar upcoming'));
console.log('Challenge cards distinguish achieved goals and future dates');
