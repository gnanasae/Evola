import {useMemo} from 'react';
import type {AppState,Period} from './domain';
import {addDays,completed,countedActivity,iso} from './domain';
import {rhythmRangeLabel} from './progress-chart';
import {Icon} from './ui';
import {activityCategory} from './activity-appearance';

export function AdvancedProgress({data,start,end,today,period,onMove,onToday,showToday}:{data:AppState;start:Date;end:Date;today:Date;period:Period;onMove:(delta:number)=>void;onToday:()=>void;showToday:boolean}){
 const breakdown=useMemo(()=>{const result=data.habits.map(h=>{let total=0,done=0;for(let d=new Date(start);d<=end&&d<=today;d=addDays(d,1)){if(countedActivity(data,h,d)){total++;if(completed(data,h,iso(d)))done++;}}return {habit:h,total,done};});return result.filter(x=>x.total>0);},[data,start.getTime(),end.getTime(),today]);
 return <section id="rhythm-overview" className="advanced-progress" role="tabpanel" aria-labelledby={'progress-tab-'+period}>
  <div className="calendar-month-nav rhythm-period-nav"><button className="calendar-month-arrow" type="button" aria-label={'Previous '+period} onClick={()=>onMove(-1)}><Icon name="chevron-left"/></button><span className="rhythm-period-label" aria-live="polite">{rhythmRangeLabel(start,end,period)}</span><button className="calendar-month-arrow next" type="button" aria-label={'Next '+period} disabled={end>=today} onClick={()=>onMove(1)}><Icon name="chevron-left"/></button><button className="progress-today-card" type="button" aria-label="Return Rhythm to today" disabled={!showToday} onClick={onToday}>Today</button></div>
  <section className="advanced-chart-card"><h2>By activity</h2><p className="advanced-caption">Completed out of scheduled</p>{breakdown.length?<div className="advanced-breakdown">{breakdown.map(({habit,total,done})=><div className="advanced-activity" key={habit.id} data-activity-category={activityCategory(habit.name)}><div className="advanced-activity-heading"><span className="activity-icon advanced-activity-icon"><Icon name={habit.icon}/></span><span className="advanced-activity-name">{habit.name}</span><span className="advanced-activity-count">{done} / {total}</span></div><div className="advanced-activity-track" role="progressbar" aria-label={habit.name+' completion'} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-valuetext={`${done} of ${total} completed, ${Math.round(done/total*100)} percent`}><span style={{width:Math.round(done/total*100)+'%'}}/></div></div>)}</div>:<p className="advanced-empty">No activities scheduled in this period yet.</p>}</section>
 </section>;
}
