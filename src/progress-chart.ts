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

/** Today controls are independent: moving the calendar must not change the chart. */
export function progressTodayStates(selected:string,today:string,mode:'day'|'range',offset:number){
  const rhythm=mode==='range'||selected!==today;
  return {rhythm,calendar:rhythm||offset!==0};
}

/** Keep a historical month in view when the date changes at midnight. */
export function rolloverCalendarOffset(previous:Date,next:Date,offset:number){
  return offset===0?0:monthOffset(next,calendarMonth(previous,offset));
}

export function calendarKeyboardDate(date:Date,key:string,weekStart:'monday'|'sunday',shift=false):Date|null{
  if(key==='ArrowLeft')return addDays(date,-1);
  if(key==='ArrowRight')return addDays(date,1);
  if(key==='ArrowUp')return addDays(date,-7);
  if(key==='ArrowDown')return addDays(date,7);
  const day=(date.getDay()+(weekStart==='sunday'?0:6))%7;
  if(key==='Home')return addDays(date,-day);
  if(key==='End')return addDays(date,6-day);
  if(key==='PageUp')return shiftProgressDate(date,shift?'year':'month',-1);
  if(key==='PageDown')return shiftProgressDate(date,shift?'year':'month',1);
  return null;
}
