import {FixedPageHeader} from './ui';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { Period } from './domain';
import { calendarStatusFromStats, countedActivity, dateFrom, dayStatus, iso, longDate, range, stats, totalStats } from './domain';
import { useApp } from './store';
import { bucketIndexForDate, bucketStatus, calendarKeyboardDate, calendarMonth, monthOffset, progressBuckets, progressTodayStates, rhythmRangeLabel, rolloverCalendarOffset, shiftProgressDate } from './progress-chart';
import { Icon, StatusBox } from './ui';
import { UpcomingOutline } from './UpcomingOutline';
import { AdvancedProgress } from './AdvancedProgress';


const compactDay=(date:Date)=>date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});

export function Progress({active,calendarRequest=0}:{active:boolean;calendarRequest?:number}){
  const {data,today,dayKey}=useApp();
  const [period,setPeriod]=useState<Period>('week'),[selectionMode,setSelectionMode]=useState<'day'|'range'>('day'),[selected,setSelected]=useState(dayKey),[chartActive,setChartActive]=useState(true),[calendarOffset,setCalendarOffset]=useState(0),[expanded,setExpanded]=useState(false),[picker,setPicker]=useState(false);
  const [advanced,setAdvanced]=useState(false);
  const handledCalendarRequest=useRef(0);
  const previousDay=useRef(dayKey),dateEntry=useRef<HTMLInputElement>(null),calendarLabel=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(previousDay.current!==dayKey){const before=previousDay.current;setSelected(old=>old===before?dayKey:old);setCalendarOffset(old=>rolloverCalendarOffset(dateFrom(before),dateFrom(dayKey),old));previousDay.current=dayKey;}},[dayKey]);
  useEffect(()=>{if(!active){setExpanded(false);setPicker(false);}},[active]);
  useLayoutEffect(()=>{if(!active||!calendarRequest||calendarRequest===handledCalendarRequest.current)return;const ready=!advanced&&period==='week'&&selectionMode==='day'&&selected===dayKey&&calendarOffset===0&&chartActive&&!expanded&&!picker;if(!ready){setAdvanced(false);setPeriod('week');setSelectionMode('day');setSelected(dayKey);setCalendarOffset(0);setChartActive(true);setExpanded(false);setPicker(false);return;}const calendar=document.getElementById('progress-calendar');if(!calendar)return;handledCalendarRequest.current=calendarRequest;calendar.scrollIntoView({block:'start',behavior:'instant'});},[active,calendarRequest,dayKey,advanced,period,selectionMode,selected,calendarOffset,chartActive,expanded,picker]);
  const selectedDay=dateFrom(selected);
  const r=range(selectedDay,period,0,data.settings.weekStart);
  const current=useMemo(()=>active&&!advanced?totalStats(data,r.start,r.end,today):{total:0,done:0,rate:null},[active,advanced,data,r.start.getTime(),r.end.getTime(),today]);
  const buckets=useMemo(()=>active&&!advanced?progressBuckets(data,r.start,r.end,today,period):[],[active,advanced,data,r.start.getTime(),r.end.getTime(),today,period]);
  const selectedStats=active&&!advanced?stats(data,selectedDay):{total:0,done:0,rate:0},chartIndex=chartActive?bucketIndexForDate(buckets,selectedDay):-1,chartBucket=buckets[chartIndex];
  const calendarStart=calendarMonth(today,calendarOffset),calendarEnd=new Date(calendarStart.getFullYear(),calendarStart.getMonth()+1,0,12);
  const monthBlank=(calendarStart.getDay()+(data.settings.weekStart==='sunday'?0:6))%7;
  const weekLabels=data.settings.weekStart==='sunday'?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const calendarDays=useMemo(()=>active&&!advanced?Array.from({length:calendarEnd.getDate()},(_,index)=>{const date=new Date(calendarStart.getFullYear(),calendarStart.getMonth(),index+1,12),key=iso(date),dayStats=stats(data,date);return {date,key,dayStats,status:calendarStatusFromStats(dayStats,key,dayKey)};}):[],[active,advanced,data,calendarStart.getTime(),calendarEnd.getDate(),dayKey]);
  const focusableDate=selected>=iso(calendarStart)&&selected<=iso(calendarEnd)?selected:iso(new Date(calendarStart.getFullYear(),calendarStart.getMonth(),Math.min(selectedDay.getDate(),calendarEnd.getDate()),12));
  const switchPeriod=(next:Period)=>{setPeriod(next);setSelectionMode('day');setChartActive(true);setExpanded(false);setPicker(false);document.getElementById('rhythm-overview')?.closest('.page-stage')?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  const chooseDate=(key:string,mode:'day'|'range'='day')=>{const date=dateFrom(key);if(!Number.isFinite(date.getTime())||iso(date)!==key)return;setSelected(key);setSelectionMode(mode);setChartActive(true);setExpanded(false);setPicker(false);setCalendarOffset(monthOffset(today,date));};
  const todayStates=progressTodayStates(selected,dayKey,selectionMode,calendarOffset);
  const maxCalendarOffset=Math.max(0,monthOffset(today,selectedDay));
  const moveRhythm=(delta:number)=>chooseDate(iso(shiftProgressDate(selectedDay,period,delta)));
  const moveCalendar=(delta:number)=>{setCalendarOffset(old=>delta>0?Math.min(maxCalendarOffset,old+delta):old+delta);setExpanded(false);setPicker(false);};
  const dateLabel=(date:Date,st=stats(data,date))=>{const key=iso(date),status=calendarStatusFromStats(st,key,dayKey);return longDate(date)+(key===dayKey?', Today':'')+', '+(status==='future'?'Upcoming':status==='rest'?'Not scheduled':status==='missed'?`Missed, 0 of ${st.total} completed`:status==='completed'?`Completed, ${st.done} of ${st.total}`:status==='partial'?`Partially complete, ${st.done} of ${st.total}`:`${st.done} of ${st.total} completed`);};
  const navigateCalendar=(event:KeyboardEvent<HTMLButtonElement>,date:Date)=>{if(event.altKey||event.ctrlKey||event.metaKey)return;const target=calendarKeyboardDate(date,event.key,data.settings.weekStart,event.shiftKey);if(!target)return;event.preventDefault();const key=iso(target);chooseDate(key);requestAnimationFrame(()=>document.getElementById('progress-date-'+key)?.focus());};
  const chooseBucket=(index:number,focus=false)=>{const bucket=buckets[index];if(!bucket)return;const date=selectedDay>=bucket.start&&selectedDay<=bucket.end?selectedDay:today>=bucket.start&&today<=bucket.end?today:bucket.start;chooseDate(iso(date),period==='week'?'day':'range');if(focus)requestAnimationFrame(()=>document.getElementById('progress-bucket-'+iso(bucket.start))?.focus());};
  const navigateBucket=(event:KeyboardEvent<HTMLButtonElement>,index:number)=>{if(event.altKey||event.ctrlKey||event.metaKey)return;let next=index;if(event.key==='ArrowRight')next=Math.min(buckets.length-1,index+1);else if(event.key==='ArrowLeft')next=Math.max(0,index-1);else if(event.key==='Home')next=0;else if(event.key==='End')next=buckets.length-1;else return;event.preventDefault();chooseBucket(next,true);};
  const chartDetail=chartBucket?(period==='week'?compactDay(chartBucket.start):period==='year'?chartBucket.start.toLocaleDateString('en-GB',{month:'long'}):rhythmRangeLabel(chartBucket.start,chartBucket.end,'week'))+' · '+(chartBucket.future?'Upcoming':chartBucket.total?`${chartBucket.done} of ${chartBucket.total} complete`:'Not scheduled'):'';
  if(!active)return null;

  return <section className="card unified-progress-card progress-dashboard refined-rhythm" data-progress-view={period}>
    <FixedPageHeader active={active}><div className="progress-page-header"><div className="progress-period-tabs" role="tablist" aria-label="Progress period" aria-orientation="horizontal">{(['week','month','year'] as const).map(value=><button key={value} id={'progress-tab-'+value} type="button" role="tab" aria-selected={period===value} aria-controls="rhythm-overview" onClick={()=>switchPeriod(value)} onKeyDown={e=>{const tabs=['week','month','year'] as const,index=tabs.indexOf(value);let next:number|undefined;if(e.key==='ArrowRight')next=(index+1)%3;if(e.key==='ArrowLeft')next=(index+2)%3;if(e.key==='Home')next=0;if(e.key==='End')next=2;if(next!==undefined){e.preventDefault();switchPeriod(tabs[next]);document.getElementById('progress-tab-'+tabs[next])?.focus();}}} tabIndex={period===value?0:-1}>{value==='week'?'Weekly':value==='month'?'Monthly':'Yearly'}</button>)}</div><button type="button" className="progress-advanced-toggle" aria-label={advanced?"Show basic progress":"Show advanced progress"} aria-pressed={advanced} onClick={()=>setAdvanced(v=>!v)}>{advanced?'Basic':'Advanced'} <span aria-hidden="true">›</span></button></div></FixedPageHeader>
    {advanced?<AdvancedProgress data={data} start={r.start} end={r.end} today={today} period={period} onMove={moveRhythm} onToday={()=>chooseDate(dayKey)} showToday={todayStates.rhythm}/>:<>
    <section id="rhythm-overview" className="rhythm-card" role="tabpanel" aria-labelledby={'progress-tab-'+period} aria-label="Rhythm overview">
      <div className="dashboard-title-row"><div className="rhythm-title-lockup"><Icon name="rhythm-chart"/><div><h1>Rhythm</h1></div></div></div>
      <div className="calendar-month-nav rhythm-period-nav">
        <button className="calendar-month-arrow" type="button" aria-label={'Previous '+period} onClick={()=>moveRhythm(-1)}><Icon name="chevron-left"/></button>
        <span className="rhythm-period-label" aria-live="polite">{rhythmRangeLabel(r.start,r.end,period)}</span>
        <button className="calendar-month-arrow next" type="button" aria-label={'Next '+period} disabled={r.end>=today} onClick={()=>moveRhythm(1)}><Icon name="chevron-left"/></button>
        <button className="progress-today-card" type="button" aria-label="Return Rhythm to today" disabled={!todayStates.rhythm} onClick={()=>chooseDate(dayKey)}>Today</button>
      </div>
      <section className="dashboard-rhythm" aria-label="Completion rhythm"><p id="progressChartKeys" className="sr-only">Use left and right arrow keys to move between chart bars.</p>
        <div className={'dashboard-bars '+(period==='year'?'annual-bars':'')} style={{'--bucket-count':buckets.length} as CSSProperties}>
          {buckets.map((bucket,index)=>{const status=bucketStatus(bucket,today),pressed=index===chartIndex;
            return <button type="button" key={iso(bucket.start)} id={'progress-bucket-'+iso(bucket.start)} tabIndex={pressed?0:-1} aria-describedby="progressChartKeys" onKeyDown={e=>navigateBucket(e,index)} className={'dashboard-bar '+status} aria-pressed={pressed} aria-label={(period==='week'?longDate(bucket.start):period==='year'?bucket.start.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):rhythmRangeLabel(bucket.start,bucket.end,'week'))+', '+(bucket.future?'Upcoming':!bucket.total?'Not scheduled':`${status==='missed'?'Missed, ':status==='completed'?'Completed, ':status==='partial'?'Partially complete, ':''}${bucket.done} of ${bucket.total} complete, ${bucket.rate}%`)} onClick={()=>chooseBucket(index)}>
              {pressed&&bucket.rate!==null&&<span className="rhythm-bar-value" aria-hidden="true">{bucket.rate}%</span>}
              <span className="dashboard-bar-track">{status==='upcoming'&&<UpcomingOutline/>}<span style={{height:(bucket.rate??0)+'%'}}/>{status==='missed'&&<i className="rhythm-missed-mark" aria-hidden="true">×</i>}</span>
              <span className="dashboard-bar-label">{bucket.label}</span>
            </button>;
          })}
        </div>
        {chartBucket&&<p className="dashboard-chart-detail" aria-live="polite">{chartDetail}</p>}
      </section>
      <div className="rhythm-summary" aria-live="polite"><span>{current.total?`${current.done} of ${current.total} complete`:'No check-ins scheduled'}</span>{current.total>0&&<><span aria-hidden="true">·</span><strong>{current.rate+'%'}</strong></>}</div>
    </section>
    <section id="progress-calendar" className="activity-calendar-card" aria-label={"Activity calendar, "+calendarStart.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}>
      <div className="calendar-month-nav">
        <button className="calendar-month-arrow" type="button" aria-label="Previous month" onClick={()=>moveCalendar(-1)}><Icon name="chevron-left"/></button>
        <button ref={calendarLabel} className="calendar-month-label" type="button" aria-label="Choose calendar date" aria-expanded={picker} aria-controls="calendarDatePickerPanel" onClick={()=>setPicker(v=>!v)}><strong>{calendarStart.toLocaleDateString('en-GB',{month:'long'})}</strong><span>{calendarStart.getFullYear()}</span></button>
        <button className="calendar-month-arrow next" type="button" aria-label="Next month" disabled={calendarOffset>=maxCalendarOffset} onClick={()=>moveCalendar(1)}><Icon name="chevron-left"/></button>
        <button className="progress-today-card" type="button" aria-label="Return calendar to today" disabled={!todayStates.calendar} onClick={()=>chooseDate(dayKey)}>Today</button>
      </div>
      <span className="sr-only" aria-live="polite">{calendarStart.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</span><form id="calendarDatePickerPanel" hidden={!picker} className="calendar-date-entry" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setPicker(false);calendarLabel.current?.focus();}}} onSubmit={e=>{e.preventDefault();const key=dateEntry.current?.value;if(key){chooseDate(key);requestAnimationFrame(()=>document.getElementById('progress-date-'+key)?.focus({preventScroll:true}));}}}><label htmlFor="calendarDatePicker">Choose date</label><div className="calendar-date-controls"><input key={selected} ref={dateEntry} type="date" id="calendarDatePicker" aria-label="Calendar date" defaultValue={selected} required/><button type="submit" aria-label="Show selected date">Go</button></div></form>
      <p id="progressCalendarKeys" className="sr-only">Use arrow keys to move by day or week, Home and End for the start or end of the week, and Page Up or Page Down to change month.</p>
      <div className="cal">{weekLabels.map(label=><div className="dow" key={label}><span className="sr-only">{label}</span><span aria-hidden="true">{label[0]}</span></div>)}{Array.from({length:monthBlank},(_,index)=><span key={'blank'+index}/>)}{calendarDays.map(({date,key,dayStats,status})=>{const inRange=selectionMode==='range'&&!!chartBucket&&date>=chartBucket.start&&date<=chartBucket.end,daySelected=selectionMode==='day'&&selected===key;return <button type="button" key={key} id={'progress-date-'+key} tabIndex={key===focusableDate?0:-1} aria-describedby="progressCalendarKeys" onKeyDown={e=>navigateCalendar(e,date)} className={`date ${status} ${daySelected?'selected':''} ${inRange?'range-selected':''}`} aria-label={dateLabel(date,dayStats)} aria-pressed={inRange||daySelected} aria-current={key===dayKey?'date':undefined} onClick={()=>chooseDate(key)}>{status==='future'&&<UpcomingOutline kind="calendar"/>}<span>{date.getDate()}</span>{status==='missed'&&<small className="missed-mark" aria-hidden="true">×</small>}</button>;})}</div>
      <details className="progress-status-guide"><summary aria-controls="progressStatusGuide"><span>Status guide</span><Icon name="chevron-down"/></summary><div className="progress-legend" id="progressStatusGuide" aria-label="Progress colors"><span><i className="legend-completed"/>Completed</span><span><i className="legend-partial"/>Partial</span><span><i className="legend-missed" aria-hidden="true">×</i>Missed</span><span><i className="legend-rest"/>Not scheduled</span><span><i className="legend-upcoming" aria-hidden="true"><UpcomingOutline kind="guide"/></i>Upcoming</span></div></details>
      {selectionMode==='day'&&selected>=iso(calendarStart)&&selected<=iso(calendarEnd)&&<div className="detail simple-date-detail"><button type="button" className="detailhead" aria-label={"Details for "+dateLabel(selectedDay,selectedStats)} aria-expanded={expanded} aria-controls="progressDayDetails" onClick={()=>setExpanded(v=>!v)}><b className="small">{compactDay(selectedDay)}</b><span className="detail-count">{selected>dayKey?'Upcoming':selectedStats.total?`${selectedStats.done} of ${selectedStats.total}`:'Not scheduled'}</span><Icon name="chevron-down"/></button><div id="progressDayDetails" hidden={!expanded}>{data.habits.filter(h=>countedActivity(data,h,selectedDay)).map(h=><div className="detailrow" key={h.id}><span className="progress-activity"><Icon name={h.icon}/><span>{h.name}</span></span>{selected>dayKey?<span className="progress-upcoming-label">Upcoming</span>:<StatusBox status={dayStatus(data,h,selectedDay,today)}/>}</div>)}{!selectedStats.total&&<p className="muted">No activities scheduled for this day.</p>}</div></div>}
    </section>
    </>}
  </section>;
}
