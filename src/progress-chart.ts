import type { AppState, Period } from './domain';
import { addDays, startWeek, totalStats } from './domain';
export function progressBuckets(data:AppState,start:Date,end:Date,today:Date,period:Period){
  const spans:{start:Date;end:Date;label:string}[]=[];
  if(period==='year'){for(let m=0;m<12;m++){const a=new Date(start.getFullYear(),m,1,12),b=new Date(start.getFullYear(),m+1,0,12);spans.push({start:a,end:b,label:a.toLocaleDateString('en-GB',{month:'short'})});}}
  else for(let a=new Date(start);a<=end;){const b=period==='week'?new Date(a):new Date(Math.min(addDays(startWeek(a,data.settings.weekStart),6).getTime(),end.getTime()));spans.push({start:new Date(a),end:b,label:period==='week'?a.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,1):a.getDate()===b.getDate()?String(a.getDate()):a.getDate()+'–'+b.getDate()});a=addDays(b,1);}
  return spans.map(s=>({...s,...totalStats(data,s.start,s.end,today),future:s.start>today}));
}
