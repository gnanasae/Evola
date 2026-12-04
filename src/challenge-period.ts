import {addDays,dateFrom,iso} from './domain';
import type {Challenge} from './domain';
// Count a check-in at most once per day and only within the challenge's own window.
export function challengePeriodRows(challenges:Challenge[],start:string,end:string,today:string){return challenges.map(c=>{const challengeEnd=iso(addDays(dateFrom(c.start),c.days-1));const count=new Set((c.checkins??[]).filter(d=>d>=c.start&&d<=challengeEnd&&d>=start&&d<=end&&d<=today)).size;return {id:c.id,name:c.name??'Challenge',count};}).filter(c=>c.count>0);}
