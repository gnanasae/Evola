import { appIcons } from "./app-icons.js";
import { exportBackup, readBackup, validateState } from "./backup.js";

const iso = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
const localToday = () => { const date = new Date(); date.setHours(12,0,0,0); return date; };
let today = localToday(), dayKey = iso(today);
const defaultSettings = { reminders:true, summary:false, weekStart:'monday', timeFormat:'12', strikeStyle:'simple', iconStyle:'duotone', strikeWidth:2, strikeSparkles:false, appIcon:'sprout' };
const base = [['Drink water · 3L','💧'],['Morning walk','🚶'],['Read 10 pages','📖'],['Meditation','🧘'],['Face wash','✨'],['Workout','💪'],['Healthy breakfast','🍎'],['Journal','📝']];
const initial = () => ({ habits:base.map((a,i)=>({id:i+1,name:a[0],icon:a[1],days:[1,1,1,1,1,1,1],paused:false,created:dayKey})), records:{}, settings:{...defaultSettings}, skips:{} });
function normalizePreferences(data) {
  data.settings = {...defaultSettings, ...data.settings};
  for (const key of ['reminders','summary']) if (typeof data.settings[key] !== 'boolean') data.settings[key] = defaultSettings[key];
  if (!['monday','sunday'].includes(data.settings.weekStart)) data.settings.weekStart = 'monday';
  if (!['12','24'].includes(data.settings.timeFormat)) data.settings.timeFormat = '12';
  if(!['outline','duotone'].includes(data.settings.iconStyle))data.settings.iconStyle='duotone';
  if(!['simple','adaptive'].includes(data.settings.strikeStyle))data.settings.strikeStyle='simple';
  data.settings.strikeWidth=Math.max(1,Math.min(5,Number(data.settings.strikeWidth)||2));
  data.settings.strikeSparkles=data.settings.strikeSparkles===true;
  if(!Object.hasOwn(appIcons,data.settings.appIcon))data.settings.appIcon='sprout';
  return data;
}
let state, storageNotice = '';
try {
  const saved = localStorage.getItem('evola_v1');
  const parsed = saved === null ? initial() : JSON.parse(saved);
  if (!validateState(parsed)) throw new Error('Invalid saved routine');
  state = normalizePreferences(parsed);
} catch {
  state = initial();
  storageNotice = 'Saved activities could not be loaded. Import your Evola backup from Settings to recover them.';
}
try{const icon=new URLSearchParams(window.location?.search||'').get('appIcon');const savedIcon=JSON.parse(localStorage.getItem('evola_v1')||'null')?.settings?.appIcon;if(Object.hasOwn(appIcons,icon)&&!Object.hasOwn(appIcons,savedIcon))state.settings.appIcon=icon;}catch{}
const displayWeekday = date => (date.getDay() + (state.settings.weekStart === 'sunday' ? 0 : 6)) % 7;
const startWeek = date => { const start = new Date(date.getFullYear(),date.getMonth(),date.getDate()); start.setDate(start.getDate()-displayWeekday(start)); return start; };
const weekLabels = () => state.settings.weekStart === 'sunday' ? ['S','M','T','W','T','F','S'] : ['M','T','W','T','F','S','S'];
const civilTime = date => Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
let weekStart = startWeek(today);
let activityScreen='list',draft=null,editId=null,editNew=false,scheduleMonth=new Date(today.getFullYear(),today.getMonth(),1),calendarOpen=false;let trackWeekOffset=0,trackCalendarOpen=false;let calendarPickerOpen=false,periodPickerOpen=false;let page='Home',filter='all',manage=false,editor=null,period='week',periodOffset=0,calOffset=0,selectedDate=dayKey,expanded=false,resetOpen=false,aboutOpen=false;const save=(changedDay)=>{if(changedDay)statsByDay.delete(changedDay);else statsByDay.clear();try{localStorage.setItem('evola_v1',JSON.stringify(state))}catch(e){console.warn('Evola could not save locally',e)}};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const dateFrom=s=>new Date(s+'T12:00:00');const weekday=d=>(d.getDay()+6)%7;const scheduleAt = (habit, key) => {
  let latest;
  for (const entry of habit.scheduleHistory ?? []) {
    if (entry.effective <= key && (!latest || latest.effective <= entry.effective)) latest = entry;
  }
  return latest ?? habit;
};
const scheduledOn = (habit, key, dayIndex) => {
  if (habit.created && key < habit.created) return false;
  const rule = scheduleAt(habit, key);
  return !rule.paused && !!(rule.days || habit.days)[dayIndex] && !rule.skips?.includes(key);
};
const scheduled = (habit, date) => scheduledOn(habit, iso(date), weekday(date));
const todays=()=>state.habits.filter(h=>scheduled(h,today));const done=(h,key)=>state.records[key]?.[h.id]===true;const mark=(id,key,checked)=>{if(key>dayKey)return;state.records[key]??={};state.records[key][id]=checked;save(key);render()};const getScheduled=d=>state.habits.filter(h=>scheduled(h,d));const statsByDay = new Map();
function stats(date) {
  const key = iso(date);
  const cached = statsByDay.get(key);
  if (cached) return cached;

  const dayIndex = weekday(date);
  const records = state.records[key];
  let total = 0, done = 0;
  for (const habit of state.habits) {
    if (!scheduledOn(habit, key, dayIndex)) continue;
    total++;
    if (records?.[habit.id] === true) done++;
  }
  const result = { total, done, rate: total ? Math.round(done / total * 100) : 0 };
  if (statsByDay.size >= 4096) statsByDay.delete(statsByDay.keys().next().value);
  statsByDay.set(key, result);
  return result;
}
const shortDate = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', year:'numeric' });
const longDate = new Intl.DateTimeFormat('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
const monthYear = new Intl.DateTimeFormat('en-GB', { month:'long', year:'numeric' });
const weekdayShort = new Intl.DateTimeFormat('en-GB', { weekday:'short' });
const monthShort = new Intl.DateTimeFormat('en-GB', { month:'short' });
const format = date => shortDate.format(date);
const formatLong = date => longDate.format(date);
const dateAdd=(d,n)=>{let a=new Date(d);a.setDate(a.getDate()+n);return a};const navItems=[['Home','house'],['Progress','chart-no-axes-column']];let renderedNavPage;
function navRender(){if(renderedNavPage===page)return;renderedNavPage=page;document.getElementById('nav').innerHTML=navItems.map(([n,i])=>`<button class="nav ${n===page?'active':''}" data-page="${n}"${n===page?' aria-current="page"':''}><span class="ico" aria-hidden="true">${activityIcon(i)}</span>${n}</button>`).join('')};function insightSparkle(){return `<svg class="insight-sparkle" viewBox="0 0 36 36" aria-hidden="true"><path fill="#168451" d="M14 1C17 11 20 14 30 17C20 20 17 23 14 33C11 23 8 20 0 17C8 14 11 11 14 1Z"/><path fill="#7dbd94" d="M29 22C30 26 32 28 36 29C32 30 30 32 29 36C28 32 26 30 22 29C26 28 28 26 29 22Z"/></svg>`}function aiInsight(st,pending){if(!st.total)return 'Add an activity to begin building your routine.';if(st.done===st.total)return 'All activities finished today. Enjoy your progress!';if(st.done===0)return 'Your day is ready. Start with '+esc(pending[0]?.name||'one small activity')+'.';if(st.total-st.done===1)return 'Just one activity left: '+esc(pending[0]?.name||'your final step')+'.';return st.done+' activities completed. Keep your momentum going!'}let completedExpanded=false,undoOrder=null;
document.addEventListener('toggle',event=>{if(event.target.id==='completedTasks')completedExpanded=event.target.open},true);
const activityIcons={"💧": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-droplet\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />\n</svg>\n", "🚶": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-footprints\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\" />\n  <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\" />\n  <path d=\"M16 17h4\" />\n  <path d=\"M4 13h4\" />\n</svg>\n", "📖": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-book-open\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 5v16\" />\n  <path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\" />\n</svg>\n", "🧘": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-wind\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\" />\n  <path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\" />\n  <path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\" />\n</svg>\n", "🪷": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-brain\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 18V5\" />\n  <path d=\"M15 13a4.17 4.17 0 01-3-4 4.17 4.17 0 01-3 4\" />\n  <path d=\"M17.707 6.294A3 3 0 1012 5a3 3 0 10-5.707 1.294\" />\n  <path d=\"M17.996 5.125a4 4 0 012.526 5.77\" />\n  <path d=\"M18 18a4 4 0 002-7.465\" />\n  <path d=\"M19.967 17.482a4 4 0 11-7.967.517 4 4 0 11-7.967-.517\" />\n  <path d=\"M6 18a4 4 0 01-2-7.465\" />\n  <path d=\"M6.004 5.125a4 4 0 00-2.526 5.77\" />\n</svg>\n", "✨": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-sparkles\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" />\n  <path d=\"M20 2v4\" />\n  <path d=\"M22 4h-4\" />\n  <circle cx=\"4\" cy=\"20\" r=\"2\" />\n</svg>\n", "🫧": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-bubbles\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M7.001 15.085A1.5 1.5 0 0 1 9 16.5\" />\n  <circle cx=\"18.5\" cy=\"8.5\" r=\"3.5\" />\n  <circle cx=\"7.5\" cy=\"16.5\" r=\"5.5\" />\n  <circle cx=\"7.5\" cy=\"4.5\" r=\"2.5\" />\n</svg>\n", "💪": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-dumbbell\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" />\n  <path d=\"m2.5 21.5 1.4-1.4\" />\n  <path d=\"m20.1 3.9 1.4-1.4\" />\n  <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" />\n  <path d=\"m9.6 14.4 4.8-4.8\" />\n</svg>\n", "🏋️": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-dumbbell\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" />\n  <path d=\"m2.5 21.5 1.4-1.4\" />\n  <path d=\"m20.1 3.9 1.4-1.4\" />\n  <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" />\n  <path d=\"m9.6 14.4 4.8-4.8\" />\n</svg>\n", "🍎": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-apple\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 6.528V3a1 1 0 0 1 1-1h0\" />\n  <path d=\"M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21\" />\n</svg>\n", "🍳": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-cooking-pot\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 12h20\" />\n  <path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" />\n  <path d=\"m4 8 16-4\" />\n  <path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\" />\n</svg>\n", "📝": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-notebook-pen\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" />\n  <path d=\"M2 6h4\" />\n  <path d=\"M2 10h4\" />\n  <path d=\"M2 14h4\" />\n  <path d=\"M2 18h4\" />\n  <path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />\n</svg>\n", "✍️": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-notebook-pen\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" />\n  <path d=\"M2 6h4\" />\n  <path d=\"M2 10h4\" />\n  <path d=\"M2 14h4\" />\n  <path d=\"M2 18h4\" />\n  <path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />\n</svg>\n", "🏃": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-activity\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" />\n</svg>\n", "🚴": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-bike\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\" />\n  <circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\" />\n  <circle cx=\"15\" cy=\"5\" r=\"1\" />\n  <path d=\"M12 17.5V14l-3-3 4-3 2 3h2\" />\n</svg>\n", "🏊": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-waves\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 12q2.5 2 5 0t5 0 5 0 5 0\" />\n  <path d=\"M2 19q2.5 2 5 0t5 0 5 0 5 0\" />\n  <path d=\"M2 5q2.5 2 5 0t5 0 5 0 5 0\" />\n</svg>\n", "📚": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-graduation-cap\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" />\n  <path d=\"M22 10v6\" />\n  <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />\n</svg>\n", "😴": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-moon\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />\n</svg>\n", "🌅": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-sunrise\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 2v8\" />\n  <path d=\"m4.93 10.93 1.41 1.41\" />\n  <path d=\"M2 18h2\" />\n  <path d=\"M20 18h2\" />\n  <path d=\"m19.07 10.93-1.41 1.41\" />\n  <path d=\"M22 22H2\" />\n  <path d=\"m8 6 4-4 4 4\" />\n  <path d=\"M16 18a4 4 0 0 0-8 0\" />\n</svg>\n", "🧹": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-brush-cleaning\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m16 22-1-4\" />\n  <path d=\"M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1\" />\n  <path d=\"M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z\" />\n  <path d=\"m8 22 1-4\" />\n</svg>\n", "💻": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-code\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m16 18 6-6-6-6\" />\n  <path d=\"m8 6-6 6 6 6\" />\n</svg>\n", "🎵": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-music\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\" />\n  <circle cx=\"18\" cy=\"16\" r=\"3\" />\n  <circle cx=\"6\" cy=\"19\" r=\"3\" />\n</svg>\n", "🌱": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-sprout\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3\" />\n  <path d=\"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4\" />\n  <path d=\"M5 21h14\" />\n</svg>\n", "🐾": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-paw-print\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"11\" cy=\"4\" r=\"2\" />\n  <circle cx=\"18\" cy=\"8\" r=\"2\" />\n  <circle cx=\"20\" cy=\"16\" r=\"2\" />\n  <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\" />\n</svg>\n", "🛒": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-shopping-cart\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\" />\n  <path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\" />\n  <circle cx=\"18\" cy=\"20\" r=\"2\" />\n  <circle cx=\"8\" cy=\"20\" r=\"2\" />\n</svg>\n", "💼": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-briefcase\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" />\n  <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />\n</svg>\n", "💰": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-wallet\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" />\n  <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />\n</svg>\n", "💊": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-pill\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z\" />\n  <path d=\"m8.5 8.5 7 7\" />\n</svg>\n", "📞": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-phone\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />\n</svg>\n", "☕": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-coffee\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10 2v2\" />\n  <path d=\"M14 2v2\" />\n  <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" />\n  <path d=\"M6 2v2\" />\n</svg>\n", "🥗": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-salad\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M19.496 12a2.5 2.5 0 00.399-2.214A2 2 0 0020.32 6.5 2 2 0 0019 3a2 2 0 00-1.5.68 2 2 0 00-3.287.424 2.5 2.5 0 00-3.189 2.06A3 3 0 0012 12l4-4\" />\n  <path d=\"M4 12a1 1 0 00-.99 1.133A9 9 0 0012 21a9 9 0 008.99-7.867A1 1 0 0020 12z\" />\n  <path d=\"M7 21h10\" />\n  <path d=\"M9.85 6.907A3.5 3.5 0 005.05 12\" />\n</svg>\n", "🥕": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-carrot\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3\" />\n  <path d=\"M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7\" />\n  <path d=\"m8 15-2.58-2.58\" />\n</svg>\n", "💌": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-mail\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" />\n  <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />\n</svg>\n", "🎨": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-palette\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" />\n  <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" />\n  <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" />\n  <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" />\n  <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />\n</svg>\n", "📷": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-camera\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" />\n  <circle cx=\"12\" cy=\"13\" r=\"3\" />\n</svg>\n", "🎮": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-gamepad-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" />\n  <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" />\n  <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" />\n  <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" />\n  <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\" />\n</svg>\n", "🧩": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-puzzle\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\" />\n</svg>\n", "🎯": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-target\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <circle cx=\"12\" cy=\"12\" r=\"6\" />\n  <circle cx=\"12\" cy=\"12\" r=\"2\" />\n</svg>\n", "🦷": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-smile\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 10V9\" />\n  <path d=\"M16.472 15a6 6 0 01-8.943 0\" />\n  <path d=\"M9 10V9\" />\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n</svg>\n", "❤️": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-heart\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />\n</svg>\n", "🩺": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-stethoscope\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11 2v2\" />\n  <path d=\"M5 2v2\" />\n  <path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\" />\n  <path d=\"M8 15a6 6 0 0 0 12 0v-3\" />\n  <circle cx=\"20\" cy=\"10\" r=\"2\" />\n</svg>\n", "🏠": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-house\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" />\n  <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />\n</svg>\n", "🧺": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-washing-machine\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 6h3\" />\n  <path d=\"M17 6h.01\" />\n  <rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\" />\n  <circle cx=\"12\" cy=\"13\" r=\"5\" />\n  <path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\" />\n</svg>\n", "🚌": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-bus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M8 6v6\" />\n  <path d=\"M15 6v6\" />\n  <path d=\"M2 12h19.6\" />\n  <path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\" />\n  <circle cx=\"7\" cy=\"18\" r=\"2\" />\n  <path d=\"M9 18h5\" />\n  <circle cx=\"16\" cy=\"18\" r=\"2\" />\n</svg>\n", "🌐": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-languages\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m5 8 6 6\" />\n  <path d=\"m4 14 6-6 2-3\" />\n  <path d=\"M2 5h12\" />\n  <path d=\"M7 2h1\" />\n  <path d=\"m22 22-5-10-5 10\" />\n  <path d=\"M14 18h6\" />\n</svg>\n", "📐": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-ruler\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\" />\n  <path d=\"m14.5 12.5 2-2\" />\n  <path d=\"m11.5 9.5 2-2\" />\n  <path d=\"m8.5 6.5 2-2\" />\n  <path d=\"m17.5 15.5 2-2\" />\n</svg>\n", "🕒": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-clock\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 6v6l4 2\" />\n</svg>\n", "🤝": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg\"\n  class=\"lucide lucide-handshake\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m11 17 2 2a1 1 0 1 0 3-3\" />\n  <path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\" />\n  <path d=\"m21 3 1 11h-2\" />\n  <path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\" />\n  <path d=\"M3 4h8\" />\n</svg>\n", "house": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-house\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" />\n  <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />\n</svg>\n", "chart-no-axes-column": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-chart-no-axes-column\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 21v-6\" />\n  <path d=\"M12 21V3\" />\n  <path d=\"M19 21V9\" />\n</svg>\n", "settings-2": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-settings-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M14 17H5\" />\n  <path d=\"M19 7h-9\" />\n  <circle cx=\"17\" cy=\"17\" r=\"3\" />\n  <circle cx=\"7\" cy=\"7\" r=\"3\" />\n</svg>\n", "grip-vertical": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-grip-vertical\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"9\" cy=\"12\" r=\"1\" />\n  <circle cx=\"9\" cy=\"5\" r=\"1\" />\n  <circle cx=\"9\" cy=\"19\" r=\"1\" />\n  <circle cx=\"15\" cy=\"12\" r=\"1\" />\n  <circle cx=\"15\" cy=\"5\" r=\"1\" />\n  <circle cx=\"15\" cy=\"19\" r=\"1\" />\n</svg>\n", "ellipsis": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-ellipsis\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"1\" />\n  <circle cx=\"19\" cy=\"12\" r=\"1\" />\n  <circle cx=\"5\" cy=\"12\" r=\"1\" />\n</svg>\n", "bell": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-bell\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" />\n  <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />\n</svg>\n", "calendar-days": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-calendar-days\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M8 2v3\" />\n  <path d=\"M16 2v3\" />\n  <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M8 13h.01\" />\n  <path d=\"M12 13h.01\" />\n  <path d=\"M16 13h.01\" />\n  <path d=\"M8 17h.01\" />\n  <path d=\"M12 17h.01\" />\n  <path d=\"M16 17h.01\" />\n</svg>\n", "clock": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-clock\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 6v6l4 2\" />\n</svg>\n", "rotate-ccw": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-rotate-ccw\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" />\n  <path d=\"M3 3v5h5\" />\n</svg>\n", "info": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-info\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 16v-4\" />\n  <path d=\"M12 8h.01\" />\n</svg>\n", "chevron-down": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-chevron-down\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m6 9 6 6 6-6\" />\n</svg>\n", "plus": "<svg aria-hidden=\"true\" focusable=\"false\" class=\"activity-svg ui-svg\"\n  class=\"lucide lucide-plus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 12h14\" />\n  <path d=\"M12 5v14\" />\n</svg>\n"};
const activityIconChoices=[["💧", "Water"], ["🚶", "Walk"], ["📖", "Read"], ["🧘", "Yoga"], ["🪷", "Meditation"], ["✨", "General"], ["🫧", "Skincare"], ["💪", "Workout"], ["🏋️", "Gym"], ["🍎", "Fruit"], ["🍳", "Meal"], ["📝", "Journal"], ["✍️", "Write"], ["🏃", "Run"], ["🚴", "Cycle"], ["🏊", "Swim"], ["📚", "Study"], ["😴", "Sleep"], ["🌅", "Wake up"], ["🧹", "Clean"], ["💻", "Code"], ["🎵", "Music"], ["🌱", "Garden"], ["🐾", "Pet"], ["🛒", "Shopping"], ["💼", "Work"], ["💰", "Budget"], ["💊", "Medicine"], ["📞", "Call"], ["☕", "Coffee"], ["🥗", "Salad"], ["🥕", "Vegetables"], ["💌", "Email"], ["🎨", "Art"], ["📷", "Photography"], ["🎮", "Gaming"], ["🧩", "Puzzles"], ["🎯", "Goals"], ["🦷", "Dental care"], ["❤️", "Health"], ["🩺", "Checkup"], ["🏠", "Home"], ["🧺", "Laundry"], ["🚌", "Travel"], ["🌐", "Language"], ["📐", "Practice"], ["🕒", "Time"], ["🤝", "Help"]];
activityIcons['chevron-left']="<!-- @license lucide-static v1.76.0 - ISC -->\n<svg class=\"activity-svg\" aria-hidden=\"true\" focusable=\"false\"\n  class=\"lucide lucide-chevron-left\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m15 18-6-6 6-6\" />\n</svg>\n";
function activityIcon(value){return activityIcons[value]||esc(value)}
let addCategory='Wellbeing',addSelection=new Set(),editFromLibrary=false;
function startAddLibrary(){editFromLibrary=false;addCategory='Wellbeing';addSelection=new Set();activityScreen='add';page='Home';draft=null;render();window.scrollTo(0,0);document.querySelector('.add-library h1')?.focus({preventScroll:true});}
function addLibrary(){
 const existing=new Set(state.habits.map(h=>h.name.trim().toLocaleLowerCase()));
 const selected=starterActivities.filter((a,i)=>addSelection.has(i)&&!existing.has(a.name.toLocaleLowerCase()));
 return `<section class="card activity-editor add-library"><header class="page-header"><button class="settings-back" data-action="back-list" aria-label="${manage?'Back to Manage activities':'Back to Home'}">${activityIcon('chevron-left')}</button><h1 tabindex="-1">Add activity</h1><span aria-hidden="true"></span></header><p class="muted library-intro">Choose activities below or create your own.</p><button class="btn outline library-own" data-action="add-own">${activityIcon('plus')} Create your own</button><div class="starter-categories" role="group" aria-label="Activity category">${starterCategories.map(c=>`<button type="button" data-add-category="${c}" aria-pressed="${addCategory===c}">${c}</button>`).join('')}</div><div class="starter-section-head"><h2>${addCategory}</h2><span class="muted" role="status">${selected.length} selected</span></div><div class="library-catalog">${starterActivities.map((a,i)=>{if(a.category!==addCategory)return '';const added=existing.has(a.name.toLocaleLowerCase()),picked=addSelection.has(i)&&!added;return `<button type="button" class="library-choice" data-add-starter="${i}" aria-label="${added?'Already added: ':''}${esc(a.name)}" aria-pressed="${picked}" ${added?'disabled':''}><span class="library-icon">${activityIcon(a.icon)}</span><span class="library-name">${esc(a.name)}</span><span class="library-state">${added?'Added':picked?'Selected':'Add'}</span></button>`}).join('')}</div><p class="muted library-note">Added activities repeat daily. Change their schedule in Manage.</p><button type="button" class="btn fullbtn" data-action="add-library-submit" ${selected.length?'':'disabled'}>Add ${selected.length||''} ${selected.length===1?'activity':'activities'}</button></section>`;
}
function home() {
  if (activityScreen === 'add') return addLibrary();
  if (activityScreen === 'edit') return editScreen();
  if (activityScreen === 'schedule') return scheduleScreen();

  const summary = stats(today);
  const habits = manage ? state.habits : todays().filter(h=>!done(h,dayKey));
  const completed = manage ? [] : todays().filter(h=>done(h,dayKey));
  const rowHint = manage ? 'Drag to reorder · Tap to edit.' : 'Tap an activity to complete it. Undo from Completed.';
  return `<section class="card today-card ${manage?'is-managing':''}">
    ${manage?`<header class="page-header"><button class="settings-back" data-action="manage" aria-label="Back to Home">${activityIcon('chevron-left')}</button><h1 tabindex="-1">Manage activities</h1><span aria-hidden="true"></span></header><div class="divider"></div>`:`<div class="head today-head">
      <div><h1 class="title today-title">${manage?'Manage activities':'Today'}</h1><div class="muted">${manage?state.habits.length+' activities':formatLong(today)}</div></div>
      <div class="home-activity-actions">
        <button class="btn outline tiny" data-action="manage" aria-pressed="${manage}">${manage?'Done':'Manage'}</button>
        <button class="btn tiny" data-action="add" aria-label="Add activity">+ Add</button>
      </div>
    </div>`}
    ${manage?'':`<div class="home-summary"><div class="today-count">${summary.done} of ${summary.total} complete</div><span class="home-rate">${summary.rate}%</span></div>
    <div class="progress today-track" role="progressbar" aria-label="Today's activities completed" aria-valuenow="${summary.rate}"><div style="width:${summary.rate}%"></div></div>
    `}<div class="home-section-line"><h2>${manage?'Your routine':'Up next'}</h2><span class="muted">${manage?habits.length:summary.total-summary.done}${manage?' activities':' left'}</span>${manage?'<button class="btn outline tiny" data-action="add" aria-label="Add activity">+ Add</button>':''}</div><p class="muted home-hint">${rowHint}</p>
    <div class="today-list">${habits.map(habit => {
      const complete = !manage && done(habit, dayKey);
      const name = `<span class="activity-icon" aria-hidden="true">${activityIcon(habit.icon)}</span>
        <span class="label">${esc(habit.name)}${manage?`<small class="manage-frequency">${habit.paused?'Paused · ':''}${habit.days.every(Boolean)?'Daily':habit.days.join('')==='1111100'?'Weekdays':habit.days.map((v,i)=>v?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:null).filter(Boolean).join(', ')}</small>`:''}</span>`;
      return `<div class="activity sortable-row home-activity ${complete?'done':''}" data-sort-id="${habit.id}">
        ${manage ? `<span class="drag-handle" role="button" aria-label="Move ${esc(habit.name)} with the up or down arrow keys" tabindex="0">${activityIcon('grip-vertical')}</span><button type="button" class="home-checkin home-manage-name" data-edit="${habit.id}" aria-label="Edit ${esc(habit.name)}">${name}</button>` :
          `<button type="button" class="home-checkin activity-toggle ${complete?'is-complete':''}" data-home-complete="${habit.id}" aria-pressed="${complete}" aria-label="${complete?'Undo completion of':'Complete'} ${esc(habit.name)}">${name}</button>`}
        ${manage?`
          <button class="home-edit" data-edit="${habit.id}" aria-label="Edit ${esc(habit.name)}">${activityIcon('ellipsis')}</button>`:''}
      </div>`;
    }).join('') || `<div class="home-empty"><strong>${summary.total?'All done for today':'Start your routine'}</strong><span>${summary.total?'Your completed activities are saved below.':'Add an activity to get started.'}</span></div>`}</div>
  ${manage&&undoOrder?'<div class="manage-undo"><span class="muted">Activity moved</span><button class="btn outline tiny" data-action="undo-move">Undo move</button></div>':''}</section>${!manage&&completed.length?`<details id="completedTasks" class="card completed-card" ${completedExpanded?'open':''}><summary><span class="title">Completed</span><span class="completed-count muted">${completed.length}</span><span class="completed-chevron" aria-hidden="true"></span></summary><p class="muted completed-hint">Tap anywhere on a row to undo.</p><div class="today-list">${completed.map(h=>`<div class="activity home-activity done"><button type="button" class="home-checkin activity-toggle is-complete" data-home-complete="${h.id}" aria-pressed="true" aria-label="Undo completion of ${esc(h.name)}"><span class="activity-icon">${activityIcon(h.icon)}</span><span class="label">${esc(h.name)}</span><span class="completed-undo" aria-hidden="true">Undo</span></button></div>`).join('')}</div></details>`:''}`;
}
function scheduleScreen(){const y=scheduleMonth.getFullYear(),m=scheduleMonth.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,total=new Date(y,m+1,0).getDate(),count=draft.days.filter(Boolean).length,skips=draft.skips||[],freq=count===7?'daily':draft.days.every((v,i)=>v===(i<5?1:0))?'weekdays':'custom';return `<div class="subhead"><button class="backbtn" data-action="back-edit" aria-label="Back to edit">←</button><h2>Activity Schedule</h2></div><section class="card editcard"><div class="muted">Choose when to track this activity</div><h3 class="sectitle">Repeat</h3><div class="seg">${[['daily','Daily'],['weekdays','Weekdays'],['custom','Custom']].map(([v,n])=>`<button data-repeat="${v}" class="${scheduleMode===v?'active':''}">${n}</button>`).join('')}</div><div class="head topspace"><h3 class="sectitle">Active days</h3><span class="muted">${count} days / week</span></div><div class="daysrow">${['M','T','W','T','F','S','S'].map((n,i)=>`<button data-day="${i}" class="daypill ${draft.days[i]?'on':''}" aria-pressed="${!!draft.days[i]}">${n}</button>`).join('')}</div><div class="divider"></div><button class="setting-link" data-action="calendar-toggle"><span class="setting-icon">▦</span><span class="grow"><b>Skip specific dates</b><small>${skips.length} dates excluded</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${calendarOpen?'rotate(180deg)':'none'}"><path d="m6 9 6 6 6-6"/></svg></button>${calendarOpen?`<div class="exception-calendar"><div class="calendar-head"><button class="btn ghost" data-action="schedule-prev" aria-label="Previous month">‹</button><b>${scheduleMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button class="btn ghost" data-action="schedule-next" aria-label="Next month">›</button>${(y!==today.getFullYear()||m!==today.getMonth())?'<button class="btn outline tiny" data-action="schedule-today">Today</button>':''}</div>${calendarPickerOpen?`<input type="month" class="track-calendar-input" id="historyMonthPicker" value="${y}-${String(m+1).padStart(2,'0')}" max="${dayKey.slice(0,7)}">`:''}<div class="cal">${['M','T','W','T','F','S','S'].map(d=>`<span class="dow">${d}</span>`).join('')}${Array.from({length:first},()=>'<span></span>').join('')}${Array.from({length:total},(_,i)=>{let key=iso(new Date(y,m,i+1));return `<button class="exception-day ${skips.includes(key)?'skipped':''}" data-skip="${key}" aria-pressed="${skips.includes(key)}">${i+1}</button>`}).join('')}</div><p class="note">Tap a date to skip it. Tap again to restore.</p></div>`:''}<button class="btn fullbtn" data-action="save-schedule" ${count?'':'disabled'}>Save schedule</button></section>`}
function editScreen() {
  const title = editNew ? 'Add activity' : 'Edit activity';
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const skips = [...(draft.skips ?? [])].sort();
  return `<section class="card editcard activity-editor">
    <header class="activity-editor-header page-header">
      <button type="button" class="settings-back" data-action="back-list" aria-label="${editFromLibrary?'Back to Add activity':manage?'Back to Manage activities':'Back to Home'}">${activityIcon('chevron-left')}</button>
      <h1>${title}</h1><span aria-hidden="true"></span>
    </header>
    <label class="editor-label" for="editName">Activity name</label>
    <div class="editor-name">
      <span id="suggestedIcon" aria-hidden="true">${activityIcon(draft.iconManual?draft.icon:editNew?suggestedActivityIcon(draft.name):draft.icon)}</span>
      <input id="editName" class="field" maxlength="80" value="${esc(draft.name)}" placeholder="Activity name">
    </div>
    <details class="activity-icon-picker"><summary>Change icon</summary><button type="button" class="btn outline tiny" data-action="auto-icon">Suggest from activity name</button><div class="activity-icon-grid">${activityIconChoices.map(([value,label])=>`<button type="button" data-pick-icon="${esc(value)}" aria-label="Choose ${label} icon" aria-pressed="${draft.icon===value}">${activityIcon(value)}<small>${label}</small></button>`).join('')}</div></details><fieldset class="editor-repeat">
      <legend>Repeat on</legend>
      <div class="editor-days">${days.map((day,index)=>`<label class="editor-day">
        <input type="checkbox" class="sr-only" data-editor-day aria-label="${day}" ${draft.days[index]?'checked':''}>
        <span aria-hidden="true">${day.slice(0,2)}</span>
      </label>`).join('')}</div>
    </fieldset>
    <details id="editSkippedDates" class="editor-skips">
      <summary><span>Skipped dates</span><span class="muted">${skips.length||'None'}</span></summary>
      <label for="editSkipDate" class="editor-label">Choose a date to skip</label>
      <div class="editor-skip-entry">
        <input id="editSkipDate" class="field" type="date" min="${dayKey}">
        <button type="button" class="btn outline tiny" data-action="add-skip-date" aria-label="Add skipped date">Add</button>
      </div>
      ${skips.length?`<ul class="editor-skip-list">${skips.map(date=>`<li>
        <span>${format(dateFrom(date))}</span>
        <button type="button" class="btn ghost tiny" data-skip="${esc(date)}" aria-label="Remove ${format(dateFrom(date))}">Remove</button>
      </li>`).join('')}</ul>`:''}
    </details>
    <div class="editor-options">
      <label class="setting-row"><b>Reminder</b><input type="checkbox" class="switch" role="switch" id="editReminder" ${draft.reminder?'checked':''}></label>
      <label class="setting-row editor-time" ${draft.reminder?'':'hidden'}><span>Reminder time <small id="reminderTimeLabel" class="muted">${formatReminderTime(draft.time||'07:00')}</small></span><input type="time" id="editTime" class="field timefield" value="${esc(draft.time||'07:00')}" ${draft.reminder?'':'disabled'}></label>
      <p class="muted small">Reminder times are saved here. This version does not send notifications.</p>
      <label class="setting-row"><b>Pause activity</b><input type="checkbox" class="switch" role="switch" id="editPaused" ${draft.paused?'checked':''}></label>
    </div>
    <p id="editError" class="editor-error" role="alert" hidden></p>
    <button class="btn fullbtn" data-action="save-edit">${editNew?'Add activity':'Save changes'}</button>
    ${editNew?'':`<button class="deletebtn" data-action="ask-delete">Delete activity</button>`}
    ${deleteConfirm?`<div class="insight">Delete this activity and its history?
      <div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-delete">Cancel</button><button class="btn tiny" data-action="delete-edit">Delete</button></div>
    </div>`:''}
  </section>`;
}

function routine(){if(activityScreen==='edit')return editScreen();if(activityScreen==='schedule')return scheduleScreen();let dates=Array.from({length:7},(_,i)=>dateAdd(weekStart,i+trackWeekOffset*7));return `<section class="card"><button class="manage-toggle" data-action="manage" aria-expanded="${manage}"><span><b class="title">Manage Activities</b><small class="muted" style="display:block;margin-top:5px">${state.habits.length} activities</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>${manage?`<div class="divider"></div><div class="head"><span></span><button class="btn tiny" data-action="add">+ Add</button></div><div id="sortable">${state.habits.map(h=>`<div class="manage-row sortable-row" data-sort-id="${h.id}"><span class="drag-handle" role="button" aria-label="Move activity" tabindex="0">${activityIcon('grip-vertical')}</span><span class="activity-icon">${activityIcon(h.icon)}</span><span class="manage-name" style="${h.paused?'color:#9aa99e':''}">${esc(h.name)}<small class="muted" style="display:block;margin-top:3px">${h.days.every(Boolean)?'Daily':h.days.join('')==='1111100'?'Weekdays':h.days.map((v,i)=>v?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:null).filter(Boolean).join(', ')}</small>${h.paused?'<small class="muted" style="display:block">Paused</small>':''}</span><button class="editicon" aria-label="Edit ${esc(h.name)}" data-edit="${h.id}">✎</button></div>`).join('')}</div>`:''}</section><section class="card"><div class="head"><div><div class="title">Track Activities</div><div class="muted" style="margin-top:5px">Weekly activity history</div></div></div><div class="track-nav global-track-nav"><button class="track-arrow" data-action="track-prev" aria-label="Previous week">‹</button><button class="track-date" data-action="track-calendar" aria-label="Choose week"><span>${format(dates[0])} – ${format(dates[6])}</span></button><button class="track-arrow" data-action="track-next" aria-label="Next week">›</button></div>${trackCalendarOpen?`<input class="track-calendar-input" type="date" id="trackDatePicker" value="${iso(dates[0])}" aria-label="Select date to navigate to week">`:''}${trackWeekOffset!==0?`<div class="global-today-wrap"><button class="global-today" data-action="track-today">Today</button></div>`:''}<div class="tracker-layout"><div class="tracker-fixed"><div class="tracker-head" style="justify-content:flex-start">Activity</div>${state.habits.filter(h=>!h.paused).map(h=>`<div class="tracker-name" title="${esc(h.name)}"><span>${activityIcon(h.icon)}</span><span>${esc(h.name)}</span></div>`).join('')}</div><div class="tracker-days" id="trackerDays"><div class="tracker-day-grid"><div class="tracker-day-row">${dates.map(d=>`<div class="tracker-head ${iso(d)===dayKey?'today':''}" data-today-column="${iso(d)===dayKey?'true':'false'}"><span>${d.toLocaleDateString('en-US',{weekday:'short'}).slice(0,1)}</span><b>${d.getDate()}</b></div>`).join('')}</div>${state.habits.filter(h=>!h.paused).map(h=>`<div class="tracker-day-row">${dates.map(d=>`<div class="tracker-cell ${iso(d)===dayKey?'today':''}">${statusBox(activityDayStatus(h,d))}</div>`).join('')}</div>`).join('')}</div></div></div><div class="tracker-guide">${globalStatusGuide()}</div><p class="ai-text">${insightSparkle()}${aiInsight(stats(today),todays().filter(h=>!done(h,dayKey)))}</p></section>`}

function periodRange(offset=periodOffset){
 let start,end;
 if(period==='week'){start=dateAdd(startWeek(today),offset*7);end=dateAdd(start,6)}
 else if(period==='month'){start=new Date(today.getFullYear(),today.getMonth()+offset,1);end=new Date(start.getFullYear(),start.getMonth()+1,0)}
 else{start=new Date(today.getFullYear()+offset,0,1);end=new Date(today.getFullYear()+offset,11,31)}
 return {start,end,valid:start<=today};
}
function periodStats(offset){
 const r=periodRange(offset);if(!r.valid)return {rate:null,done:0,total:0};
 let total=0,completed=0;
 for(let d=new Date(r.start);d<=r.end&&d<=today;d=dateAdd(d,1)){
  const st=stats(d);total+=st.total;completed+=st.done;
 }
 return {rate:total?Math.round(completed/total*100):null,done:completed,total};
}
function calendarStatus(d){
 if(d>today)return 'future';
 const st=stats(d);
 if(!st.total)return 'rest';
 if(st.done===st.total)return 'completed';
 if(st.done>0)return 'partial';
 if(iso(d)===dayKey)return 'today';
 return 'missed';
}
function activityDayStatus(h,d){if(!scheduled(h,d))return 'rest';const k=iso(d);if(done(h,k))return 'completed';if(k<dayKey)return 'missed';return 'pending'}
const activityStatuses = {
  completed: { label:'Completed', symbol:'✓' },
  missed: { label:'Missed', symbol:'×' },
  pending: { label:'Pending', symbol:'' },
  partial: { label:'Partially completed', symbol:'◐' },
  rest: { label:'Not scheduled', symbol:'–' },
};
function statusBox(status) {
  const { label, symbol } = activityStatuses[status];
  return `<span class="status-box ${status}" role="img" aria-label="${label}" title="${label}">${status==='missed'?'<span aria-hidden="true">×</span>':''}</span>`;
}
function statusGuide() {
  return `<div class="status-guide" aria-label="Status guide">${Object.entries(activityStatuses).map(([status, { label }]) =>
    `<span class="guide-entry">${statusBox(status)}<span>${label}</span></span>`).join('')}</div>`;
}
function globalStatusGuide(){return `<details class="global-status-guide"><summary>Status Guide <svg class="manage-chevron guide-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${statusGuide()}</details>`}
function globalPeriodNav(title){const r=periodRange();return `<div class="global-nav-head"><b class="title">${title}</b><div class="global-view-switch" role="group" aria-label="Progress and calendar period">${['week','month','year'].map(p=>`<button class="${period===p?'active':''}" data-period="${p}" aria-label="${p}" aria-pressed="${period===p}">${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div></div><div class="global-date-nav"><button class="global-arrow" data-action="prev-period" aria-label="Previous ${period}">‹</button><button class="global-date-label" data-action="period-picker" aria-label="Choose period">${period==='year'?r.start.getFullYear():period==='month'?r.start.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):`${format(r.start)} – ${format(r.end)}`}</button><button class="global-arrow" data-action="next-period" aria-label="Next ${period}" ${periodOffset>=0?'disabled':''}>›</button></div>${periodOffset!==0?`<div class="global-today-wrap"><button type="button" class="global-today" data-action="period-today">Today</button></div>`:``}${periodPickerOpen?`<input type="date" class="track-calendar-input" id="periodDatePicker" aria-label="Choose date" value="${selectedDate||iso(r.start)}" max="${dayKey}">`:``}`}

function progressEmoji(rate){if(rate===null)return ['🌱','Ready to begin'];if(rate===100)return ['🥳','Goal achieved!'];if(rate>=80)return ['🤩','Amazing work!'];if(rate>=60)return ['😎','Great going!'];if(rate>=40)return ['😊','Making progress!'];if(rate>=20)return ['🙂','Keep going!'];return ['🌱','Getting started'];}
function moveProgressPeriod(delta) {
  const nextOffset = periodOffset + delta;
  if ((delta > 0 && nextOffset > 0) || nextOffset === periodOffset) return;
  const { start } = periodRange(nextOffset);
  const dayIndex = displayWeekday(selectedDate ? dateFrom(selectedDate) : today);
  selectedDate = nextOffset === 0 ? dayKey : iso(period === 'week' ? dateAdd(start, dayIndex) : start);
  expanded = false;
  periodPickerOpen = false;
  periodOffset = nextOffset;
}
function weeklyDetailGrid(start){
 const days=Array.from({length:7},(_,i)=>dateAdd(start,i));
 const habits=state.habits.filter(h=>days.some(d=>scheduled(h,d)));
 return `<div class="weekly-detail"><div class="weekly-names"><div class="weekly-label">Activity</div>${habits.map(h=>`<div class="weekly-name"><span>${activityIcon(h.icon)}</span><span title="${esc(h.name)}">${esc(h.name)}</span></div>`).join('')}</div><div class="weekly-scroll" id="weeklyDetailScroll"><div class="weekly-days"><div class="weekly-row weekly-header">${days.map(d=>{const key=iso(d),st=stats(d),label=key>dayKey?'Upcoming':st.total?`${st.done} of ${st.total} completed`:'Not scheduled';return `<button class="weekly-day ${key===dayKey?'today':''} ${key===selectedDate?'selected':''}" data-date-select="${key}" aria-label="${formatLong(d)}, ${label}" aria-pressed="${key===selectedDate||key===dayKey}"${key===dayKey?' aria-current="date"':''}><span>${weekdayShort.format(d).slice(0,1)}</span><b>${d.getDate()}</b><small>${key>dayKey||!st.total?'—':st.rate+'%'}</small></button>`}).join('')}</div>${habits.map(h=>`<div class="weekly-row">${days.map(d=>`<div class="weekly-cell ${iso(d)===dayKey?'today':''} ${iso(d)===selectedDate?'selected':''}" data-date-select="${iso(d)}">${statusBox(activityDayStatus(h,d))}</div>`).join('')}</div>`).join('')}</div></div></div>${habits.length?'':'<p class="muted">No activities scheduled this week.</p>'}`;
}
function progressLegend(){return `<div class="progress-legend" aria-label="Progress colors"><span><i class="legend-completed"></i>Completed</span><span>${period==='week'?'<i class="legend-pending"></i>Pending':'<i class="legend-partial"></i>In progress · light to dark'}</span><span><i class="legend-missed" aria-hidden="true">×</i>Missed</span></div>`}
function progress(section){
 const current=periodStats(periodOffset);
 if(section==='score')return `<div class="activity-progress-card">${globalPeriodNav('Progress')}<div class="simple-progress-score" aria-live="polite"><div><span>${current.total?`${current.done} of ${current.total} check-ins`:'No check-ins scheduled'}</span><small>${periodOffset===0?'Scheduled through today':'Scheduled in this period'}</small></div><strong>${current.rate==null?'—':current.rate+'%'}</strong></div></div>`;
 const r=periodRange();let calendar='';
 if(period==='week')calendar=weeklyDetailGrid(r.start);
 if(period==='month'){
  const blank=displayWeekday(r.start),days=r.end.getDate();
  calendar=`<div class="cal">${weekLabels().map(x=>`<div class="dow">${x}</div>`).join('')}${Array.from({length:blank},()=>'<span></span>').join('')}${Array.from({length:days},(_,i)=>{
   const d=new Date(r.start.getFullYear(),r.start.getMonth(),i+1),key=iso(d),status=calendarStatus(d),st=stats(d),label=status==='future'?'Upcoming':st.total?`${st.done} of ${st.total} completed`:'Not scheduled';
   return `<button class="date ${status} ${selectedDate===key?'selected':''}" style="--partial-strength:${10+st.rate*.3}%" data-date-select="${key}" aria-label="${formatLong(d)}, ${label}" aria-pressed="${selectedDate===key}"${key===dayKey?' aria-current="date"':''}><span>${d.getDate()}</span>${status==='missed'?'<small class="missed-mark" aria-hidden="true">×</small>':''}</button>`;
  }).join('')}</div>`;
 }
 if(period==='year')calendar=`<div class="year-grid" role="group" aria-label="Months of ${r.start.getFullYear()}">${Array.from({length:12},(_,m)=>{
  const first=new Date(r.start.getFullYear(),m,1),last=new Date(first.getFullYear(),m+1,0);let total=0,completed=0;
  for(let d=new Date(first);d<=last&&d<=today;d=dateAdd(d,1)){const st=stats(d);total+=st.total;completed+=st.done}
  const pct=total?Math.round(completed/total*100):null,selected=selectedDate&&dateFrom(selectedDate).getFullYear()===first.getFullYear()&&dateFrom(selectedDate).getMonth()===m;
  const shade=pct===null?'no-data':completed===total?'full':completed?'some':'none',future=first>today;
  return `<button type="button" class="year-month ${shade} ${selected?'selected':''}" style="--partial-strength:${10+(pct||0)*.3}%" data-month-select="${m}" aria-label="View ${monthYear.format(first)}, ${future?'Upcoming':total?`${completed} of ${total} completed`:'No scheduled check-ins'}" aria-pressed="${!!selected}"${future?' disabled':''}><span class="year-month-name">${monthShort.format(first)}</span>${shade==='none'?'<span class="missed-mark" aria-hidden="true">×</span>':''}<strong>${pct===null?'—':pct+'%'}</strong><small>${future?'Upcoming':total?`${completed} / ${total}`:'No data'}</small></button>`;
 }).join('')}</div>`;
 const sel=selectedDate?dateFrom(selectedDate):null,selectedInRange=sel&&iso(sel)>=iso(r.start)&&iso(sel)<=iso(r.end);
 const st=sel?stats(sel):null,upcoming=selectedDate>dayKey;
 const detail=selectedInRange&&period==='month'?`<div class="detail simple-date-detail"><button class="detailhead" data-action="expand" aria-expanded="${expanded}" aria-controls="progressDayDetails"><b class="small">${formatLong(sel)}</b><span class="detail-count">${upcoming?'Upcoming':st.total?`${st.done} of ${st.total}`:'Not scheduled'}</span>${activityIcon('chevron-down')}</button><div id="progressDayDetails"${expanded?'':' hidden'}>${getScheduled(sel).map(h=>`<div class="detailrow"><span class="progress-activity">${activityIcon(h.icon)}<span>${esc(h.name)}</span></span>${statusBox(activityDayStatus(h,sel))}</div>`).join('')||'<p class="muted">No activities scheduled for this day.</p>'}</div></div>`:'';
 return `<div class="activity-calendar-card">${calendar}${progressLegend()}${detail}</div>`;
}
function progressPage(){return `<section class="card unified-progress-card" data-progress-view="${period}">${progress('score')}${progress('calendar')}</section>`;}
function settings(){let s=state.settings;return `<section class="card settings-card"><div class="head settings-header"><button class="settings-back" data-page="Home" aria-label="Back to Home">${activityIcon('chevron-left')}</button><h1 class="title" tabindex="-1">App Setting</h1><span aria-hidden="true"></span></div><div class="divider"></div>${themePicker()}<div class="section">NOTIFICATIONS</div><p class="muted notification-note">Preferences only. Notifications are not sent yet.</p><label class="setting-row"><span><div class="setting-label">${activityIcon('bell')} Daily reminders</div><div class="muted">Activity reminder preference</div></span><input class="switch" type="checkbox" data-setting="reminders" ${s.reminders?'checked':''}></label><label class="setting-row"><span><div class="setting-label">${activityIcon('chart-no-axes-column')} Daily summary</div><div class="muted">Daily completion recap preference</div></span><input class="switch" type="checkbox" data-setting="summary" ${s.summary?'checked':''}></label><div class="divider"></div><div class="section">PREFERENCES</div><div class="setting-row"><span class="setting-label">${activityIcon('calendar-days')} Start of week</span><select class="field" data-setting="weekStart" aria-label="Start of week"><option value="monday" ${s.weekStart==='monday'?'selected':''}>Monday</option><option value="sunday" ${s.weekStart==='sunday'?'selected':''}>Sunday</option></select></div><div class="setting-row"><span class="setting-label">${activityIcon('clock')} Time format</span><select class="field" data-setting="timeFormat" aria-label="Time format"><option value="12" ${s.timeFormat==='12'?'selected':''}>12-hour</option><option value="24" ${s.timeFormat==='24'?'selected':''}>24-hour</option></select></div><div class="divider"></div><div class="section">DATA & APP</div><div class="setting-row"><div><div class="setting-label">Activity backup</div><div class="muted">Move your routine and history between browsers.</div></div><div class="btnrow"><button class="btn outline tiny" data-action="export-backup">Export</button><button class="btn outline tiny" data-action="import-backup">Import</button></div></div><input type="file" id="backup-file" accept=".json,application/json" hidden><p id="backup-message" class="small" role="status"></p><div class="setting-row"><span class="setting-label"><svg class="evola-sprout-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 52V29"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#DDF2E7"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9EBD7"/><path d="M23 52H39"/></svg> View welcome</span><button class="btn outline tiny" data-action="welcome">Open</button></div><div class="setting-row"><span class="setting-label">${activityIcon('rotate-ccw')} Reset progress</span><button class="btn outline tiny" data-action="reset">Reset</button></div>${resetOpen?`<div class="insight">This permanently clears locally recorded activity completions, not your routine.<div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-reset">Cancel</button><button class="btn tiny" data-action="confirm-reset">Confirm reset</button></div></div>`:''}<div class="setting-row"><span class="setting-label">${activityIcon('info')} About Evola</span><button class="btn outline tiny" data-action="about">${aboutOpen?'Hide':'View'}</button></div>${aboutOpen?'<div class="insight">Evola helps you build routines and track consistency. Your activities are stored in this browser. Export a backup to move them to another device. Notifications are not available yet.</div>':''}</section>`}
const themes = {
  mint: 'Mint',
  ocean: 'Ocean',
  lavender: 'Lavender',
  dusk: 'Dusk · Dark',
  aurora: 'Aurora',
  sorbet: 'Sunset Sorbet',
  ink: 'Midnight Ink',
  glacier: 'Glacier',
  matcha: 'Matcha',
  rose: 'Rose Quartz',
  dune: 'Golden Dune',
  orchid: 'Orchid Night',
  lagoon: 'Deep Lagoon',
  mono: 'Graphite',
};

function selectedTheme() {
  const theme = state.settings.theme;
  return Object.hasOwn(themes, theme) ? theme : 'mint';
}

function appearanceSelect(key,label,current,options){return `<details class="appearance-picker" data-appearance-key="${key}"><summary><span>${label}</span><span class="appearance-current">${esc(options.find(o=>o[0]===current)?.[1]||options[0][1])}</span>${activityIcon('chevron-down')}</summary><div class="appearance-options" role="group" aria-label="${label}">${options.map(([value,name,description])=>`<button type="button" data-appearance="${key}" data-value="${value}" aria-pressed="${current===value}"><span>${esc(name)}</span>${description?`<small>${esc(description)}</small>`:''}</button>`).join('')}</div></details>`}
function selectedAppIcon(){return Object.hasOwn(appIcons,state.settings.appIcon)?state.settings.appIcon:'sprout'}
function appIconPicker(){const current=selectedAppIcon();return `<details class="appearance-picker app-icon-picker" data-appearance-key="appIcon"><summary><span>App icon</span><span class="appearance-current"><img src="${appIcons[current].path}/icon-32.png" alt="" width="26" height="26">${appIcons[current].name}</span>${activityIcon('chevron-down')}</summary><div class="appearance-options" role="group" aria-label="App icon choices">${Object.entries(appIcons).map(([key,icon])=>`<button type="button" data-appearance="appIcon" data-value="${key}" aria-pressed="${key===current}"><img src="${icon.path}/icon-192.png" alt="" width="48" height="48"><span>${icon.name}</span></button>`).join('')}</div></details>`}
function applyAppIcon(){
 const key=selectedAppIcon(),root=document.documentElement;if(root.dataset.appIcon===key)return;root.dataset.appIcon=key;
 document.querySelectorAll('.evola-outline-mark').forEach(icon=>{icon.outerHTML=appIcons[key].headerSvg;});
 document.querySelectorAll('link[rel="icon"],link[rel="shortcut icon"]').forEach(link=>{link.href=appIcons[key].path+'/icon-32.png';link.type='image/png';});
 const apple=document.querySelector('link[rel="apple-touch-icon"]');if(apple)apple.href=appIcons[key].path+'/icon-180.png';
 const manifest=document.querySelector('link[rel="manifest"]');if(manifest)manifest.href='manifests/'+key+'.webmanifest';
}
function themePicker(){const s=state.settings;return `<div class="section">APPEARANCE</div>${appearanceSelect('theme','Theme',selectedTheme(),Object.entries(themes))}${appIconPicker()}${appearanceSelect('iconStyle','Icon style',s.iconStyle,[['outline','Clean outline','Crisp, minimal icons'],['duotone','Soft duotone','Soft tint with outline icons']])}${appearanceSelect('strikeStyle','Strike style',s.strikeStyle,[['simple','Simple','Clean, thin line'],['adaptive','Adaptive','Textured, theme-colored line']])}${s.strikeStyle==='adaptive'?`<div class="adaptive-options"><label for="strikeWidth" class="setting-row"><span>Line width</span><output>${s.strikeWidth} px</output></label><input id="strikeWidth" type="range" min="1" max="5" step="0.5" value="${s.strikeWidth}" data-setting="strikeWidth" aria-label="Adaptive strike line width"><label class="setting-row"><span>Sparkles</span><input class="switch" type="checkbox" data-setting="strikeSparkles" ${s.strikeSparkles?'checked':''}></label><div class="strike-sample" aria-hidden="true"><span class="label">Activity completed</span></div></div>`:''}<div class="divider"></div>`}

function applyTheme() {
  applyAppIcon();
  const root = document.documentElement;
  const theme = selectedTheme();
  root.dataset.iconStyle=state.settings.iconStyle==='outline'?'outline':'duotone';
  root.dataset.strikeSparkles=String(!!state.settings.strikeSparkles);
  root.style.setProperty?.('--strike-width',(state.settings.strikeWidth||2)+'px');
  root.dataset.strikeStyle=state.settings.strikeStyle==='adaptive'?'adaptive':'simple';
  if (root.dataset.theme === theme) return;
  root.dataset.theme = theme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.content = theme === 'mint' ? '#f3f8f5' : getComputedStyle(root).getPropertyValue('--theme-page').trim();
  }
}

document.addEventListener('change', ({target}) => {
  if (target.id !== 'appTheme' || !Object.hasOwn(themes, target.value)) return;
  state.settings.theme = target.value;
  applyTheme();
  save();
});

function render(revealDate = false) {
  document.documentElement.dataset.screen=page==='Settings'?'settings':page==='Home'?(activityScreen==='list'&&manage?'manage':activityScreen):'list';
  applyTheme();
  const skippedDatesOpen = document.getElementById('editSkippedDates')?.open;
  const oldGrid = document.getElementById('weeklyDetailScroll');
  const oldSelection = oldGrid?.querySelector('.weekly-day.selected')?.dataset.dateSelect;
  const scrollLeft = oldGrid?.scrollLeft ?? 0;
  const guideOpen = document.querySelector('.activity-calendar-card .global-status-guide')?.open;
  document.getElementById('topSettings').style.display=page==='Settings'||activityScreen!=='list'?'none':'';
  navRender();
  document.getElementById('nav').style.display=page==='Home'&&activityScreen!=='list'?'none':'';
  document.getElementById('view').innerHTML=(storageNotice?`<div class="insight" role="status">${esc(storageNotice)}</div>`:'')+(page==='Home'?home():page==='Progress'?progressPage():settings());
  const skippedDates = document.getElementById('editSkippedDates');
  if (skippedDates && skippedDatesOpen) skippedDates.open = true;
  if (guideOpen) {
    const guide = document.querySelector('.activity-calendar-card .global-status-guide');
    if (guide) guide.open = true;
  }
  const grid = document.getElementById('weeklyDetailScroll');
  if (!grid) return;
  grid.scrollLeft = scrollLeft;
  const target = grid.querySelector('.weekly-day.selected');
  if (!target || (!revealDate && oldSelection === target.dataset.dateSelect)) return;
  const bounds = grid.getBoundingClientRect();
  const column = target.getBoundingClientRect();
  if (column.left >= bounds.left && column.right <= bounds.right) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  grid.scrollTo({ left: grid.scrollLeft + column.left - bounds.left - (grid.clientWidth - column.width) / 2,
    behavior: oldGrid && !reduce ? 'smooth' : 'auto' });
}
// Navigation is shared by the top buttons and touch/pen gestures.
let pageSwipe=null,swipeClickUntil=0;
function navigatePage(next,fromSwipe=false){
 if(!['Home','Progress','Settings'].includes(next)||next===page)return;
 const previous=page;
 page=next;activityScreen='list';expanded=false;periodPickerOpen=false;completedExpanded=false;
 if(next==='Progress'&&period==='week')selectedDate=periodOffset===0?dayKey:(selectedDate||iso(periodRange().start));
 render();window.scrollTo(0,0);
 const view=document.getElementById('view');
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const direction=next==='Progress'?1:previous==='Progress'?-1:1;
  view.animate?.([{transform:`translateX(${direction*18}px)`,opacity:.6},{transform:'translateX(0)',opacity:1}],{duration:180,easing:'ease-out'});
 }
 if(!fromSwipe)document.querySelector(`[data-page="${next}"]`)?.focus({preventScroll:true});
 document.getElementById('app-status').textContent=next+' page';
}
function clearPageSwipe(){if(['starter','library'].includes(pageSwipe?.kind)){const cards=pageSwipe.kind==='library'?document.querySelector('.library-catalog'):welcomeSurface.querySelector('.starter-catalog');if(cards)cards.style.transform='';}pageSwipe=null;document.getElementById('view').style.transform='';}
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false){clearPageSwipe();return;}
 swipeClickUntil=0;
 if(!document.getElementById('welcome').hidden){
  if(!['touch','pen','mouse'].includes(e.pointerType)||(e.pointerType==='mouse'&&e.button!==0)||!welcomeSurface.querySelector('.starter-categories')||!e.target.closest('.welcome-panel')||e.target.closest('input,textarea,select,button,summary,form'))return;
  pageSwipe={kind:'starter',id:e.pointerId,x:e.clientX,y:e.clientY,started:Date.now(),locked:false};return;
 }
 if(activityScreen==='add'&&['touch','pen','mouse'].includes(e.pointerType)&&(e.pointerType!=='mouse'||e.button===0)&&e.target.closest('.add-library')&&!e.target.closest('input,textarea,select,button,summary,form,.page-header')){pageSwipe={kind:'library',id:e.pointerId,x:e.clientX,y:e.clientY,started:Date.now(),locked:false};return;}
 const blankMouseTarget=e.target===document.getElementById('view')||e.target===document.body||e.target===document.documentElement||e.target.matches?.('.app,.page-stage');
 if((!['touch','pen'].includes(e.pointerType)&&!(e.pointerType==='mouse'&&e.button===0&&blankMouseTarget))||e.isPrimary===false||!['Home','Progress'].includes(page)||manage||activityScreen!=='list'||!document.getElementById('welcome').hidden)return;
 const inSwipeArea=e.target.closest('#view')||e.target.closest('.app')||e.target===document.body||e.target===document.documentElement;
 if(!inSwipeArea||e.target.closest('input,select,textarea,a,summary,.drag-handle,[contenteditable],.header,.app-navigation'))return;
 pageSwipe={id:e.pointerId,x:e.clientX,y:e.clientY,started:Date.now(),locked:false};
});
document.addEventListener('pointermove',e=>{
 const swipe=pageSwipe;if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 if(!swipe.locked){
  if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){clearPageSwipe();return;}
  if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.5)return;
  swipe.locked=true;
 }
 if(e.cancelable)e.preventDefault();
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const target=swipe.kind==='starter'?welcomeSurface.querySelector('.starter-catalog'):swipe.kind==='library'?document.querySelector('.library-catalog'):document.getElementById('view');if(target)target.style.transform=`translateX(${Math.max(-42,Math.min(42,dx*.2))}px)`;}
},{passive:false});
document.addEventListener('pointerup',e=>{
 const swipe=pageSwipe;if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,locked=swipe.locked;
 clearPageSwipe();
 if(locked){swipeClickUntil=Date.now()+450;if(e.cancelable)e.preventDefault();}
 if(!locked||Math.abs(dx)<64||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-swipe.started>1200)return;
 if(swipe.kind==='library'){const index=starterCategories.indexOf(addCategory)+(dx<0?1:-1);if(index>=0&&index<starterCategories.length){addCategory=starterCategories[index];render();}return;}
 if(swipe.kind==='starter'){const index=starterCategories.indexOf(starterCategory)+(dx<0?1:-1);if(index>=0&&index<starterCategories.length)changeStarterCategory(starterCategories[index],true);return;}
 if(dx<0&&page==='Home')navigatePage('Progress',true);
 else if(dx>0&&page==='Progress')navigatePage('Home',true);
});
document.addEventListener('pointercancel',clearPageSwipe);
document.addEventListener('click',e=>{if(Date.now()<swipeClickUntil){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
window.addEventListener('blur',clearPageSwipe);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPageSwipe()});

document.addEventListener('click',e=>{let t=e.target.closest('button,[data-action],[data-date-select]');if(page==='Progress'&&period==='week'&&selectedDate&&selectedDate!==dayKey&&!e.target.closest('.weekly-days')&&(!t||(!t.dataset.action&&!t.dataset.period&&!t.dataset.page&&!t.dataset.dateSelect))){selectedDate=periodOffset===0?dayKey:'';render();}if(!t)return;if(t.dataset.addCategory){if(starterCategories.includes(t.dataset.addCategory)){addCategory=t.dataset.addCategory;render();document.querySelector(`[data-add-category="${addCategory}"]`)?.focus({preventScroll:true});}return}if(t.dataset.addStarter!==undefined){const i=Number(t.dataset.addStarter),item=starterActivities[i];if(activityScreen!=='add'||!item||state.habits.some(h=>h.name.trim().toLocaleLowerCase()===item.name.toLocaleLowerCase()))return;if(addSelection.has(i))addSelection.delete(i);else addSelection.add(i);render();document.querySelector(`[data-add-starter="${i}"]`)?.focus({preventScroll:true});return}if(t.dataset.appearance){const key=t.dataset.appearance,value=t.dataset.value;const valid=key==='theme'?Object.hasOwn(themes,value):key==='appIcon'?Object.hasOwn(appIcons,value):key==='iconStyle'?['outline','duotone'].includes(value):key==='strikeStyle'&&['simple','adaptive'].includes(value);if(valid){state.settings[key]=value;save();render();document.querySelector(`[data-appearance-key="${key}"] summary`)?.focus({preventScroll:true});}return}if(t.dataset.homeComplete!==undefined){
  if(page!=='Home'||manage||activityScreen!=='list')return;
  const id=Number(t.dataset.homeComplete),habit=todays().find(h=>h.id===id);
  if(!habit)return;
  const complete=!done(habit,dayKey);
  mark(id,dayKey,complete);
  document.querySelector(`[data-home-complete="${id}"]`)?.focus({preventScroll:true});
  document.getElementById('app-status').textContent=`${habit.name} ${complete?'completed':'restored'}.`;
  return;
}if(t.dataset.page){navigatePage(t.dataset.page);return}if(t.dataset.filter){filter=t.dataset.filter;render()}if(t.dataset.period){
  period=t.dataset.period;periodOffset=0;selectedDate=dayKey;expanded=false;periodPickerOpen=false;
  render();
  document.querySelector(`[data-period="${period}"]`)?.focus({preventScroll:true});
  return;
}
if(t.dataset.dateSelect){
  selectedDate=t.dataset.dateSelect;expanded=false;render(true);
  const region=period==='week'?'.weekly-days':'.activity-calendar-card .cal';
  document.querySelector(`${region} [data-date-select="${selectedDate}"]`)?.focus({preventScroll:true});
  return;
}
if(t.dataset.monthSelect!==undefined){
  const month=Number(t.dataset.monthSelect);
  if(!Number.isInteger(month)||month<0||month>11||period!=='year')return;
  if(new Date(today.getFullYear()+periodOffset,month,1)>today)return;
  const year=today.getFullYear()+periodOffset;
  period='month';periodOffset=(year-today.getFullYear())*12+month-today.getMonth();
  selectedDate=periodOffset===0?dayKey:iso(new Date(year,month,1));expanded=false;periodPickerOpen=false;
  render();document.querySelector('[data-period="month"]')?.focus({preventScroll:true});return;
}
if(t.dataset.pickIcon){syncDraft();draft.icon=t.dataset.pickIcon;draft.iconManual=true;render();return}if(t.dataset.edit!==undefined){startEdit(Number(t.dataset.edit));return}if(t.dataset.pause){let h=state.habits.find(h=>h.id===Number(t.dataset.pause));h.paused=!h.paused;save();render()}if(t.dataset.repeat){syncDraft();scheduleMode=t.dataset.repeat;if(scheduleMode==='daily')draft.days=[1,1,1,1,1,1,1];else if(scheduleMode==='weekdays')draft.days=[1,1,1,1,1,0,0];else if(!draft.days.some(Boolean))draft.days=[1,0,0,0,0,0,0];render();return}if(t.dataset.day!==undefined){syncDraft();let i=Number(t.dataset.day);draft.days[i]=draft.days[i]?0:1;scheduleMode='custom';render();return}if(t.dataset.skip){syncDraft();let k=t.dataset.skip;draft.skips??=[];draft.skips=draft.skips.includes(k)?draft.skips.filter(x=>x!==k):[...draft.skips,k];render();return}let a=t.dataset.action;if(!a)return;if(a==='undo-move'){if(undoOrder){const order=new Map(undoOrder.map((id,i)=>[id,i]));state.habits.sort((a,b)=>(order.get(a.id)??1e9)-(order.get(b.id)??1e9));undoOrder=null;save();render();document.getElementById('app-status').textContent='Previous order restored.'}return}if(a==='auto-icon'){syncDraft();draft.iconManual=false;draft.iconAuto=true;draft.icon=suggestedActivityIcon(draft.name);render();return}if(a==='track-prev')trackWeekOffset--;if(a==='track-next')trackWeekOffset++;if(a==='track-today'){trackWeekOffset=0;trackCalendarOpen=false}if(a==='track-calendar')trackCalendarOpen=!trackCalendarOpen;if(a==='manage'){manage=!manage;render();window.scrollTo(0,0);document.querySelector(manage?'.page-header h1':'[data-action=manage]')?.focus({preventScroll:true});return}if(a==='back-list'){activityScreen=editFromLibrary?'add':'list';editFromLibrary=false;page='Home';draft=null;render();window.scrollTo(0,0);return}if(a==='back-edit'){activityScreen='edit';render();window.scrollTo(0,0);return}if(a==='open-schedule'){syncDraft();activityScreen='schedule';render();window.scrollTo(0,0);return}if(a==='save-schedule'){syncDraft();activityScreen='edit';render();window.scrollTo(0,0);return}if(a==='calendar-toggle'){syncDraft();calendarOpen=!calendarOpen}if(a==='schedule-today'){scheduleMonth=new Date(today.getFullYear(),today.getMonth(),1)}if(a==='schedule-prev'){scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()-1,1)}if(a==='schedule-next'){scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()+1,1)}if(a==='add-skip-date'){
  const input=document.getElementById('editSkipDate');
  if(!input.value||input.value<dayKey||!input.checkValidity()){input.focus();return}
  syncDraft();
  if(!draft.skips.includes(input.value))draft.skips.push(input.value);
  render();document.getElementById('editSkipDate')?.focus({preventScroll:true});return;
}
if(a==='save-edit'){syncDraft();
if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(draft.time||'')){
  if(draft.reminder){const error=document.getElementById('editError');error.hidden=false;error.textContent='Choose a valid reminder time.';document.getElementById('editTime')?.focus();return}
  draft.time='07:00';
}
if(!draft.name.trim()||!draft.days.some(Boolean)){
  const error=document.getElementById('editError');
  if(error){error.hidden=false;error.textContent=draft.name.trim()?'Choose at least one day.':'Enter an activity name.'}
  document.querySelector(draft.name.trim()?'[data-editor-day]':'#editName')?.focus();
  return;
}draft.name=draft.name.trim();if(editNew){draft.created=dayKey;if(!draft.iconManual)draft.icon=suggestedActivityIcon(draft.name);const usedIds=new Set(state.habits.map(h=>h.id));draft.id=1;while(usedIds.has(draft.id))draft.id++;state.habits.unshift(draft)}else{let idx=state.habits.findIndex(x=>x.id===editId);if(idx>=0){const old=state.habits[idx];const changed=JSON.stringify([old.days,old.skips,old.paused])!==JSON.stringify([draft.days,draft.skips,draft.paused]);if(changed){const history=old.scheduleHistory||[{effective:old.created||'0001-01-01',days:old.days,skips:old.skips||[],paused:old.paused}];draft.scheduleHistory=[...history.filter(x=>x.effective!==dayKey),{effective:dayKey,days:[...draft.days],skips:[...(draft.skips||[])],paused:draft.paused}]}state.habits[idx]=draft}}save();editFromLibrary=false;activityScreen='list';page='Home';render();window.scrollTo(0,0);return}if(a==='ask-delete'){syncDraft();deleteConfirm=true};if(a==='cancel-delete'){syncDraft();deleteConfirm=false};if(a==='delete-edit'){state.habits=state.habits.filter(x=>x.id!==editId);for(const rec of Object.values(state.records))delete rec[editId];save();activityScreen='list';page='Home';render();window.scrollTo(0,0);return}if(a==='add'){startAddLibrary();return}if(a==='add-own'){startEdit(null,true);return}if(a==='add-library-submit'){if(activityScreen!=='add')return;const items=starterActivities.filter((_,i)=>addSelection.has(i));const count=insertStarterActivities(items);addSelection.clear();activityScreen='list';render();window.scrollTo(0,0);document.getElementById('app-status').textContent=count+' activities added.';return}if(a==='calendar-picker')calendarPickerOpen=!calendarPickerOpen;if(a==='period-picker')periodPickerOpen=!periodPickerOpen;if(a==='calendar-today'){calOffset=0;selectedDate=dayKey;expanded=false}if(a==='prev-month'){calOffset--;selectedDate='';expanded=false}if(a==='next-month'&&calOffset<0){calOffset++;selectedDate='';expanded=false}if(a==='period-today'){periodOffset=0;selectedDate=dayKey;expanded=false;periodPickerOpen=false}
if(a==='prev-period')moveProgressPeriod(-1);
if(a==='next-period')moveProgressPeriod(1);
if(a==='expand')expanded=!expanded;if(a==='reset')resetOpen=true;if(a==='cancel-reset')resetOpen=false;if(a==='confirm-reset'){state.records={};resetOpen=false;save()}if(a==='about')aboutOpen=!aboutOpen;if(a==='export-backup'){exportBackup(state);return}if(a==='import-backup'){document.getElementById('backup-file').click();return}if(a==='welcome'){showWelcome(true);return}render();document.querySelector(`[data-action="${a}"]`)?.focus({preventScroll:true});});document.addEventListener('input',e=>{if(e.target.id==='strikeWidth'){const width=Math.max(1,Math.min(5,Number(e.target.value)||2));state.settings.strikeWidth=width;document.documentElement.style.setProperty('--strike-width',width+'px');const output=document.querySelector('label[for="strikeWidth"] output');if(output)output.textContent=width+' px';return}if(e.target.id==='editName'&&!draft.iconManual&&(editNew||draft.iconAuto)){draft.icon=suggestedActivityIcon(e.target.value);const el=document.getElementById('suggestedIcon');if(el)el.innerHTML=activityIcon(draft.icon)}});document.addEventListener('change',e=>{let t=e.target;if(t.id==='backup-file'){restoreBackup(t.files[0]);return}if(t.id==='historyMonthPicker'&&t.value){const [y,m]=t.value.split('-').map(Number);calOffset=(y-today.getFullYear())*12+m-1-today.getMonth();selectedDate='';calendarPickerOpen=false;render();return}if(t.id==='periodDatePicker'&&t.value){
  if(t.value>dayKey||!t.checkValidity())return;
  const date=dateFrom(t.value);
  periodOffset=period==='week'?Math.round((civilTime(startWeek(date))-civilTime(weekStart))/604800000):
    period==='month'?(date.getFullYear()-today.getFullYear())*12+date.getMonth()-today.getMonth():
    date.getFullYear()-today.getFullYear();
  selectedDate=iso(date);expanded=false;periodPickerOpen=false;render(true);return;
}if(t.id==='trackDatePicker'&&t.value){let picked=startWeek(dateFrom(t.value));trackWeekOffset=Math.round((Date.UTC(picked.getFullYear(),picked.getMonth(),picked.getDate())-Date.UTC(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()))/604800000);trackCalendarOpen=false;render();return}if(t.id==='editReminder'){
  draft.reminder=t.checked;
  const time=document.getElementById('editTime');
  time.disabled=!t.checked;
  time.closest('.editor-time').hidden=!t.checked;
  return;
}if(t.dataset.setting){state.settings[t.dataset.setting]=t.type==='checkbox'?t.checked:t.value;normalizePreferences(state);if(t.dataset.setting==='weekStart'){weekStart=startWeek(today);periodOffset=0;selectedDate=dayKey}save();render();document.querySelector(`[data-setting="${t.dataset.setting}"]`)?.focus({preventScroll:true});}});let scheduleMode='daily';let deleteConfirm=false;function startEdit(id,fromLibrary=false){editFromLibrary=fromLibrary;editId=id;editNew=id===null;let h=state.habits.find(x=>x.id===id);draft=h?JSON.parse(JSON.stringify(h)):{name:'',icon:'✨',days:[1,1,1,1,1,1,1],skips:[],paused:false,created:dayKey,reminder:false,time:'07:00'};scheduleMode=draft.days.every(Boolean)?'daily':draft.days.join('')==='1111100'?'weekdays':'custom';draft.skips??=[];draft.time??='07:00';draft.reminder??=false;deleteConfirm=false;calendarOpen=false;activityScreen='edit';page='Home';render();window.scrollTo(0,0);document.getElementById('editName')?.focus({preventScroll:true});}function syncDraft(){if(!draft)return;const days=document.querySelectorAll('[data-editor-day]');if(days.length)draft.days=Array.from(days,day=>Number(day.checked));const name=document.getElementById('editName'),reminder=document.getElementById('editReminder'),time=document.getElementById('editTime'),paused=document.getElementById('editPaused');if(name)draft.name=name.value;if(reminder)draft.reminder=reminder.checked;if(time)draft.time=time.value;if(paused)draft.paused=paused.checked}
function moveActivity(from,to){if(from===to)return;let i=state.habits.findIndex(h=>h.id===from),j=state.habits.findIndex(h=>h.id===to);if(i<0||j<0)return;undoOrder=state.habits.map(h=>h.id);const [h]=state.habits.splice(i,1);state.habits.splice(j,0,h);save();render()}
let touchDrag=null;
function clearDrag(){if(!touchDrag)return;touchDrag.row.parentElement.classList.remove('is-dropping');touchDrag.row.classList.remove('dragging');touchDrag.row.style.transform='';touchDrag.row.style.zIndex='';touchDrag.row.style.position='';document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));document.querySelectorAll('.sortable-row').forEach(x=>x.style.transform='');touchDrag=null}
document.addEventListener('contextmenu',e=>{if(e.target instanceof Element&&e.target.closest('.drag-handle'))e.preventDefault()});
document.addEventListener('selectstart',e=>{if(e.target instanceof Element&&e.target.closest('.drag-handle,.sortable-row.dragging'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const handle=e.target.closest('.drag-handle');if(!handle||e.button!==0)return;const row=handle.closest('.sortable-row');if(!row)return;e.preventDefault();touchDrag={id:Number(row.dataset.sortId),pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false,handle,row,target:null,scrollY:window.scrollY||0,listTop:row.parentElement.getBoundingClientRect?.().top||0,geometry:row.parentElement.querySelectorAll?[...row.parentElement.querySelectorAll('.sortable-row')].filter(r=>typeof r.getBoundingClientRect==='function').map(r=>({row:r,top:r.getBoundingClientRect().top,bottom:r.getBoundingClientRect().bottom,left:r.getBoundingClientRect().left,right:r.getBoundingClientRect().right})):[]};try{handle.setPointerCapture(e.pointerId)}catch{} });
document.addEventListener('pointermove',e=>{const t=touchDrag;if(!t||e.pointerId!==t.pointer)return;const delta=e.clientY-t.y+(window.scrollY||0)-t.scrollY;if(!t.active&&Math.hypot(e.clientX-t.x,delta)>5){t.active=true;t.row.classList.add('dragging');t.row.style.position='relative';t.row.style.zIndex='10'}if(!t.active)return;e.preventDefault();t.row.style.transform=`translateY(${delta}px) scale(1)`;const pointerY=e.clientY+(window.scrollY||0)-t.scrollY;const el=t.geometry.length?t.geometry.find(g=>pointerY>=g.top&&pointerY<g.bottom&&e.clientX>=g.left&&e.clientX<=g.right)?.row:document.elementFromPoint(e.clientX,e.clientY)?.closest('.sortable-row');document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));if(el&&el!==t.row&&el.parentElement===t.row.parentElement){el.classList.add('drop-target');t.target=Number(el.dataset.sortId)}else{t.target=null}const list=t.row.parentElement;const from=t.geometry.findIndex(g=>g.row===t.row),to=t.geometry.findIndex(g=>Number(g.row.dataset.sortId)===t.target);if(to>=0&&from>=0){const edge=to>from?t.geometry[to].bottom:t.geometry[to].top;list.style.setProperty?.('--drop-y',(edge-t.listTop)+'px');list.classList.add('is-dropping')}else list.classList.remove('is-dropping');if(e.clientY<90)window.scrollBy(0,-12);else if(e.clientY>innerHeight-105)window.scrollBy(0,12)},{passive:false});
document.addEventListener('pointerup',e=>{const t=touchDrag;if(!t||e.pointerId!==t.pointer)return;const target=t.target;const active=t.active;const id=t.id;clearDrag();if(active&&target!==null)moveActivity(id,target)});
document.addEventListener('pointercancel',clearDrag);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDrag()});
function suggestedActivityIcon(name){const n=String(name||'').toLowerCase().trim();const rules=[[/\btea\b|coffee|caffeine/,'☕'],[/salad/,'🥗'],[/vegetable|carrot/,'🥕'],[/email|inbox/,'💌'],[/paint|draw|sketch|artwork/,'🎨'],[/photo|camera/,'📷'],[/game|gaming/,'🎮'],[/puzzle|chess|sudoku/,'🧩'],[/goal|target|plan/,'🎯'],[/dentist|dental/,'🦷'],[/doctor|checkup/,'🩺'],[/laundry|washing clothes/,'🧺'],[/travel|commut|bus|train/,'🚌'],[/language|spanish|french|english|hindi/,'🌐'],[/volunteer|help|donat/,'🤝'],[/fruit|apple|banana/,'🍎'],[/wash|face|shower|bath|skincare|brush|teeth|floss|hygiene/, '🫧'],[/yoga|stretch|pilates/, '🧘'],[/meditat|mindful|breath|pray/, '🪷'],[/run|jog|sprint/, '🏃'],[/gym|workout|exercise|weight|fitness|lift/, '🏋️'],[/walk|steps|hike/, '🚶'],[/cycl|bike|bicycle/, '🚴'],[/swim/, '🏊'],[/read|book|novel/, '📖'],[/study|learn|course|homework/, '📚'],[/water|hydrat|drink/, '💧'],[/sleep|bed|rest|nap/, '😴'],[/wake|morning|sunrise/, '🌅'],[/cook|meal|breakfast|lunch|dinner|food/, '🍳'],[/clean|tidy|laundry|organize/, '🧹'],[/code|program|develop|computer/, '💻'],[/journal|write|diary/, '✍️'],[/music|sing|guitar|piano/, '🎵'],[/garden|plant|flower/, '🌱'],[/pet|dog|cat/, '🐾'],[/shop|grocery/, '🛒'],[/work|office|email/, '💼'],[/save|budget|money|finance/, '💰'],[/medicine|vitamin|pill/, '💊'],[/call|family|friend/, '📞']];return rules.find(([re])=>re.test(n))?.[1]||'✨'}
const starterActivities = [
 {name:'Drink water',icon:'💧',category:'Wellbeing'},
 {name:'Meditation',icon:'🪷',category:'Wellbeing'},
 {name:'Journal',icon:'📝',category:'Wellbeing'},
 {name:'Healthy breakfast',icon:'🍎',category:'Wellbeing'},
 {name:'Skincare',icon:'✨',category:'Wellbeing'},
 {name:'Bedtime routine',icon:'😴',category:'Wellbeing'},
 {name:'Breathing practice',icon:'🧘',category:'Wellbeing'},
 {name:'Wake up early',icon:'🌅',category:'Wellbeing'},
 {name:'Morning walk',icon:'🚶',category:'Movement'},
 {name:'Stretching',icon:'🧘',category:'Movement'},
 {name:'Workout',icon:'💪',category:'Movement'},
 {name:'Cycling',icon:'🚴',category:'Movement'},
 {name:'Swimming',icon:'🏊',category:'Movement'},
 {name:'Evening walk',icon:'🚶',category:'Movement'},
 {name:'Outdoor break',icon:'🌱',category:'Movement'},
 {name:'Dancing',icon:'🎵',category:'Movement'},
 {name:'Read 10 pages',icon:'📖',category:'Growth'},
 {name:'Study',icon:'📚',category:'Growth'},
 {name:'Learn a language',icon:'🌐',category:'Growth'},
 {name:'Practice music',icon:'🎵',category:'Growth'},
 {name:'Plan the day',icon:'🎯',category:'Growth'},
 {name:'Creative time',icon:'🎨',category:'Growth'},
 {name:'Tidy your space',icon:'🧹',category:'Growth'},
 {name:'Call family',icon:'📞',category:'Growth'},
];
const starterCategories=['Wellbeing','Movement','Growth'];
let starterCategory='Wellbeing',customStarterActivities=[],customStarterDraft='',customStarterOpen=false,customStarterError='';
const welcomeSurface = document.getElementById('welcome');
let replayingWelcome = false;
let starterSelection = new Set();

function selectedStarterActivities(){return [...starterActivities.filter((_,i)=>starterSelection.has(i)),...customStarterActivities.filter(a=>a.selected)];}
function starterFinishLabel(){const count=selectedStarterActivities().length;return replayingWelcome?(count?`Add ${count} ${count===1?'activity':'activities'}`:'Back to Settings'):count?`Start with ${count} ${count===1?'activity':'activities'}`:'Start without activities'}
function updateStarterCount(){
 const count=welcomeSurface.querySelector('.welcome-selection-count');if(count)count.textContent=selectedStarterActivities().length+' selected';
 const finish=welcomeSurface.querySelector('[data-welcome="finish"]');if(finish)finish.textContent=starterFinishLabel();
}
function addCustomStarter(name){
 const clean=String(name||'').trim().replace(/\s+/g,' ');customStarterDraft=clean;
 if(!clean||clean.length>80){customStarterError=clean?'Use 80 characters or fewer.':'Enter an activity name.';return false;}
 const key=clean.toLocaleLowerCase();
 if(replayingWelcome&&state.habits.some(h=>h.name.toLocaleLowerCase()===key)){customStarterError='This activity is already in your routine.';return false;}
 const match=starterActivities.findIndex(a=>a.name.toLocaleLowerCase()===key);
 if(match>=0){starterSelection.add(match);starterCategory=starterActivities[match].category;}
 else{const existing=customStarterActivities.find(a=>a.name.toLocaleLowerCase()===key);if(existing)existing.selected=true;else customStarterActivities.push({name:clean,icon:suggestedActivityIcon(clean),selected:true});}
 customStarterDraft='';customStarterOpen=false;customStarterError='';return true;
}
function insertStarterActivities(items){
 const names=new Set(state.habits.map(h=>h.name.toLocaleLowerCase())),ids=new Set(state.habits.map(h=>h.id)),added=[];
 for(const item of items){const key=item.name.toLocaleLowerCase();if(names.has(key))continue;let id=1;while(ids.has(id))id++;ids.add(id);names.add(key);added.push({name:item.name,icon:item.icon,id,days:[1,1,1,1,1,1,1],paused:false,created:dayKey,reminder:false,time:'07:00',skips:[]});}
 if(added.length){state.habits.unshift(...added);save();}return added.length;
}
function renderWelcome(choose = false,focusHeading=true) {
 const customCards=customStarterActivities.length?`<div class="starter-section-head"><h2>Your own activities</h2></div><div class="welcome-choices starter-custom-cards">${customStarterActivities.map((a,index)=>`<label class="welcome-choice"><span class="starter-icon" aria-hidden="true">${activityIcon(a.icon)}</span><span class="starter-name">${esc(a.name)}</span><input type="checkbox" data-custom-starter="${index}" aria-label="${esc(a.name)}" ${a.selected?'checked':''}></label>`).join('')}</div>`:'';
 document.getElementById('welcomeContent').innerHTML = choose ? `
  <h1 id="welcomeHeading" tabindex="-1">Make it your routine</h1>
  <p>${replayingWelcome?'Choose activities to add. Your current routine stays intact.':'Pick activities below or add your own. You can change them anytime.'}</p>
  <div class="starter-categories" role="group" aria-label="Activity category">${starterCategories.map(category=>`<button type="button" data-starter-category="${category}" aria-pressed="${starterCategory===category}">${category}</button>`).join('')}</div>
  <div class="starter-section-head"><h2>${starterCategory}</h2><span class="welcome-selection-count" role="status">${selectedStarterActivities().length} selected</span></div>
  <div class="welcome-choices starter-catalog">${starterActivities.map(({name,icon,category},index)=>category===starterCategory?`<label class="welcome-choice"><span class="starter-icon" aria-hidden="true">${activityIcon(icon)}</span><span class="starter-name">${name}</span><input type="checkbox" data-starter="${index}" aria-label="${name}" ${starterSelection.has(index)?'checked':''}></label>`:'').join('')}</div>
  <details id="starterCustomEditor" class="starter-custom-editor" ${customStarterOpen?'open':''}><summary>Add your own</summary><form id="starterCustomForm"><label for="starterCustomName">Activity name</label><div class="starter-custom-entry"><input id="starterCustomName" class="field" maxlength="80" value="${esc(customStarterDraft)}" placeholder="e.g. Practice guitar"><button class="btn" type="submit">Add</button></div><p class="starter-custom-error" role="alert" ${customStarterError?'':'hidden'}>${esc(customStarterError)}</p></form></details>
  ${customCards}
  <button class="btn welcome-primary" type="button" data-welcome="finish">${starterFinishLabel()}</button>
  <button class="welcome-secondary" type="button" data-welcome="back">Back</button>` : `
  <h1 id="welcomeHeading" tabindex="-1">Welcome to Evola</h1>
  <p>Tap to complete your daily activities and see your progress over time.</p>
  <button class="btn welcome-primary" type="button" data-welcome="choose">Get started</button>
  <button class="welcome-secondary" type="button" data-welcome="skip">${replayingWelcome?'Close':'Skip setup'}</button>`;
 if(focusHeading)document.getElementById('welcomeHeading')?.focus({preventScroll:true});
}
function changeStarterCategory(category,swiped=false){
 if(!starterCategories.includes(category)||category===starterCategory)return;
 customStarterOpen=welcomeSurface.querySelector('#starterCustomEditor')?.open||false;
 const previous=starterCategories.indexOf(starterCategory);starterCategory=category;renderWelcome(true,false);
 if(!swiped)welcomeSurface.querySelector(`[data-starter-category="${category}"]`)?.focus({preventScroll:true});
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)welcomeSurface.querySelector('.starter-catalog')?.animate?.([{transform:`translateX(${starterCategories.indexOf(category)>previous?16:-16}px)`,opacity:.65},{transform:'translateX(0)',opacity:1}],{duration:160,easing:'ease-out'});
}

function showWelcome(replay = false, choose = false) {
  replayingWelcome = replay;
  starterSelection = new Set(replay?[]:[0,8]);starterCategory='Wellbeing';customStarterActivities=[];customStarterDraft='';customStarterOpen=false;customStarterError='';
  welcomeSurface.hidden = false;
  document.body.classList.add('welcome-open');
  document.querySelector('main').inert = true;
  document.querySelector('nav.app-navigation').inert = true;
  renderWelcome(choose);
}

function finishWelcome(useSelection) {
  welcomeSurface.hidden = true;
  document.body.classList.remove('welcome-open');
  document.querySelector('main').inert = false;
  document.querySelector('nav.app-navigation').inert = false;
  if (replayingWelcome) {
    const added=useSelection?insertStarterActivities(selectedStarterActivities()):0;
    if(added){page='Home';activityScreen='list';manage=false;render();window.scrollTo(0,0);document.getElementById('app-status').textContent=added+' activities added.';}
    else document.querySelector('[data-action="welcome"]')?.focus();
    return;
  }
  let existingRoutine = false;
  try { existingRoutine = localStorage.getItem('evola_v1') !== null; } catch {}
  if (!existingRoutine) {
    state.habits=[];
    if(!useSelection||!insertStarterActivities(selectedStarterActivities()))save();
  }
  try {
    localStorage.setItem('evola_welcome_seen_v1','yes');
    localStorage.setItem('evola_setup_done_v1','yes');
  } catch {}
  page='Home';activityScreen='list';render();
  window.scrollTo(0,0);
  document.querySelector('[data-action="add"]')?.focus({preventScroll:true});
}

welcomeSurface.addEventListener('change', event => {
  const custom=event.target.closest('[data-custom-starter]');if(custom){const activity=customStarterActivities[Number(custom.dataset.customStarter)];if(activity)activity.selected=custom.checked;updateStarterCount();return;}
  const input = event.target.closest('[data-starter]');
  if (!input) return;
  const index = Number(input.dataset.starter);
  if (input.checked) starterSelection.add(index);
  else starterSelection.delete(index);
  updateStarterCount();
});
welcomeSurface.addEventListener('click', event => {
  const category=event.target.closest('[data-starter-category]')?.dataset.starterCategory;
  if(starterCategories.includes(category)){changeStarterCategory(category);return;}
  const action = event.target.closest('[data-welcome]')?.dataset.welcome;
  if (action === 'choose' || action === 'back') renderWelcome(action === 'choose');
  if (action === 'finish' || action === 'skip') finishWelcome(action === 'finish');
});
welcomeSurface.addEventListener('input',event=>{if(event.target.id==='starterCustomName')customStarterDraft=event.target.value;});
welcomeSurface.addEventListener('submit',event=>{if(event.target.id!=='starterCustomForm')return;event.preventDefault();customStarterOpen=true;const okay=addCustomStarter(welcomeSurface.querySelector('#starterCustomName').value);renderWelcome(true,false);if(!okay)welcomeSurface.querySelector('#starterCustomName')?.focus();else{const inputs=welcomeSurface.querySelectorAll('[data-custom-starter]');inputs[inputs.length-1]?.focus({preventScroll:true});}});
function formatReminderTime(value) {
  const [hours,minutes] = value.split(':').map(Number);
  if (state.settings.timeFormat === '24') return value;
  return `${hours%12||12}:${String(minutes).padStart(2,'0')} ${hours<12?'AM':'PM'}`;
}
document.addEventListener('input', ({target}) => {
  if (target.id === 'editTime' && target.value) document.getElementById('reminderTimeLabel').textContent = formatReminderTime(target.value);
});
let midnightTimer;
function refreshDay() {
  const nextToday = localToday(), nextKey = iso(nextToday);
  if (nextKey !== dayKey) {
    const previousDay = dayKey;
    today = nextToday; dayKey = nextKey; weekStart = startWeek(today);
    statsByDay.clear();
    if (selectedDate === previousDay && periodOffset === 0) selectedDate = dayKey;
    if (activityScreen === 'list') render();
  }
  clearTimeout(midnightTimer);
  const now = new Date(), midnight = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  midnightTimer = setTimeout(refreshDay, Math.max(1000,midnight-now+100));
}
window.addEventListener('focus',refreshDay);
window.addEventListener('pageshow',refreshDay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
refreshDay();
// Keep the navigation transparent over the theme until it reaches the viewport edge.
const navSentinel=document.getElementById('navSentinel');
if(navSentinel&&window.IntersectionObserver){
 const topInset=parseFloat(getComputedStyle(document.querySelector('.app-navigation')).top)||0;
 const navObserver=new window.IntersectionObserver(([entry])=>{
  document.querySelector('.app-navigation')?.classList.toggle('is-stuck',entry.boundingClientRect.top<topInset);
 },{rootMargin:`-${topInset}px 0px 0px 0px`,threshold:0});
 navObserver.observe(navSentinel);
}
document.getElementById('topSettings').addEventListener('click',()=>{selectedDate='';page='Settings';render();window.scrollTo(0,0);document.querySelector('.settings-card h1')?.focus({preventScroll:true});});
render();
try {
  if (localStorage.getItem('evola_setup_done_v1') !== 'yes') {
    showWelcome(false, localStorage.getItem('evola_welcome_seen_v1') === 'yes');
  }
} catch { showWelcome(); }

async function restoreBackup(file) {
  if (!file) return;
  const message = document.getElementById("backup-message");
  try {
    const backup = await readBackup(file);
    document.getElementById("backup-file").value = "";
    if (!window.confirm("Replace this browser’s activities and history with the backup?")) return;
    localStorage.setItem("evola_v1", JSON.stringify(backup));
    state = normalizePreferences(backup);
    weekStart = startWeek(today);
    periodOffset = 0; selectedDate = dayKey;
    storageNotice = '';
    statsByDay.clear();
    render();
    document.getElementById("backup-message").textContent = "Backup restored.";
  } catch (error) {
    message.textContent = error.message;
  }
}

document.addEventListener("keydown", event => {
  if (!event.target.closest(".drag-handle") || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
  const row = event.target.closest("[data-sort-id]");
  const rows = [...row.parentElement.querySelectorAll("[data-sort-id]")];
  const target = rows[rows.indexOf(row) + (event.key === "ArrowUp" ? -1 : 1)];
  event.preventDefault();
  if (!target) return;
  const id = Number(row.dataset.sortId);
  moveActivity(id, Number(target.dataset.sortId));
  document.querySelector(`[data-sort-id="${id}"] .drag-handle`)?.focus();
  document.getElementById("app-status").textContent = "Activity moved.";
});

