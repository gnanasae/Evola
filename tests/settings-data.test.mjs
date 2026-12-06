import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
await mkdir('.test-build',{recursive:true});
await writeFile('.test-build/data-react.mjs',`let s=[],i=0;export function begin(){i=0}export function reset(){s=[];i=0}export function useState(v){const n=i++;if(!(n in s))s[n]=typeof v==='function'?v():v;return [s[n],x=>s[n]=typeof x==='function'?x(s[n]):x]}export function useRef(v){i++;return {current:v}}export function useEffect(){}export function useLayoutEffect(){}`);
await writeFile('.test-build/data-jsx.mjs',`export function jsx(type,props,key){return {type,props:props||{},key}}export const jsxs=jsx;export const Fragment='fragment'`);
await writeFile('.test-build/data-store.mjs',`export const app={data:{habits:[],records:{},settings:{appIcon:'sprout'},challenges:[]},dayKey:'2026-12-05',announce(){},update(value){app.data=typeof value==='function'?value(app.data):value}};export function useApp(){return app}`);
await writeFile('.test-build/data-backup.mjs',`export let downloads=[],fail=false;export function setFailure(value){fail=value}export const validateState=()=>true;export const exportBackup=()=>{if(fail)throw Error('download blocked');downloads.push('backup')},exportProgress=()=>downloads.push('activities'),exportChallengeProgress=()=>downloads.push('challenges');export const readBackupDetails=async file=>file.fixture??({data:{habits:[{id:1,name:'Walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:true}],records:{'2026-12-05':{'9':true}},settings:{}},version:1,exportedAt:null});export const backupDescription=d=>d.habits.length+' activity';export const orphanedCompletions=d=>d.records['2026-12-05']?.['9']?1:0;export const backupActivityStatus=d=>({paused:d.habits.filter(h=>h.paused&&!h.archived).length,archived:d.habits.filter(h=>h.archived).length});`);
await writeFile('.test-build/data-ui.mjs',`export const ConfirmDialog='ConfirmDialog',Icon='Icon',PageHeader='PageHeader',Switch='Switch'`);
await writeFile('.test-build/data-hooks.mjs',`export function useBackSwipe(){}`);
await writeFile('.test-build/data-notifications.mjs',`export const sent=[];export function notificationSupport(){return true}export async function deviceNotification(...args){sent.push(args)}`);
await writeFile('.test-build/data-guard.mjs',`export function requestLeave(fn){fn()}export function useLeaveGuard(){return {}}`);
const map={react:'data-react.mjs','react/jsx-runtime':'data-jsx.mjs','./store':'data-store.mjs','./backup.js':'data-backup.mjs','./ui':'data-ui.mjs','./hooks':'data-hooks.mjs','./notifications':'data-notifications.mjs','./leave-guard':'data-guard.mjs'};
await build({entryPoints:['src/Settings.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/data-settings.js',plugins:[{name:'stubs',setup(b){b.onResolve({filter:/^(react|react\/jsx-runtime|\.\/store|\.\/backup\.js|\.\/ui|\.\/hooks|\.\/notifications|\.\/leave-guard)$/},a=>({path:pathToFileURL(resolve('.test-build',map[a.path])).href,external:true}))}}]});
const {Settings}=await import('../.test-build/data-settings.js'),{begin,reset}=await import('../.test-build/data-react.mjs'),{downloads,setFailure}=await import('../.test-build/data-backup.mjs'),{app}=await import('../.test-build/data-store.mjs');
function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);if(!n||typeof n!=='object')return [];return [n,...nodes(n.props?.children)]}
function render(){begin();return nodes(Settings({initialPage:'data',onBack(){},onWelcome(){}}))}
let tree=render();
tree.find(n=>n.type==='button'&&n.props['data-setting-link']==='Export backup').props.onClick();
assert.deepEqual(downloads,['backup'],'Export backup starts a download');
assert.deepEqual(tree.filter(n=>n.type==='button'&&n.props['data-setting-link']).map(n=>n.props['data-setting-link']),['Export backup','Import backup','Reset progress','Reset everything'],'Only the four requested actions appear');
setFailure(true);tree.find(n=>n.type==='button'&&n.props['data-setting-link']==='Export backup').props.onClick();tree=render();assert.match(tree.find(n=>n.props?.role==='status').props.children,/Could not start backup download/);setFailure(false);
tree=render();tree.find(n=>n.type==='button'&&n.props['data-setting-link']==='Reset progress').props.onClick();tree=render();let resetDialog=tree.find(n=>n.type==='ConfirmDialog'&&n.props.title==='Reset progress?');assert.match(JSON.stringify(resetDialog.props.children),/completions, check-ins, skip history and past schedules/);resetDialog.props.onCancel();tree=render();tree.find(n=>n.type==='button'&&n.props['data-setting-link']==='Reset everything').props.onClick();tree=render();resetDialog=tree.find(n=>n.type==='ConfirmDialog'&&n.props.title==='Reset everything?');assert.match(JSON.stringify(resetDialog.props.children),/app PIN and device notification permission stay unchanged/);resetDialog.props.onCancel();tree=render();
const input=tree.find(n=>n.type==='input'&&n.props['aria-label']==='Import activity backup');await input.props.onChange({target:{files:[{}],value:'file'}});tree=render();
const dialog=tree.find(n=>n.type==='ConfirmDialog'&&n.props.title==='Import backup?');assert.ok(dialog);
function textContent(n){return Array.isArray(n)?n.map(textContent).join(''):n&&typeof n==='object'?textContent(n.props?.children):String(n??'')}
const copy=textContent(dialog.props.children);assert.match(copy,/1 paused/);assert.match(copy,/1 completion has/);assert.match(copy,/records will be retained/);
dialog.props.onCancel();tree=render();assert.ok(!tree.some(n=>n.type==='ConfirmDialog'&&n.props.title==='Import backup?'),'Cancelling import leaves the preview');
console.log('Data settings exports and import warnings are accessible without replacing data');

reset();app.data.habits=[{name:'Rest',paused:true},{name:'Morning walk',paused:false}];app.data.settings={appIcon:'sunrise',reminders:true,summary:false,reminderTime:'09:00',summaryTime:'20:00',timeFormat:'12'};globalThis.Notification={permission:'granted'};
begin();let notificationPage=nodes(Settings({initialPage:'notifications',onBack(){},onWelcome(){}}));
const component=notificationPage.find(n=>typeof n.type==='function'&&n.type.name==='NotificationPreferences');assert.ok(component);
reset();begin();const controls=nodes(component.type(component.props));const testButton=controls.find(n=>n.type==='button'&&n.props.children==='Test');assert.ok(testButton);await testButton.props.onClick();
const {sent}=await import('../.test-build/data-notifications.mjs');assert.equal(sent.at(-1)[0],'Morning walk');assert.equal(sent.at(-1)[1],'');assert.equal(sent.at(-1)[2].icon,'app-icons/sunrise/icon-192.png','Test notifications use the selected app icon');
app.data.habits=[];reset();begin();const fallbackControls=nodes(component.type(component.props));await fallbackControls.find(n=>n.type==='button'&&n.props.children==='Test').props.onClick();assert.equal(sent.at(-1)[0],'Drink water','A sample is available when there are no activities');assert.equal(sent.at(-1)[1],'');
console.log('Settings test notifications use the selected app icon');

reset();app.data={habits:[],records:{},settings:{appIcon:'sprout'},challenges:[]};const oldBackup={data:{habits:[{id:5,name:'Old walk',icon:'🚶',days:[1,1,1,1,1,1,1],paused:false,archived:true}],records:{'2026-12-05':{'5':true}},settings:{appIcon:'sunrise'},challenges:[{id:'old',name:'Previous goal',start:'2026-11-01',days:5,goal:1,checkins:['2026-11-01'],archived:true}]},version:1,exportedAt:null};
tree=render();const oldInput=tree.find(n=>n.type==='input'&&n.props['aria-label']==='Import activity backup');await oldInput.props.onChange({target:{files:[{fixture:oldBackup}],value:'file'}});tree=render();const oldDialog=tree.find(n=>n.type==='ConfirmDialog'&&n.props.title==='Import backup?');assert.ok(oldDialog);assert.match(textContent(oldDialog.props.children),/1 paused/);oldDialog.props.onConfirm();assert.equal(app.data.habits[0].paused,true);assert.equal(app.data.habits[0].archived,false);assert.equal(app.data.challenges[0].archived,false);assert.equal(app.data.records['2026-12-05']['5'],true);assert.deepEqual(app.data.challenges[0].checkins,['2026-11-01']);
console.log('Settings import converts older archived data while preserving activity and challenge history');
