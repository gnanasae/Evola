import {useMemo} from 'react';
import type {AppState,Period} from './domain';
import {addDays,completed,iso,scheduled} from './domain';
import {progressBuckets,rhythmRangeLabel} from './progress-chart';
import {Icon} from './ui';
import {challengeProgress} from './Challenges';

export function AdvancedProgress({data,start,end,today,period,onMove,onToday,showToday}:{data:AppState;start:Date;end:Date;today:Date;period:Period;onMove:(delta:number)=>void;onToday:()=>void;showToday:boolean}){
 const buckets=useMemo(()=>progressBuckets(data,start,end,today,period),[data,start.getTime(),end.getTime(),today,period]);
 const breakdown=useMemo(()=>{const result=data.habits.map(h=>{let total=0,done=0;for(let d=new Date(start);d<=end&&d<=today;d=addDays(d,1)){if(scheduled(h,d)){total++;if(completed(data,h,iso(d)))done++;}}return {habit:h,total,done};});return result.filter(x=>x.total>0);},[data,start.getTime(),end.getTime(),today]);
 return <section id="rhythm-overview" className="advanced-progress" role="tabpanel" aria-labelledby={'progress-tab-'+period}>
  <div className="calendar-month-nav rhythm-period-nav"><button className="calendar-month-arrow" type="button" aria-label={'Previous '+period} onClick={()=>onMove(-1)}><Icon name="chevron-left"/></button><span className="rhythm-period-label">{rhythmRangeLabel(start,end,period)}</span><button className="calendar-month-arrow next" type="button" aria-label={'Next '+period} disabled={end>=today} onClick={()=>onMove(1)}><Icon name="chevron-left"/></button><button className="progress-today-card" type="button" disabled={!showToday} onClick={onToday}>Today</button></div>
  <section className="advanced-chart-card"><h2>Completion trend</h2><p className="advanced-caption">Completed activities across this {period}</p><div className="advanced-bars" style={{gridTemplateColumns:`repeat(${buckets.length},minmax(0,1fr))`}}>{buckets.map(b=><div className="advanced-column" key={iso(b.start)} aria-label={`${b.label}: ${b.rate===null?(b.future?'Upcoming':'Not scheduled'):b.rate+'% complete'}`}><span className="advanced-value">{b.rate===null?'—':b.rate+'%'}</span><span className="advanced-track"><span style={{height:(b.rate??0)+'%'}}/></span><span className="advanced-label">{b.label}</span></div>)}</div></section>
  <section className="advanced-chart-card"><h2>By activity</h2><p className="advanced-caption">Completed out of scheduled</p>{breakdown.length?<div className="advanced-breakdown">{breakdown.map(({habit,total,done})=><div className="advanced-activity" key={habit.id}><div><span>{habit.name}</span><span>{done} / {total}</span></div><div className="advanced-activity-track"><span style={{width:Math.round(done/total*100)+'%'}}/></div></div>)}</div>:<p className="advanced-empty">No activities scheduled in this period yet.</p>}</section>
  {!!data.challenges?.length&&<section className="advanced-chart-card"><h2>Challenges</h2><p className="advanced-caption">Progress through today</p><div className="advanced-breakdown">{data.challenges.map(c=>{const p=challengeProgress(c,data,today);return <div className="advanced-activity" key={c.id}><div><span>{data.habits.find(h=>h.id===c.habitId)?.name??'Deleted activity'}</span><span>{p.done} / {c.goal} days</span></div><div className="advanced-activity-track"><span style={{width:Math.min(100,p.done/c.goal*100)+'%'}}/></div></div>})}</div></section>}
 </section>;
}
