import {useState} from 'react';
import {challengePeriodRows} from './challenge-period';
import {useApp} from './store';
import {range,iso} from './domain';
import type {Period} from './domain';
import {FixedPageHeader} from './ui';
import {shiftProgressDate,rhythmRangeLabel} from './progress-chart';
export function ChallengeProgress(){
 const {data,today}=useApp();const [period,setPeriod]=useState<Period>('week'),[selected,setSelected]=useState(today);const r=range(selected,period,0,data.settings.weekStart),start=iso(r.start),end=iso(r.end),todayKey=iso(today);
 const rows=challengePeriodRows(data.challenges??[],start,end,todayKey);
 const total=rows.reduce((sum,row)=>sum+row.count,0);const current=iso(r.start)===iso(range(today,period,0,data.settings.weekStart).start);
 return <section className="challenge-progress"><FixedPageHeader><div className="progress-page-header"><div className="progress-period-tabs" role="tablist" aria-label="Challenge progress period">{(['week','month','year'] as const).map(p=><button key={p} type="button" role="tab" aria-selected={period===p} onClick={()=>{setPeriod(p);setSelected(today);}}>{p==='week'?'Weekly':p==='month'?'Monthly':'Yearly'}</button>)}</div></div></FixedPageHeader><div className="challenge-progress-heading"><h1>Challenge progress</h1><p>Challenge check-ins only</p></div><div className="challenge-progress-nav"><button type="button" aria-label={'Previous '+period} onClick={()=>setSelected(shiftProgressDate(selected,period,-1))}>‹</button><span>{rhythmRangeLabel(r.start,r.end,period)}</span><button type="button" aria-label={'Next '+period} disabled={current} onClick={()=>setSelected(shiftProgressDate(selected,period,1))}>›</button><button type="button" disabled={current} onClick={()=>setSelected(today)}>Today</button></div><section className="challenge-progress-card"><h2>Check-ins</h2><strong>{total}</strong><p>{total===1?'check-in':'check-ins'} this {period}</p>{rows.length?<div className="challenge-progress-list">{rows.map(row=><div key={row.id}><span>{row.name}</span><span>{row.count} {row.count===1?'day':'days'}</span></div>)}</div>:<p>No challenge check-ins in this period.</p>}</section></section>;
}
