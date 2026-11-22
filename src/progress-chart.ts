import type { AppState, Period } from './domain';
import { addDays, iso, startWeek, totalStats } from './domain';
export function progressBuckets(data:AppState,start:Date,end:Date,today:Date,period:Period){
  const spans:{start:Date;end:Date;label:string}[]=[];
  if(period==='year'){for(let m=0;m<12;m++){const a=new Date(start.getFullYear(),m,1,12),b=new Date(start.getFullYear(),m+1,0,12);spans.push({start:a,end:b,label:a.toLocaleDateString('en-GB',{month:'short'})});}}
  else for(let a=new Date(start);a<=end;){const b=period==='week'?new Date(a):new Date(Math.min(addDays(startWeek(a,data.settings.weekStart),6).getTime(),end.getTime()));spans.push({start:new Date(a),end:b,label:period==='week'?a.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,1):a.getDate()===b.getDate()?String(a.getDate()):a.getDate()+'–'+b.getDate()});a=addDays(b,1);}
  return spans.map(s=>({...s,...totalStats(data,s.start,s.end,today),future:s.start>today}));
}

export type ProgressBucket=ReturnType<typeof progressBuckets>[number];
export function bucketStatus(bucket:ProgressBucket,today:Date){
  if(bucket.future)return 'upcoming';
  if(!bucket.total)return 'not-scheduled';
  if(bucket.done===bucket.total)return 'completed';
  if(bucket.done)return 'partial';
  return iso(bucket.end)<iso(today)?'missed':'pending';
}
export function bucketIndexForDate(buckets:ProgressBucket[],date:Date){return buckets.findIndex(b=>date>=b.start&&date<=b.end);}
export function calendarMonth(today:Date,offset:number){return new Date(today.getFullYear(),today.getMonth()+offset,1,12);}
export function monthOffset(today:Date,date:Date){return (date.getFullYear()-today.getFullYear())*12+date.getMonth()-today.getMonth();}
export function rhythmRangeLabel(start:Date,end:Date,period:Period){
  if(period==='year')return String(start.getFullYear());
  if(period==='month')return start.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  const short=(d:Date)=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  if(iso(start)===iso(end))return start.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  if(start.getFullYear()!==end.getFullYear())return start.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+' – '+end.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  return (start.getMonth()===end.getMonth()?start.getDate()+'–'+short(end):short(start)+' – '+short(end))+' '+end.getFullYear();
}

// Preserve the selected day where possible, clamping short months and leap years.
export function shiftProgressDate(date:Date,period:Period,delta:number){
  if(period==='week')return addDays(date,delta*7);
  const target=new Date(date.getFullYear()+(period==='year'?delta:0),date.getMonth()+(period==='month'?delta:0),1,12);
  target.setDate(Math.min(date.getDate(),new Date(target.getFullYear(),target.getMonth()+1,0,12).getDate()));
  return target;
}
