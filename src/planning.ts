import {addDays,dateFrom,iso,scheduled} from './domain';
import type {Habit} from './domain';

export function scheduleSummary(habit:Habit){
 const date=habit.specificDate??habit.startDate??habit.created;
 const label=date?dateFrom(date).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'the selected date';
 if(habit.specificDate)return 'Once on '+label;
 const rule=habit.repeatRule;
 if(rule?.mode==='weekly')return 'Every week from '+label;
 if(rule?.mode==='monthly')return 'Every month from '+label;
 if(rule?.mode==='custom')return 'Every '+rule.interval+' '+(rule.interval===1?rule.unit?.replace(/s$/,''):rule.unit)+' from '+label;
 if(rule?.mode==='daily'||(!rule&&habit.days.every(Boolean)))return 'Every day from '+label;
 const days=habit.days.map((selected,index)=>selected?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][index]:'').filter(Boolean);
 if(days.length===5&&habit.days.slice(0,5).every(Boolean)&&habit.days.slice(5).every(x=>!x))return 'Weekdays from '+label;
 if(days.length===2&&habit.days.slice(0,5).every(x=>!x)&&habit.days.slice(5).every(Boolean))return 'Weekends from '+label;
 return (days.join(', ')||'No days selected')+' from '+label;
}

// Preview the next possible reminder; actual delivery still requires the app to be open.
export function nextActivityReminder(habit:Habit,now:Date,isCompleted:(key:string)=>boolean=()=>false){
 if(!habit.reminder||!/^([01]\d|2[0-3]):[0-5]\d$/.test(habit.time??''))return null;
 const [hour,minute]=habit.time!.split(':').map(Number),interval=habit.reminderInterval??0;
 for(let i=0;i<=366;i++){
  const day=addDays(now,i);if(!scheduled(habit,day)||isCompleted(iso(day)))continue;
  const first=new Date(day);first.setHours(hour,minute,0,0);
  if(first>=now)return first;
  if(i===0&&interval>0){const next=new Date(first.getTime()+Math.ceil((now.getTime()-first.getTime())/(interval*60000))*interval*60000);if(iso(next)===iso(day)&&next>=now)return next;}
 }
 return null;
}

// Editor drafts have not yet been recorded in schedule history.
export function nextDraftReminder(habit:Habit,now:Date,isCompleted:(key:string)=>boolean=()=>false){
 return nextActivityReminder({...habit,scheduleHistory:undefined},now,isCompleted);
}

export function challengeGoalPreset(days:number,level:'gentle'|'steady'|'daily',opportunities=days){
 const available=Math.max(0,Math.min(days,opportunities));if(!available)return 0;
 return level==='daily'?available:Math.max(1,Math.ceil(available*(level==='gentle'?.5:.75)));
}

export function nextChallengeMilestone(done:number,goal:number){
 if(goal<=0||done>=goal)return null;
 const milestones=[.25,.5,.75,1].map(fraction=>Math.ceil(goal*fraction));
 return milestones.find(value=>value>done)??goal;
}
