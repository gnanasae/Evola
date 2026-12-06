import {activityNameKey,cleanActivityName} from './activity-names';
import { starterActivities } from './catalog';
import { appIcons } from './app-icons.js';
import { validateState } from './backup.js';
import { botanicalModels } from './botanical-models';
import type { BotanicalModel } from './botanical-models';
import {fontChoices} from './typography';
import type {FontStyle} from './typography';

export interface RepeatRule { mode:'daily'|'weekly'|'days'|'monthly'|'custom'; interval?:number; unit?:'days'|'weeks'|'months' }
export interface Schedule { days: (number|boolean)[]; paused: boolean; archived?: boolean; skips?: string[]; specificDate?: string; startDate?: string; repeatRule?:RepeatRule }
export interface ScheduleChange extends Schedule { effective: string }
export interface Habit extends Schedule {
  id: number; name: string; icon: string; origin?:'preset'|'custom'; created?: string; reminder?: boolean;
  time?: string; reminderInterval?: number; iconManual?: boolean; iconAuto?: boolean; scheduleHistory?: ScheduleChange[];
}
export interface Settings {
  colorMode:'light'|'dark'; reminders: boolean; summary: boolean; reminderTime:string; summaryTime:string; weekStart: 'monday'|'sunday'; timeFormat: '12'|'24';
  highlightStyle:'soft'|'solid';cardShape:'standard'|'soft';cardStyle:'outlined'|'tonal'|'porcelain'|'frost'; completionStyle:'strike'|'fill'; strikeStyle: 'simple'|'adaptive'|'botanical';botanicalModel:BotanicalModel; iconStyle: 'outline'|'duotone'; strikeWidth:number;
  strikeSparkles:boolean; appIcon:string; theme:string;fontStyle:FontStyle;fontSize:'small'|'standard'|'large'|'extra';flowerWidth:number;flowerSize:number;botanicalStyle:'bloom'|'vine';
}
export interface Challenge { id:string; habitId?:number; name?:string; checkins?:string[]; start:string; days:number; goal:number; linked?:boolean; syncCompletion?:boolean; archived?:boolean }
export interface AppState { habits:Habit[]; records:Record<string,Record<string,boolean>>; settings:Settings; skips?:Record<string,unknown>; challenges?:Challenge[] }
export type Period = 'week'|'month'|'year';
export type DayStatus = 'completed'|'missed'|'pending'|'rest';
export interface Stats { total:number; done:number; rate:number }
export const iso=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const dateFrom=(key:string)=>new Date(key+'T12:00:00');
export const todayDate=()=>{const d=new Date();d.setHours(12,0,0,0);return d;};
export const addDays=(d:Date,n:number)=>{const out=new Date(d);out.setDate(out.getDate()+n);return out;};
export const weekday=(d:Date)=>(d.getDay()+6)%7;
export const defaultSettings:Settings={colorMode:'light',reminders:true,summary:false,reminderTime:'09:00',summaryTime:'20:00',weekStart:'monday',timeFormat:'12',highlightStyle:'soft',cardShape:'standard',cardStyle:'outlined',completionStyle:'strike',strikeStyle:'simple',botanicalModel:'classicRose',iconStyle:'duotone',strikeWidth:2,strikeSparkles:false,appIcon:'sprout',theme:'mint',fontStyle:'system',fontSize:'standard',flowerWidth:.75,flowerSize:.65,botanicalStyle:'vine'};
export const base=[['Drink water · 3L','💧'],['Morning walk','🚶'],['Read 10 pages','📖'],['Meditation','🧘'],['Face wash','✨'],['Workout','💪'],['Healthy breakfast','🍎'],['Journal','📝']];
export function isPresetHabit(h:Habit){return h.origin==='preset'||(h.origin===undefined&&[...base.map(([name])=>name),...starterActivities.map(a=>a.name)].some(name=>activityNameKey(name)===activityNameKey(h.name)));}
export function initialState(key=iso(todayDate())):AppState{return {habits:base.map(([name,icon],i)=>({id:i+1,name,icon,origin:'preset',days:[1,1,1,1,1,1,1],paused:false,created:key})),records:{},settings:{...defaultSettings},skips:{}};}
// Restart history without changing the current routine or future skips.
export function resetProgress(s:AppState,key:string):AppState{return {...s,records:{},skips:{},habits:s.habits.map(h=>({...h,created:h.created&&h.created>key?h.created:key,scheduleHistory:undefined,skips:(h.skips??[]).filter(day=>day>=key)})),...(s.challenges?{challenges:s.challenges.map(c=>({...c,checkins:[]}))}:{})};}
export function normalizeState(data:AppState):AppState {
  const s={...defaultSettings,...data.settings};
  if(!['light','dark'].includes(data.settings?.colorMode))s.colorMode=['dusk','ink','orchid','lagoon','mono','noirgold','cobalt'].includes(data.settings?.theme)?'dark':'light';
  for(const key of ['reminders','summary','strikeSparkles'] as const) if(typeof s[key]!=='boolean')s[key]=defaultSettings[key];
  for(const key of ['reminderTime','summaryTime'] as const)if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s[key]))s[key]=defaultSettings[key];
  if(!['monday','sunday'].includes(s.weekStart))s.weekStart='monday';
  if(!['12','24'].includes(s.timeFormat))s.timeFormat='12';
  if(!['soft','solid'].includes(s.highlightStyle))s.highlightStyle='soft';
  if(!['standard','soft'].includes(s.cardShape))s.cardShape='standard';
  if((s.cardStyle as string)==='lift')s.cardStyle='tonal';
  if(['satin','contrast'].includes(s.cardStyle as string))s.cardStyle='frost';
  if(!['outlined','tonal','porcelain','frost'].includes(s.cardStyle))s.cardStyle='outlined';
  if(!['strike','fill'].includes(s.completionStyle))s.completionStyle='strike';
  if(!['simple','adaptive','botanical'].includes(s.strikeStyle))s.strikeStyle='simple';
  if(!Object.hasOwn(botanicalModels,s.botanicalModel))s.botanicalModel='classicRose';
  if(!['outline','duotone'].includes(s.iconStyle))s.iconStyle='duotone';
  if(!fontChoices.some(f=>f.value===s.fontStyle))s.fontStyle='system';
  if(!['small','standard','large','extra'].includes(s.fontSize))s.fontSize='standard';
  s.strikeWidth=Math.max(1,Math.min(5,Number(s.strikeWidth)||2));
  s.flowerSize=Math.max(.25,Math.min(1.5,Number(s.flowerSize)||.65));
  if(!['bloom','vine'].includes(s.botanicalStyle))s.botanicalStyle='vine';
  s.flowerWidth=Math.max(.5,Math.min(3,Number(s.flowerWidth)||.75));
  if(!Object.hasOwn(appIcons,s.appIcon))s.appIcon='sprout';
  const retiredThemes:Record<string,string>={matcha:'mint',aurora:'lavender',dune:'paper',sorbet:'paper',lagoon:'ink',ember:'noirgold',mulberry:'orchid',moss:'noirgold',oxblood:'orchid'};
  s.theme=retiredThemes[s.theme]??s.theme;
  // Legacy archives become paused activities while preserving every historical schedule.
  const migrateArchive=<T extends Schedule>(schedule:T):T=>schedule.archived?{...schedule,paused:true,archived:false}:schedule;
  const habits=data.habits.map(h=>({...migrateArchive(h),...(h.scheduleHistory?{scheduleHistory:h.scheduleHistory.map(migrateArchive)}:{})}));
  // Older backups can contain duplicate IDs; each challenge must remain independently editable.
  const challengeIds=new Set<string>();
  const challenges=data.challenges?.map((c,index)=>{let id=c.id;if(!id||challengeIds.has(id)){let suffix=index;do{id=`recovered-challenge-${suffix++}`;}while(challengeIds.has(id)||data.challenges?.some(other=>other.id===id));}challengeIds.add(id);return {...c,...(c.archived?{archived:false}:{}),...(c.linked&&!data.habits.some(h=>h.id===c.habitId)?{linked:false,habitId:undefined,syncCompletion:false}:{}),id,name:c.name??data.habits.find(h=>h.id===c.habitId)?.name??'Challenge',checkins:c.checkins??Object.entries(data.records).filter(([key,record])=>key>=c.start&&key<=iso(addDays(dateFrom(c.start),c.days-1))&&c.habitId!==undefined&&record[c.habitId]).map(([key])=>key)};});
  return {...data,habits,settings:s,...(challenges?{challenges}:{})};
}
export function loadState(storage:Pick<Storage,'getItem'>):{data:AppState;notice:string}{
  try{const saved=storage.getItem('evola_v1');if(saved===null)return {data:initialState(),notice:''};const parsed:unknown=JSON.parse(saved);if(!validateState(parsed))throw Error();return {data:normalizeState(parsed),notice:''};}
  catch{return {data:initialState(),notice:'Saved activities could not be loaded. Import your Evola backup from Settings to recover them.'};}
}
export function scheduleAt(h:Habit,key:string):Schedule {let latest:ScheduleChange|undefined;for(const entry of h.scheduleHistory??[])if(entry.effective<=key&&(!latest||latest.effective<=entry.effective))latest=entry;return latest??h;}
export function scheduled(h:Habit,d:Date,includeInactive=false){const key=iso(d),rule=scheduleAt(h,key),anchor=rule.startDate??h.created??key;if((h.created&&key<h.created)||key<anchor||(!includeInactive&&(rule.paused||rule.archived))||rule.skips?.includes(key))return false;if(rule.specificDate)return rule.specificDate===key;const repeat=rule.repeatRule;if(!repeat||repeat.mode==='days')return !!rule.days[weekday(d)];if(repeat.mode==='daily')return true;const base=dateFrom(anchor),elapsed=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(base.getFullYear(),base.getMonth(),base.getDate()))/86400000),unit=repeat.mode==='weekly'?'weeks':repeat.mode==='monthly'?'months':repeat.unit,interval=repeat.mode==='custom'?repeat.interval??1:1;if(unit==='days')return elapsed%interval===0;if(unit==='weeks')return elapsed%(7*interval)===0;const months=(d.getFullYear()-base.getFullYear())*12+d.getMonth()-base.getMonth(),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return months>=0&&months%interval===0&&d.getDate()===Math.min(base.getDate(),last);}
export const completed=(s:AppState,h:Habit,key:string)=>s.records[key]?.[h.id]===true;
// A completion remains history when an activity is paused or archived later that day.
export function countedActivity(s:AppState,h:Habit,d:Date){const rule=scheduleAt(h,iso(d));return scheduled(h,d)||((!!rule.archived||rule.paused)&&completed(s,h,iso(d))&&scheduled(h,d,true));}
export function stats(s:AppState,d:Date):Stats {let total=0,done=0;for(const h of s.habits)if(countedActivity(s,h,d)){total++;if(completed(s,h,iso(d)))done++;}return {total,done,rate:total?Math.round(done/total*100):0};}
export function startWeek(d:Date,weekStart:Settings['weekStart']){return addDays(d,-((d.getDay()+(weekStart==='sunday'?0:6))%7));}
export function range(today:Date,period:Period,offset:number,weekStart:Settings['weekStart']){
  if(period==='week'){const start=addDays(startWeek(today,weekStart),offset*7);return {start,end:addDays(start,6)};}
  if(period==='month'){const start=new Date(today.getFullYear(),today.getMonth()+offset,1,12);return {start,end:new Date(start.getFullYear(),start.getMonth()+1,0,12)};}
  return {start:new Date(today.getFullYear()+offset,0,1,12),end:new Date(today.getFullYear()+offset,11,31,12)};
}
export function totalStats(s:AppState,start:Date,end:Date,today:Date){let total=0,done=0;for(let d=new Date(start);d<=end&&d<=today;d=addDays(d,1)){const st=stats(s,d);total+=st.total;done+=st.done;}return {total,done,rate:total?Math.round(done/total*100):null};}
export function dayStatus(s:AppState,h:Habit,d:Date,today:Date):DayStatus{return !countedActivity(s,h,d)?'rest':completed(s,h,iso(d))?'completed':iso(d)<iso(today)?'missed':'pending';}
export function calendarStatusFromStats(st:Pick<Stats,'total'|'done'>,key:string,today:string){return key>today?'future':!st.total?'rest':st.done===st.total?'completed':st.done?'partial':key===today?'today':'missed';}
export function calendarStatus(s:AppState,d:Date,today:Date){const key=iso(d),todayKey=iso(today);return key>todayKey?'future':calendarStatusFromStats(stats(s,d),key,todayKey);}
export function markComplete(s:AppState,id:number,key:string,value:boolean,today=iso(todayDate())):AppState{
  const h=s.habits.find(x=>x.id===id);if(key>today||!h||!scheduled(h,dateFrom(key)))return s;
  const challenges=s.challenges?.map(c=>!c.archived&&c.linked&&c.syncCompletion&&c.habitId===id&&key>=c.start&&key<=iso(addDays(dateFrom(c.start),c.days-1))?{...c,checkins:value?[...new Set([...(c.checkins??[]),key])]:(c.checkins??[]).filter(day=>day!==key)}:c);
  return {...s,records:{...s.records,[key]:{...s.records[key],[id]:value}},...(challenges?{challenges}:{})};
}
export function markAllComplete(s:AppState,key:string,value:boolean,today=iso(todayDate())):AppState{
  if(key!==today)return s;
  const eligible=s.habits.filter(h=>scheduled(h,dateFrom(key))&&completed(s,h,key)!==value);
  if(!eligible.length)return s;
  return eligible.reduce((state,h)=>markComplete(state,h.id,key,value,today),s);
}
export function markChallengeComplete(s:AppState,id:string,key:string,value:boolean,today=iso(todayDate())):AppState{
  const c=s.challenges?.find(item=>item.id===id);if(!c||c.archived||key>today||key<c.start||key>iso(addDays(dateFrom(c.start),c.days-1)))return s;
  const habit=c.linked?s.habits.find(h=>h.id===c.habitId):undefined;
  if(c.linked&&(!habit||!scheduled(habit,dateFrom(key))))return s;
  let next=c.linked&&c.syncCompletion&&habit?markComplete(s,habit.id,key,value,today):s;
  return {...next,challenges:next.challenges?.map(item=>item.id===id?{...item,checkins:value?[...new Set([...(item.checkins??[]),key])]:(item.checkins??[]).filter(day=>day!==key)}:item)};
}
export function saveHabit(s:AppState,draft:Habit,isNew:boolean,key:string,preset=false):AppState {
  const h={...draft,name:cleanActivityName(draft.name),days:[...draft.days],skips:[...(draft.skips??[])]};
  if(!h.name||h.name.length>80||(!h.specificDate&&(!h.repeatRule||h.repeatRule.mode==='days')&&!h.days.some(Boolean)))throw Error(!h.name?'Enter an activity name.':h.name.length>80?'Use 80 characters or fewer.':'Choose at least one day.');
  if(h.specificDate&&(!Number.isFinite(dateFrom(h.specificDate).getTime())||iso(dateFrom(h.specificDate))!==h.specificDate))throw Error('Choose a valid date.');
  if(h.startDate&&(!Number.isFinite(dateFrom(h.startDate).getTime())||iso(dateFrom(h.startDate))!==h.startDate))throw Error('Choose a valid start date.');
  if(h.repeatRule&&(!['daily','weekly','days','monthly','custom'].includes(h.repeatRule.mode)||(h.repeatRule.mode==='custom'&&(!Number.isInteger(h.repeatRule.interval)||h.repeatRule.interval!<1||h.repeatRule.interval!>365||!['days','weeks','months'].includes(h.repeatRule.unit??'')))))throw Error('Choose a valid repeat interval.');
  if(h.reminderInterval!==undefined&&(!Number.isInteger(h.reminderInterval)||h.reminderInterval<0||h.reminderInterval>1440))throw Error('Choose a valid reminder interval.');
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(h.time??'')){if(h.reminder)throw Error('Choose a valid reminder time.');h.time='07:00';}
  if(isNew){h.origin=preset?'preset':'custom';h.id=nextId(s.habits,s.records,s.challenges);h.created=key;return {...s,habits:[h,...s.habits]};}
  const old=s.habits.find(x=>x.id===h.id);if(!old)return s;
  h.origin=isPresetHabit(old)?'preset':'custom';if(isPresetHabit(old))h.name=old.name;
  if(JSON.stringify([old.days,old.skips,old.paused,old.archived,old.specificDate,old.startDate,old.repeatRule])!==JSON.stringify([h.days,h.skips,h.paused,h.archived,h.specificDate,h.startDate,h.repeatRule])){
    const history=old.scheduleHistory??[{effective:old.created??'0001-01-01',days:old.days,skips:old.skips??[],paused:old.paused,archived:old.archived,specificDate:old.specificDate,startDate:old.startDate,repeatRule:old.repeatRule}];
    h.scheduleHistory=[...history.filter(x=>x.effective!==key),{effective:key,days:[...h.days],skips:[...h.skips],paused:h.paused,archived:h.archived,specificDate:h.specificDate,startDate:h.startDate,repeatRule:h.repeatRule}];
  }
  return {...s,habits:s.habits.map(x=>x.id===h.id?h:x)};
}
export function skipActivityToday(s:AppState,id:number,key:string):AppState {
  const h=s.habits.find(item=>item.id===id),date=dateFrom(key);
  if(!h||!Number.isFinite(date.getTime())||iso(date)!==key||!scheduled(h,date)||completed(s,h,key))return s;
  return saveHabit(s,{...h,skips:[...new Set([...(h.skips??[]),key])]},false,key);
}
export function nextId(habits:Habit[],records:AppState['records']={},challenges:Challenge[]=[]){const used=new Set(habits.map(h=>h.id));for(const record of Object.values(records))for(const id of Object.keys(record))used.add(Number(id));for(const challenge of challenges)if(challenge.habitId!==undefined)used.add(challenge.habitId);let id=1;while(used.has(id))id++;return id;}
export function addActivities(s:AppState,items:{name:string;icon:string;origin?:'preset'|'custom'}[],key:string):AppState {
  const habits=[...s.habits],added:Habit[]=[],names=new Set(habits.map(h=>activityNameKey(h.name)));
  for(const item of items){const name=cleanActivityName(item.name),token=activityNameKey(name);if(!name||name.length>80||names.has(token))continue;names.add(token);added.push({name,icon:item.icon,origin:item.origin??(starterActivities.some(a=>activityNameKey(a.name)===token)?'preset':'custom'),id:nextId([...habits,...added],s.records,s.challenges),days:[1,1,1,1,1,1,1],paused:false,created:key,reminder:false,time:'07:00',skips:[]});}
  return added.length?{...s,habits:[...added,...habits]}:s;
}
export function reorder(s:AppState,from:number,to:number){const i=s.habits.findIndex(h=>h.id===from),j=s.habits.findIndex(h=>h.id===to);if(i<0||j<0||i===j)return s;const habits=[...s.habits];const [h]=habits.splice(i,1);habits.splice(j,0,h);return {...s,habits};}
export function removeHabit(s:AppState,id:number){const h=s.habits.find(item=>item.id===id);return {...s,habits:s.habits.filter(h=>h.id!==id),records:Object.fromEntries(Object.entries(s.records).map(([key,value])=>{const record={...value};delete record[id];return [key,record];})),...(s.challenges?{challenges:s.challenges.map(c=>c.linked&&c.habitId===id?{...c,name:h?.name??c.name,habitId:undefined,linked:false,syncCompletion:false}:c)}:{})};}
export const longDate=(d:Date)=>d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
export const shortDate=(d:Date)=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
export function weekRangeLabel(start:Date,end:Date){
  if(start.getFullYear()!==end.getFullYear())return shortDate(start)+' – '+shortDate(end);
  if(start.getMonth()===end.getMonth())return `${start.getDate()}–${end.getDate()} ${end.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}`;
  return start.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' – '+shortDate(end);
}
