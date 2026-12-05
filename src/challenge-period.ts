import {addDays,dateFrom,iso,scheduled} from './domain';
import type {Challenge,Habit} from './domain';
// Count a check-in at most once per day and only within the challenge's own window.
export function challengePeriodRows(challenges:Challenge[],start:string,end:string,today:string){return challenges.map(c=>{const challengeEnd=iso(addDays(dateFrom(c.start),c.days-1));const count=new Set((c.checkins??[]).filter(d=>d>=c.start&&d<=challengeEnd&&d>=start&&d<=end&&d<=today)).size;return {id:c.id,name:c.name??'Challenge',count};}).filter(c=>c.count>0);}

// Show only days that fall in both the challenge and the selected period.
export function challengePeriodDays(challenge:Challenge,start:string,end:string,today:string,habit?:Habit){
 const first=dateFrom(challenge.start),completed=new Set(challenge.checkins??[]);
 return Array.from({length:challenge.days},(_,i)=>iso(addDays(first,i)))
  .filter(date=>date>=start&&date<=end)
  .map(date=>({date,state:completed.has(date)&&date<=today?'done':habit&&!scheduled(habit,dateFrom(date))?'rest':date<today?'missed':date===today?'today':'upcoming'}));
}

export function challengeOpportunity(challenge:Challenge,today:string,habit?:Habit){
 const end=iso(addDays(dateFrom(challenge.start),challenge.days-1));
 const days=challengePeriodDays(challenge,challenge.start,end,today,habit);
 const done=days.filter(day=>day.state==='done').length;
 const remaining=days.filter(day=>day.state==='today'||day.state==='upcoming').length;
 return {done,remaining,atRisk:today<=end&&done+remaining<challenge.goal};
}
