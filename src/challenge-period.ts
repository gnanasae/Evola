import type {Challenge} from './domain';
export function challengePeriodRows(challenges:Challenge[],start:string,end:string,today:string){return challenges.map(c=>({id:c.id,name:c.name??'Challenge',count:(c.checkins??[]).filter(d=>d>=start&&d<=end&&d<=today).length})).filter(c=>c.count>0);}
