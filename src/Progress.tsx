import {FixedPageHeader} from './ui';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Period } from './domain';
import { calendarStatus, countedActivity, dateFrom, dayStatus, iso, longDate, range, stats, totalStats } from './domain';
import { useApp } from './store';
import { bucketIndexForDate, bucketStatus, calendarMonth, monthOffset, progressBuckets, rhythmRangeLabel, shiftProgressDate } from './progress-chart';
import { Icon, StatusBox } from './ui';
import { UpcomingOutline } from './UpcomingOutline';
import { AdvancedProgress } from './AdvancedProgress';


const compactDay=(date:Date)=>date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});

export function Progress({active}:{active:boolean}){
  const {data,today,dayKey}=useApp();
  const [period,setPeriod]=useState<Period>('week'),[selectionMode,setSelectionMode]=useState<'day'|'range'>('day'),[selected,setSelected]=useState(dayKey),[chartActive,setChartActive]=useState(true),[calendarOffset,setCalendarOffset]=useState(0),[expanded,setExpanded]=useState(false),[picker,setPicker]=useState(false);
  const [advanced,setAdvanced]=useState(false);
  const previousDay=useRef(dayKey),dateEntry=useRef<HTMLInputElement>(null);
  useEffect(()=>{if(previousDay.current!==dayKey){const before=previousDay.current;setSelected(old=>old===before?dayKey:old);previousDay.current=dayKey;}},[dayKey]);
  useEffect(()=>{if(active){setSelected(dayKey);setSelectionMode('day');setChartActive(true);setCalendarOffset(0);setExpanded(false);setPicker(false);}},[active]);
  const selectedDay=dateFrom(selected);
  const r=range(selectedDay,period,0,data.settings.weekStart);
  const current=useMemo(()=>active?totalStats(data,r.start,r.end,today):{total:0,done:0,rate:null},[active,data,r.start.getTime(),r.end.getTime(),today]);
  const buckets=useMemo(()=>active?progressBuckets(data,r.start,r.end,today,period):[],[active,data,r.start.getTime(),r.end.getTime(),today,period]);
  const selectedStats=active?stats(data,selectedDay):{total:0,done:0,rate:0},chartIndex=chartActive?bucketIndexForDate(buckets,selectedDay):-1,chartBucket=buckets[chartIndex];
  const calendarStart=calendarMonth(today,calendarOffset),calendarEnd=new Date(calendarStart.getFullYear(),calendarStart.getMonth()+1,0,12);
  const monthBlank=(calendarStart.getDay()+(data.settings.weekStart==='sunday'?0:6))%7;
  const weekLabels=data.settings.weekStart==='sunday'?['S','M','T','W','T','F','S']:['M','T','W','T','F','S','S'];
  const switchPeriod=(next:Period)=>{setPeriod(next);setSelectionMode('day');setChartActive(true);setExpanded(false);setPicker(false);document.getElementById('rhythm-overview')?.closest('.page-stage')?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  const chooseDate=(key:string,mode:'day'|'range'='day')=>{const date=dateFrom(key);if(!Number.isFinite(date.getTime())||iso(date)!==key)return;setSelected(key);setSelectionMode(mode);setChartActive(true);setExpanded(false);setPicker(false);setCalendarOffset(monthOffset(today,date));};
  const showToday=selectionMode==='range'||selected!==dayKey||calendarOffset!==0;
  const moveRhythm=(delta:number)=>chooseDate(iso(shiftProgressDate(selectedDay,period,delta)));
  const moveCalendar=(delta:number)=>{setCalendarOffset(old=>delta>0?Math.min(0,old+delta):old+delta);setExpanded(false);setPicker(false);};
  const dateLabel=(date:Date)=>{const st=stats(data,date);return longDate(date)+', '+(iso(date)>dayKey?'Upcoming':st.total?`${st.done} of ${st.total} completed`:'Not scheduled');};
  const chartDetail=chartBucket?(period==='week'?compactDay(chartBucket.start):period==='year'?chartBucket.start.toLocaleDateString('en-GB',{month:'long'}):rhythmRangeLabel(chartBucket.start,chartBucket.end,'week'))+' · '+(chartBucket.future?'Upcoming':chartBucket.total?`${chartBucket.done} of ${chartBucket.total}`:'Not scheduled'):'';
  if(!active)return null;

  return <section className="card unified-progress-card progress-dashboard refined-rhythm" data-progress-view={period}>
    <FixedPageHeader active={active}><div className="progress-page-header"><div className="progress-period-tabs" role="tablist" aria-label="Progress period">{(['week','month','year'] as const).map(value=><button key={value} id={'progress-tab-'+value} type="button" role="tab" aria-selected={period===value} aria-controls="rhythm-overview" onClick={()=>switchPeriod(value)} onKeyDown={e=>{const tabs=['week','month','year'] as const,index=tabs.indexOf(value);let next:number|undefined;if(e.key==='ArrowRight')next=(index+1)%3;if(e.key==='ArrowLeft')next=(index+2)%3;if(e.key==='Home')next=0;if(e.key==='End')next=2;if(next!==undefined){e.preventDefault();switchPeriod(tabs[next]);document.getElementById('progress-tab-'+tabs[next])?.focus();}}} tabIndex={period===value?0:-1}>{value==='week'?'Weekly':value==='month'?'Monthly':'Yearly'}</button>)}</div><button type="button" className="progress-advanced-toggle" aria-pressed={advanced} onClick={()=>setAdvanced(v=>!v)}>{advanced?'Basic':'Advanced'} <span aria-hidden="true">›</span></button></div></FixedPageHeader>
    {advanced?<AdvancedProgress data={data} start={r.start} end={r.end} today={today} period={period} onMove={moveRhythm} onToday={()=>chooseDate(dayKey)} showToday={showToday}/>:<>
    <section id="rhythm-overview" className="rhythm-card" role="tabpanel" aria-labelledby={'progress-tab-'+period} aria-label="Rhythm overview">
      <div className="dashboard-title-row"><div className="rhythm-title-lockup"><Icon name="rhythm-chart"/><div><h1>Rhythm</h1></div></div></div>
      <div className="calendar-month-nav rhythm-period-nav">
        <button className="calendar-month-arrow" type="button" aria-label={'Previous '+period} onClick={()=>moveRhythm(-1)}><Icon name="chevron-left"/></button>
        <span className="rhythm-period-label">{rhythmRangeLabel(r.start,r.end,period)}</span>
        <button className="calendar-month-arrow next" type="button" aria-label={'Next '+period} disabled={r.end>=today} onClick={()=>moveRhythm(1)}><Icon name="chevron-left"/></button>
        <button className="progress-today-card" type="button" aria-label="Return Rhythm to today" disabled={!showToday} onClick={()=>chooseDate(dayKey)}>Today</button>
      </div>
      <section className="dashboard-rhythm" aria-label="Completion rhythm">
        <div className={'dashboard-bars '+(period==='year'?'annual-bars':'')} style={{'--bucket-count':buckets.length} as CSSProperties}>
          {buckets.map((bucket,index)=>{const status=bucketStatus(bucket,today),pressed=index===chartIndex;
            return <button type="button" key={iso(bucket.start)} className={'dashboard-bar '+status} aria-pressed={pressed} aria-label={(period==='week'?longDate(bucket.start):period==='year'?bucket.start.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):rhythmRangeLabel(bucket.start,bucket.end,'week'))+', '+(bucket.future?'Upcoming':bucket.total?`${bucket.done} of ${bucket.total} complete, ${bucket.rate}%`:'Not scheduled')} onClick={()=>chooseDate(iso(selectedDay>=bucket.start&&selectedDay<=bucket.end?selectedDay:today>=bucket.start&&today<=bucket.end?today:bucket.start),period==='week'?'day':'range')}>
              {pressed&&bucket.rate!==null&&<span className="rhythm-bar-value" aria-hidden="true">{bucket.rate}%</span>}
              <span className="dashboard-bar-track">{status==='upcoming'&&<UpcomingOutline/>}<span style={{height:(bucket.rate??0)+'%'}}/>{status==='missed'&&<i className="rhythm-missed-mark" aria-hidden="true">×</i>}</span>
              <span className="dashboard-bar-label">{bucket.label}</span>
            </button>;
          })}
        </div>
        {chartBucket&&<p className="dashboard-chart-detail" aria-live="polite">{chartDetail}</p>}
      </section>
      <div className="rhythm-summary" aria-live="polite"><span>{current.total?`${current.done} of ${current.total} complete`:'No check-ins scheduled'}</span><span aria-hidden="true">·</span><strong>{current.rate===null?'—':current.rate+'%'}</strong></div>
    </section>
    <section className="activity-calendar-card" aria-label="Activity calendar">
      <div className="calendar-month-nav">
        <button className="calendar-month-arrow" type="button" aria-label="Previous month" onClick={()=>moveCalendar(-1)}><Icon name="chevron-left"/></button>
        <button className="calendar-month-label" type="button" aria-label="Choose calendar date" aria-expanded={picker} aria-controls="calendarDatePicker" onClick={()=>setPicker(v=>!v)}><strong>{calendarStart.toLocaleDateString('en-GB',{month:'long'})}</strong><span>{calendarStart.getFullYear()}</span></button>
        <button className="calendar-month-arrow next" type="button" aria-label="Next month" disabled={calendarOffset>=0} onClick={()=>moveCalendar(1)}><Icon name="chevron-left"/></button>
        <button className="progress-today-card" type="button" aria-label="Return calendar to today" disabled={!showToday} onClick={()=>chooseDate(dayKey)}>Today</button>
      </div>
      {picker&&<form className="calendar-date-entry" onSubmit={e=>{e.preventDefault();if(dateEntry.current?.value)chooseDate(dateEntry.current.value);}}><label htmlFor="calendarDatePicker">Choose date</label><div className="calendar-date-controls"><input ref={dateEntry} type="date" id="calendarDatePicker" aria-label="Calendar date" defaultValue={selected} required/><button type="submit">Go</button></div></form>}
      <div className="cal">{weekLabels.map((label,index)=><div className="dow" key={index}>{label}</div>)}{Array.from({length:monthBlank},(_,index)=><span key={'blank'+index}/>)}{Array.from({length:calendarEnd.getDate()},(_,index)=>{const date=new Date(calendarStart.getFullYear(),calendarStart.getMonth(),index+1,12),key=iso(date),status=calendarStatus(data,date,today),inRange=selectionMode==='range'&&!!chartBucket&&date>=chartBucket.start&&date<=chartBucket.end,daySelected=selectionMode==='day'&&selected===key;return <button type="button" key={key} className={`date ${status} ${daySelected?'selected':''} ${inRange?'range-selected':''}`} aria-label={dateLabel(date)} aria-pressed={inRange||daySelected} aria-current={key===dayKey?'date':undefined} onClick={()=>chooseDate(key)}>{status==='future'&&<UpcomingOutline kind="calendar"/>}<span>{date.getDate()}</span>{status==='missed'&&<small className="missed-mark" aria-hidden="true">×</small>}</button>;})}</div>
      <details className="progress-status-guide"><summary aria-controls="progressStatusGuide"><span>Status guide</span><Icon name="chevron-down"/></summary><div className="progress-legend" id="progressStatusGuide" aria-label="Progress colors"><span><i className="legend-completed"/>Completed</span><span><i className="legend-partial"/>Partial</span><span><i className="legend-missed" aria-hidden="true">×</i>Missed</span><span><i className="legend-rest"/>Not scheduled</span><span><i className="legend-upcoming" aria-hidden="true"><UpcomingOutline kind="guide"/></i>Upcoming</span></div></details>
      {selectionMode==='day'&&selected>=iso(calendarStart)&&selected<=iso(calendarEnd)&&<div className="detail simple-date-detail"><button type="button" className="detailhead" aria-expanded={expanded} aria-controls="progressDayDetails" onClick={()=>setExpanded(v=>!v)}><b className="small">{compactDay(selectedDay)}</b><span className="detail-count">{selected>dayKey?'Upcoming':selectedStats.total?`${selectedStats.done} of ${selectedStats.total}`:'Not scheduled'}</span><Icon name="chevron-down"/></button><div id="progressDayDetails" hidden={!expanded}>{data.habits.filter(h=>countedActivity(data,h,selectedDay)).map(h=><div className="detailrow" key={h.id}><span className="progress-activity"><Icon name={h.icon}/><span>{h.name}</span></span><StatusBox status={dayStatus(data,h,selectedDay,today)}/></div>)}{!selectedStats.total&&<p className="muted">No activities scheduled for this day.</p>}</div></div>}
    </section>
    </>}
  </section>;
}
