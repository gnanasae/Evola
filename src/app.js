import { exportBackup, readBackup } from "./backup.js";

const today=new Date(),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),dayKey=iso(today),startWeek=d=>{let x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x},weekStart=startWeek(today);const base=[['Drink water · 3L','💧'],['Morning walk','🚶'],['Read 10 pages','📖'],['Meditation','🧘'],['Face wash','✨'],['Workout','💪'],['Healthy breakfast','🍎'],['Journal','📝']];const initial=()=>({habits:base.map((a,i)=>({id:i+1,name:a[0],icon:a[1],days:[1,1,1,1,1,1,1],paused:false,created:dayKey})),records:{},settings:{reminders:true,summary:false,weekStart:'monday',timeFormat:'12'},skips:{}});let state;try{state=JSON.parse(localStorage.getItem('evola_v1'))||initial()}catch{state=initial()}let activityScreen='list',draft=null,editId=null,editNew=false,scheduleMonth=new Date(today.getFullYear(),today.getMonth(),1),calendarOpen=false;let trackWeekOffset=0,trackCalendarOpen=false;let calendarPickerOpen=false,periodPickerOpen=false;let page='Home',filter='all',manage=false,editor=null,period='week',periodOffset=0,calOffset=0,selectedDate=dayKey,expanded=true,resetOpen=false,aboutOpen=false;const save=(changedDay)=>{if(changedDay)statsByDay.delete(changedDay);else statsByDay.clear();try{localStorage.setItem('evola_v1',JSON.stringify(state))}catch(e){console.warn('Evola could not save locally',e)}};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const dateFrom=s=>new Date(s+'T12:00:00');const weekday=d=>(d.getDay()+6)%7;const scheduleAt = (habit, key) => {
  let latest;
  for (const entry of habit.scheduleHistory ?? []) {
    if (entry.effective <= key && (!latest || latest.effective <= entry.effective)) latest = entry;
  }
  return latest ?? habit;
};
const scheduledOn = (habit, key, dayIndex) => {
  if (habit.created && key < habit.created) return false;
  const rule = scheduleAt(habit, key);
  return !rule.paused && !!(rule.days || habit.days)[dayIndex] && !rule.skips?.includes(key);
};
const scheduled = (habit, date) => scheduledOn(habit, iso(date), weekday(date));
const todays=()=>state.habits.filter(h=>scheduled(h,today));const done=(h,key)=>state.records[key]?.[h.id]===true;const mark=(id,key,checked)=>{if(key>dayKey)return;state.records[key]??={};state.records[key][id]=checked;save(key);render()};const getScheduled=d=>state.habits.filter(h=>scheduled(h,d));const statsByDay = new Map();
function stats(date) {
  const key = iso(date);
  const cached = statsByDay.get(key);
  if (cached) return cached;

  const dayIndex = weekday(date);
  const records = state.records[key];
  let total = 0, done = 0;
  for (const habit of state.habits) {
    if (!scheduledOn(habit, key, dayIndex)) continue;
    total++;
    if (records?.[habit.id] === true) done++;
  }
  const result = { total, done, rate: total ? Math.round(done / total * 100) : 0 };
  if (statsByDay.size >= 4096) statsByDay.delete(statsByDay.keys().next().value);
  statsByDay.set(key, result);
  return result;
}
const shortDate = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', year:'numeric' });
const longDate = new Intl.DateTimeFormat('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
const monthYear = new Intl.DateTimeFormat('en-GB', { month:'long', year:'numeric' });
const weekdayShort = new Intl.DateTimeFormat('en-GB', { weekday:'short' });
const monthShort = new Intl.DateTimeFormat('en-GB', { month:'short' });
const format = date => shortDate.format(date);
const formatLong = date => longDate.format(date);
const dateAdd=(d,n)=>{let a=new Date(d);a.setDate(a.getDate()+n);return a};const navItems=[['Home','⌂'],['Progress','▥']];let renderedNavPage;
function navRender(){if(renderedNavPage===page)return;renderedNavPage=page;document.getElementById('nav').innerHTML=navItems.map(([n,i])=>`<button class="nav ${n===page?'active':''}" data-page="${n}"${n===page?' aria-current="page"':''}><span class="ico" aria-hidden="true">${i}</span>${n}</button>`).join('')};function insightSparkle(){return `<svg class="insight-sparkle" viewBox="0 0 36 36" aria-hidden="true"><path fill="#168451" d="M14 1C17 11 20 14 30 17C20 20 17 23 14 33C11 23 8 20 0 17C8 14 11 11 14 1Z"/><path fill="#7dbd94" d="M29 22C30 26 32 28 36 29C32 30 30 32 29 36C28 32 26 30 22 29C26 28 28 26 29 22Z"/></svg>`}function aiInsight(st,pending){if(!st.total)return 'Add an activity to begin building your routine.';if(st.done===st.total)return 'All activities finished today. Enjoy your progress!';if(st.done===0)return 'Your day is ready. Start with '+esc(pending[0]?.name||'one small activity')+'.';if(st.total-st.done===1)return 'Just one activity left: '+esc(pending[0]?.name||'your final step')+'.';return st.done+' activities completed. Keep your momentum going!'}function home() {
  if (activityScreen === 'edit') return editScreen();
  if (activityScreen === 'schedule') return scheduleScreen();

  const summary = stats(today);
  const habits = manage ? state.habits : todays();
  return `<section class="card today-card">
    <div class="head today-head">
      <div><h1 class="title today-title">Today</h1><div class="muted">${formatLong(today)}</div></div>
      <div class="home-activity-actions">
        <button class="btn outline tiny" data-action="manage" aria-pressed="${manage}">${manage?'Done':'Manage'}</button>
        <button class="btn tiny" data-action="add" aria-label="Add activity">+ Add</button>
      </div>
    </div>
    <div class="today-count">${summary.done} of ${summary.total} complete</div>
    <div class="progress today-track" role="progressbar" aria-label="Today's activities completed" aria-valuenow="${summary.rate}"><div style="width:${summary.rate}%"></div></div>
    <div class="today-list">${habits.map(habit => {
      const complete = !manage && done(habit, dayKey);
      const name = `<span class="activity-icon" aria-hidden="true">${esc(habit.icon)}</span>
        <span class="label">${esc(habit.name)}</span>`;
      return `<div class="activity sortable-row home-activity ${complete?'done':''}" data-sort-id="${habit.id}">
        ${manage ? `<div class="home-checkin home-manage-name">${name}</div>` :
          `<label class="home-checkin">${name}
            <input type="checkbox" aria-label="Complete ${esc(habit.name)}" data-check="${habit.id}" data-date="${dayKey}" ${complete?'checked':''}>
          </label>`}
        ${manage?`<span class="drag-handle" role="button" aria-label="Move ${esc(habit.name)} with the up or down arrow keys" tabindex="0">⠿</span>
          <button class="home-edit" data-edit="${habit.id}" aria-label="Edit ${esc(habit.name)}">⋯</button>`:''}
      </div>`;
    }).join('') || '<div class="empty">No activities scheduled today.</div>'}</div>
  </section>`;
}
function scheduleScreen(){const y=scheduleMonth.getFullYear(),m=scheduleMonth.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,total=new Date(y,m+1,0).getDate(),count=draft.days.filter(Boolean).length,skips=draft.skips||[],freq=count===7?'daily':draft.days.every((v,i)=>v===(i<5?1:0))?'weekdays':'custom';return `<div class="subhead"><button class="backbtn" data-action="back-edit" aria-label="Back to edit">←</button><h2>Activity Schedule</h2></div><section class="card editcard"><div class="muted">Choose when to track this activity</div><h3 class="sectitle">Repeat</h3><div class="seg">${[['daily','Daily'],['weekdays','Weekdays'],['custom','Custom']].map(([v,n])=>`<button data-repeat="${v}" class="${scheduleMode===v?'active':''}">${n}</button>`).join('')}</div><div class="head topspace"><h3 class="sectitle">Active days</h3><span class="muted">${count} days / week</span></div><div class="daysrow">${['M','T','W','T','F','S','S'].map((n,i)=>`<button data-day="${i}" class="daypill ${draft.days[i]?'on':''}" aria-pressed="${!!draft.days[i]}">${n}</button>`).join('')}</div><div class="divider"></div><button class="setting-link" data-action="calendar-toggle"><span class="setting-icon">▦</span><span class="grow"><b>Skip specific dates</b><small>${skips.length} dates excluded</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${calendarOpen?'rotate(180deg)':'none'}"><path d="m6 9 6 6 6-6"/></svg></button>${calendarOpen?`<div class="exception-calendar"><div class="calendar-head"><button class="btn ghost" data-action="schedule-prev" aria-label="Previous month">‹</button><b>${scheduleMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button class="btn ghost" data-action="schedule-next" aria-label="Next month">›</button>${(y!==today.getFullYear()||m!==today.getMonth())?'<button class="btn outline tiny" data-action="schedule-today">Today</button>':''}</div>${calendarPickerOpen?`<input type="month" class="track-calendar-input" id="historyMonthPicker" value="${y}-${String(m+1).padStart(2,'0')}" max="${dayKey.slice(0,7)}">`:''}<div class="cal">${['M','T','W','T','F','S','S'].map(d=>`<span class="dow">${d}</span>`).join('')}${Array.from({length:first},()=>'<span></span>').join('')}${Array.from({length:total},(_,i)=>{let key=iso(new Date(y,m,i+1));return `<button class="exception-day ${skips.includes(key)?'skipped':''}" data-skip="${key}" aria-pressed="${skips.includes(key)}">${i+1}</button>`}).join('')}</div><p class="note">Tap a date to skip it. Tap again to restore.</p></div>`:''}<button class="btn fullbtn" data-action="save-schedule" ${count?'':'disabled'}>Save schedule</button></section>`}
function editScreen() {
  const title = editNew ? 'Add Activity' : 'Edit Activity';
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const skips = [...(draft.skips ?? [])].sort();
  return `<section class="card editcard activity-editor">
    <header class="activity-editor-header">
      <button type="button" class="backbtn" data-action="back-list" aria-label="Back to Home">←</button>
      <h1>${title}</h1>
    </header>
    <label class="editor-label" for="editName">Activity name</label>
    <div class="editor-name">
      <span id="suggestedIcon" aria-hidden="true">${esc(editNew?suggestedActivityIcon(draft.name):draft.icon)}</span>
      <input id="editName" class="field" maxlength="80" value="${esc(draft.name)}" placeholder="Activity name">
    </div>
    <fieldset class="editor-repeat">
      <legend>Repeat on</legend>
      <div class="editor-days">${days.map((day,index)=>`<label class="editor-day">
        <input type="checkbox" class="sr-only" data-editor-day aria-label="${day}" ${draft.days[index]?'checked':''}>
        <span aria-hidden="true">${day.slice(0,2)}</span>
      </label>`).join('')}</div>
    </fieldset>
    <details id="editSkippedDates" class="editor-skips">
      <summary><span>Skipped dates</span><span class="muted">${skips.length||'None'}</span></summary>
      <label for="editSkipDate" class="editor-label">Choose a date to skip</label>
      <div class="editor-skip-entry">
        <input id="editSkipDate" class="field" type="date">
        <button type="button" class="btn outline tiny" data-action="add-skip-date" aria-label="Add skipped date">Add</button>
      </div>
      ${skips.length?`<ul class="editor-skip-list">${skips.map(date=>`<li>
        <span>${format(dateFrom(date))}</span>
        <button type="button" class="btn ghost tiny" data-skip="${esc(date)}" aria-label="Remove ${format(dateFrom(date))}">Remove</button>
      </li>`).join('')}</ul>`:''}
    </details>
    <div class="editor-options">
      <label class="setting-row"><b>Reminder</b><input type="checkbox" class="switch" role="switch" id="editReminder" ${draft.reminder?'checked':''}></label>
      <label class="setting-row editor-time" ${draft.reminder?'':'hidden'}><span>Reminder time</span><input type="time" id="editTime" class="field timefield" value="${esc(draft.time||'07:00')}" ${draft.reminder?'':'disabled'}></label>
      <label class="setting-row"><b>Pause activity</b><input type="checkbox" class="switch" role="switch" id="editPaused" ${draft.paused?'checked':''}></label>
    </div>
    <p id="editError" class="editor-error" role="alert" hidden></p>
    <button class="btn fullbtn" data-action="save-edit">${editNew?'Add activity':'Save changes'}</button>
    ${editNew?'':`<button class="deletebtn" data-action="ask-delete">Delete activity</button>`}
    ${deleteConfirm?`<div class="insight">Delete this activity and its history?
      <div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-delete">Cancel</button><button class="btn tiny" data-action="delete-edit">Delete</button></div>
    </div>`:''}
  </section>`;
}

function routine(){if(activityScreen==='edit')return editScreen();if(activityScreen==='schedule')return scheduleScreen();let dates=Array.from({length:7},(_,i)=>dateAdd(weekStart,i+trackWeekOffset*7));return `<section class="card"><button class="manage-toggle" data-action="manage" aria-expanded="${manage}"><span><b class="title">Manage Activities</b><small class="muted" style="display:block;margin-top:5px">${state.habits.length} activities</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>${manage?`<div class="divider"></div><div class="head"><span></span><button class="btn tiny" data-action="add">+ Add</button></div><div id="sortable">${state.habits.map(h=>`<div class="manage-row sortable-row" data-sort-id="${h.id}"><span class="drag-handle" role="button" aria-label="Move activity" tabindex="0">⠿</span><span class="activity-icon">${esc(h.icon)}</span><span class="manage-name" style="${h.paused?'color:#9aa99e':''}">${esc(h.name)}<small class="muted" style="display:block;margin-top:3px">${h.days.every(Boolean)?'Daily':h.days.join('')==='1111100'?'Weekdays':h.days.map((v,i)=>v?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:null).filter(Boolean).join(', ')}</small>${h.paused?'<small class="muted" style="display:block">Paused</small>':''}</span><button class="editicon" aria-label="Edit ${esc(h.name)}" data-edit="${h.id}">✎</button></div>`).join('')}</div>`:''}</section><section class="card"><div class="head"><div><div class="title">Track Activities</div><div class="muted" style="margin-top:5px">Weekly activity history</div></div></div><div class="track-nav global-track-nav"><button class="track-arrow" data-action="track-prev" aria-label="Previous week">‹</button><button class="track-date" data-action="track-calendar" aria-label="Choose week"><span>${format(dates[0])} – ${format(dates[6])}</span></button><button class="track-arrow" data-action="track-next" aria-label="Next week">›</button></div>${trackCalendarOpen?`<input class="track-calendar-input" type="date" id="trackDatePicker" value="${iso(dates[0])}" aria-label="Select date to navigate to week">`:''}${trackWeekOffset!==0?`<div class="global-today-wrap"><button class="global-today" data-action="track-today">Today</button></div>`:''}<div class="tracker-layout"><div class="tracker-fixed"><div class="tracker-head" style="justify-content:flex-start">Activity</div>${state.habits.filter(h=>!h.paused).map(h=>`<div class="tracker-name" title="${esc(h.name)}"><span>${esc(h.icon)}</span><span>${esc(h.name)}</span></div>`).join('')}</div><div class="tracker-days" id="trackerDays"><div class="tracker-day-grid"><div class="tracker-day-row">${dates.map(d=>`<div class="tracker-head ${iso(d)===dayKey?'today':''}" data-today-column="${iso(d)===dayKey?'true':'false'}"><span>${d.toLocaleDateString('en-US',{weekday:'short'}).slice(0,1)}</span><b>${d.getDate()}</b></div>`).join('')}</div>${state.habits.filter(h=>!h.paused).map(h=>`<div class="tracker-day-row">${dates.map(d=>`<div class="tracker-cell ${iso(d)===dayKey?'today':''}">${statusBox(activityDayStatus(h,d))}</div>`).join('')}</div>`).join('')}</div></div></div><div class="tracker-guide">${globalStatusGuide()}</div><p class="ai-text">${insightSparkle()}${aiInsight(stats(today),todays().filter(h=>!done(h,dayKey)))}</p></section>`}

function periodRange(offset=periodOffset){
 let start,end;
 if(period==='week'){start=dateAdd(startWeek(today),offset*7);end=dateAdd(start,6)}
 else if(period==='month'){start=new Date(today.getFullYear(),today.getMonth()+offset,1);end=new Date(start.getFullYear(),start.getMonth()+1,0)}
 else{start=new Date(today.getFullYear()+offset,0,1);end=new Date(today.getFullYear()+offset,11,31)}
 return {start,end,valid:start<=today};
}
function periodStats(offset){
 const r=periodRange(offset);if(!r.valid)return {rate:null,done:0,total:0};
 let total=0,completed=0;
 for(let d=new Date(r.start);d<=r.end&&d<=today;d=dateAdd(d,1)){
  const st=stats(d);total+=st.total;completed+=st.done;
 }
 return {rate:total?Math.round(completed/total*100):null,done:completed,total};
}
function calendarStatus(d){
 if(d>today)return 'future';
 const st=stats(d);
 if(!st.total)return 'rest';
 if(st.done===st.total)return 'completed';
 if(st.done>0)return 'partial';
 if(iso(d)===dayKey)return 'today';
 return 'missed';
}
function activityDayStatus(h,d){if(!scheduled(h,d))return 'rest';const k=iso(d);if(done(h,k))return 'completed';if(k<dayKey)return 'missed';return 'pending'}
const activityStatuses = {
  completed: { label:'Completed', symbol:'✓' },
  missed: { label:'Missed', symbol:'×' },
  pending: { label:'Pending', symbol:'' },
  partial: { label:'Partially completed', symbol:'◐' },
  rest: { label:'Not scheduled', symbol:'–' },
};
function statusBox(status) {
  const { label, symbol } = activityStatuses[status];
  return `<span class="status-box ${status}" role="img" aria-label="${label}" title="${label}">${symbol}</span>`;
}
function statusGuide() {
  return `<div class="status-guide" aria-label="Status guide">${Object.entries(activityStatuses).map(([status, { label }]) =>
    `<span class="guide-entry">${statusBox(status)}<span>${label}</span></span>`).join('')}</div>`;
}
function globalStatusGuide(){return `<details class="global-status-guide"><summary>Status Guide <svg class="manage-chevron guide-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${statusGuide()}</details>`}
function globalPeriodNav(title){const r=periodRange();return `<div class="global-nav-head"><b class="title">${title}</b><div class="global-view-switch" role="group" aria-label="Progress and calendar period">${['week','month','year'].map(p=>`<button class="${period===p?'active':''}" data-period="${p}" aria-label="${p}" aria-pressed="${period===p}">${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div></div><div class="global-date-nav"><button class="global-arrow" data-action="prev-period" aria-label="Previous ${period}">‹</button><button class="global-date-label" data-action="period-picker" aria-label="Choose period">${period==='year'?r.start.getFullYear():period==='month'?r.start.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):`${format(r.start)} – ${format(r.end)}`}</button><button class="global-arrow" data-action="next-period" aria-label="Next ${period}" ${periodOffset>=0?'disabled':''}>›</button></div>${periodOffset!==0?`<div class="global-today-wrap"><button type="button" class="global-today" data-action="period-today">Today</button></div>`:``}${periodPickerOpen?`<input type="date" class="track-calendar-input" id="periodDatePicker" aria-label="Choose date" value="${selectedDate||iso(r.start)}" max="${dayKey}">`:``}`}

function progressEmoji(rate){if(rate===null)return ['🌱','Ready to begin'];if(rate===100)return ['🥳','Goal achieved!'];if(rate>=80)return ['🤩','Amazing work!'];if(rate>=60)return ['😎','Great going!'];if(rate>=40)return ['😊','Making progress!'];if(rate>=20)return ['🙂','Keep going!'];return ['🌱','Getting started'];}
function moveProgressPeriod(delta) {
  const nextOffset = periodOffset + delta;
  if (nextOffset > 0 || nextOffset === periodOffset) return;
  const { start } = periodRange(nextOffset);
  const dayIndex = selectedDate ? weekday(dateFrom(selectedDate)) : weekday(today);
  selectedDate = nextOffset === 0 ? dayKey : iso(period === 'week' ? dateAdd(start, dayIndex) : start);
  expanded = true;
  periodOffset = nextOffset;
}
function weeklyDetailGrid(start){const days=Array.from({length:7},(_,i)=>dateAdd(start,i));const habits=state.habits.filter(h=>days.some(d=>scheduled(h,d)));return `<div class="weekly-detail"><div class="weekly-names"><div class="weekly-label">Activity</div>${habits.map(h=>`<div class="weekly-name"><span>${esc(h.icon)}</span><span title="${esc(h.name)}">${esc(h.name)}</span></div>`).join('')}</div><div class="weekly-scroll" id="weeklyDetailScroll"><div class="weekly-days"><div class="weekly-row">${days.map(d=>`<button class="weekly-day ${iso(d)===dayKey?'today':''} ${iso(d)===selectedDate?'selected':''}" data-date-select="${iso(d)}" aria-label="${formatLong(d)}" aria-pressed="${iso(d)===selectedDate}"${iso(d)===dayKey?' aria-current="date"':''}><span>${d.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,1)}</span><b>${d.getDate()}</b></button>`).join('')}</div>${habits.map(h=>`<div class="weekly-row">${days.map(d=>`<div class="weekly-cell ${iso(d)===dayKey?'today':''} ${iso(d)===selectedDate?'selected':''}">${statusBox(activityDayStatus(h,d))}</div>`).join('')}</div>`).join('')}</div></div></div>${habits.length?'':'<p class="muted">No activities scheduled this week.</p>'}`}
function progress(section){
 const current=periodStats(periodOffset);
 if (section === 'score') {
   return `<div class="activity-progress-card">${globalPeriodNav('Progress')}
     <div class="simple-progress-score"><strong>${current.rate==null?'—':current.rate+'%'}</strong><span>${current.done} of ${current.total} completed</span></div>
     <div class="progress period-completion" role="progressbar" aria-label="Period completion" aria-valuenow="${current.rate??0}" aria-valuetext="${current.done} of ${current.total} completed"><div style="width:${current.rate??0}%"></div></div>
   </div>`;
 }
 const r=periodRange();
 const renderDate=d=>{const key=iso(d),status=calendarStatus(d),mark=activityStatuses[status==='today'?'pending':status];return `<button class="date ${status} ${selectedDate===key?'selected':''}" data-date-select="${key}" aria-label="${formatLong(d)}${mark?`, ${mark.label}`:', future date'}" aria-pressed="${selectedDate===key}"><span>${d.getDate()}</span>${mark?`<span class="date-status" aria-hidden="true">${mark.symbol || '□'}</span>`:''}</button>`};
 let calendar='';
 if (period === 'week') {
   calendar = `<div class="cal weekly-timeline" role="group" aria-label="Daily completion">
     ${Array.from({length:7}, (_, index) => {
       const date = dateAdd(r.start,index);
       const key = iso(date);
       const future = key > dayKey;
       const selected = key === selectedDate;
       const day = future ? null : stats(date);
       const completion = future ? 'Future date' : day.total ? `${day.done} of ${day.total} completed` : 'No activities scheduled';
       return `<button type="button" class="timeline-day${key===dayKey?' timeline-today':''}" data-date-select="${key}"
         aria-label="${formatLong(date)}, ${completion}" aria-pressed="${selected}"${key===dayKey?' aria-current="date"':''}>
         <span class="timeline-weekday">${weekdayShort.format(date)}</span><strong>${date.getDate()}</strong>
         <span class="timeline-track" aria-hidden="true"><span style="width:${day?.rate??0}%"></span></span>
       </button>`;
     }).join('')}
   </div>`;
 }
 if(period==='month'){const month=r.start,blank=weekday(month),days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();calendar=`<div class="cal">${['M','T','W','T','F','S','S'].map(x=>`<div class="dow">${x}</div>`).join('')}${Array.from({length:blank},()=>'<span></span>').join('')}${Array.from({length:days},(_,i)=>renderDate(new Date(month.getFullYear(),month.getMonth(),i+1))).join('')}</div>`;}
 if(period==='year')calendar=`<div class="year-grid" role="group" aria-label="Months of ${r.start.getFullYear()}">${Array.from({length:12},(_,m)=>{const first=new Date(r.start.getFullYear(),m,1),last=new Date(first.getFullYear(),m+1,0);let total=0,completed=0;for(let d=new Date(first);d<=last&&d<=today;d=dateAdd(d,1)){const st=stats(d);total+=st.total;completed+=st.done}const pct=total?Math.round(completed/total*100):null;const selected=selectedDate&&dateFrom(selectedDate).getFullYear()===first.getFullYear()&&dateFrom(selectedDate).getMonth()===m;const shade=pct===null?'no-data':pct===100?'full':pct>0?'some':'none';return `<button type="button" class="year-month ${shade} ${selected?'selected':''}" data-month-select="${m}" aria-label="View ${monthYear.format(first)}${pct===null?', no scheduled check-ins':`, ${pct}% completed`}" aria-pressed="${!!selected}"><span class="year-month-name">${monthShort.format(first)}</span><span class="year-month-bar" aria-hidden="true"><i style="width:${pct||0}%"></i></span></button>`}).join('')}</div>`;
 const sel = selectedDate ? dateFrom(selectedDate) : null;
 const selectedInRange = sel && iso(sel) >= iso(r.start) && iso(sel) <= iso(r.end);
 const detail = selectedInRange && period !== 'year' ? `<div class="detail simple-date-detail">
   <button class="detailhead" data-action="expand" aria-expanded="${expanded}">
     <b class="small">${formatLong(sel)}</b><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${expanded?'rotate(180deg)':'none'}"><path d="m6 9 6 6 6-6"/></svg>
   </button>
   ${expanded ? period === 'week' ? weeklyDetailGrid(r.start) :
     getScheduled(sel).map(h => `<div class="detailrow"><span>${esc(h.icon)} ${esc(h.name)}</span>${statusBox(activityDayStatus(h,sel))}</div>`).join('') ||
       '<p class="muted">No activities scheduled for this day.</p>' : ''}
 </div>` : '';
 return `<div class="activity-calendar-card">${calendar}${detail}${globalStatusGuide()}</div>`;
}
function progressPage(){
  return `<section class="card unified-progress-card">${progress('score')}${progress('calendar')}</section>`;
}
function settings(){let s=state.settings;return `<section class="card"><div class="head"><div class="title">Settings</div><button class="btn outline tiny" data-page="Home">← Back</button></div><div class="muted topspace">Personalize your Evola experience</div><div class="divider"></div><div class="section">NOTIFICATIONS</div><label class="setting-row"><span><div class="setting-label">🔔 Daily reminders</div><div class="muted">Activity reminder preference</div></span><input class="switch" type="checkbox" data-setting="reminders" ${s.reminders?'checked':''}></label><label class="setting-row"><span><div class="setting-label">▤ Daily summary</div><div class="muted">Daily completion recap preference</div></span><input class="switch" type="checkbox" data-setting="summary" ${s.summary?'checked':''}></label><div class="divider"></div><div class="section">PREFERENCES</div><div class="setting-row"><span class="setting-label">▦ Start of week</span><select class="field" data-setting="weekStart"><option value="monday" ${s.weekStart==='monday'?'selected':''}>Monday</option><option value="sunday" ${s.weekStart==='sunday'?'selected':''}>Sunday</option></select></div><div class="setting-row"><span class="setting-label">◷ Time format</span><select class="field" data-setting="timeFormat"><option value="12" ${s.timeFormat==='12'?'selected':''}>12-hour</option><option value="24" ${s.timeFormat==='24'?'selected':''}>24-hour</option></select></div><div class="divider"></div><div class="section">DATA & APP</div><div class="setting-row"><div><div class="setting-label">Activity backup</div><div class="muted">Move your routine and history between browsers.</div></div><div class="btnrow"><button class="btn outline tiny" data-action="export-backup">Export</button><button class="btn outline tiny" data-action="import-backup">Import</button></div></div><input type="file" id="backup-file" accept=".json,application/json" hidden><p id="backup-message" class="small" role="status"></p><div class="setting-row"><span class="setting-label"><svg class="evola-sprout-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 52V29"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#DDF2E7"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9EBD7"/><path d="M23 52H39"/></svg> View welcome</span><button class="btn outline tiny" data-action="welcome">Open</button></div><div class="setting-row"><span class="setting-label">↺ Reset progress</span><button class="btn outline tiny" data-action="reset">Reset</button></div>${resetOpen?`<div class="insight">This permanently clears locally recorded activity completions, not your routine.<div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-reset">Cancel</button><button class="btn tiny" data-action="confirm-reset">Confirm reset</button></div></div>`:''}<div class="setting-row"><span class="setting-label">ⓘ About Evola</span><button class="btn outline tiny" data-action="about">${aboutOpen?'Hide':'View'}</button></div>${aboutOpen?'<div class="insight">Evola helps you build routines and track consistency. Data is stored in this browser only. Notification delivery requires a future hosted integration.</div>':''}</section>`}
function render(revealDate = false) {
  const skippedDatesOpen = document.getElementById('editSkippedDates')?.open;
  const oldGrid = document.getElementById('weeklyDetailScroll');
  const oldSelection = oldGrid?.querySelector('.weekly-day.selected')?.dataset.dateSelect;
  const scrollLeft = oldGrid?.scrollLeft ?? 0;
  const guideOpen = document.querySelector('.activity-calendar-card .global-status-guide')?.open;
  document.getElementById('topSettings').style.display=page==='Settings'?'none':'';
  navRender();
  document.getElementById('nav').style.display=page==='Home'&&activityScreen!=='list'?'none':'';
  document.getElementById('view').innerHTML=page==='Home'?home():page==='Progress'?progressPage():settings();
  const skippedDates = document.getElementById('editSkippedDates');
  if (skippedDates && skippedDatesOpen) skippedDates.open = true;
  if (guideOpen) {
    const guide = document.querySelector('.activity-calendar-card .global-status-guide');
    if (guide) guide.open = true;
  }
  const grid = document.getElementById('weeklyDetailScroll');
  if (!grid) return;
  grid.scrollLeft = scrollLeft;
  const target = grid.querySelector('.weekly-day.selected');
  if (!target || (!revealDate && oldSelection === target.dataset.dateSelect)) return;
  const bounds = grid.getBoundingClientRect();
  const column = target.getBoundingClientRect();
  if (column.left >= bounds.left && column.right <= bounds.right) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  grid.scrollTo({ left: grid.scrollLeft + column.left - bounds.left - (grid.clientWidth - column.width) / 2,
    behavior: oldGrid && !reduce ? 'smooth' : 'auto' });
}
document.addEventListener('click',e=>{let t=e.target.closest('button,[data-action],[data-date-select]');if(!t)return;if(t.dataset.page){page=t.dataset.page;activityScreen='list';render();window.scrollTo(0,0);return}if(t.dataset.filter){filter=t.dataset.filter;render()}if(t.dataset.period){
  period=t.dataset.period;periodOffset=0;selectedDate=dayKey;expanded=true;periodPickerOpen=false;
  render();
  document.querySelector(`[data-period="${period}"]`)?.focus({preventScroll:true});
  return;
}
if(t.dataset.dateSelect){
  selectedDate=t.dataset.dateSelect;expanded=true;render(true);
  const region=t.classList.contains('weekly-day')?'.weekly-days':'.activity-calendar-card .cal';
  document.querySelector(`${region} [data-date-select="${selectedDate}"]`)?.focus({preventScroll:true});
  return;
}
if(t.dataset.monthSelect!==undefined){
  const month=Number(t.dataset.monthSelect);
  const year=today.getFullYear()+periodOffset;
  period='month';periodOffset=(year-today.getFullYear())*12+month-today.getMonth();
  selectedDate=periodOffset===0?dayKey:iso(new Date(year,month,1));expanded=true;
  render();return;
}
if(t.dataset.edit!==undefined){startEdit(Number(t.dataset.edit));return}if(t.dataset.pause){let h=state.habits.find(h=>h.id===Number(t.dataset.pause));h.paused=!h.paused;save();render()}if(t.dataset.repeat){syncDraft();scheduleMode=t.dataset.repeat;if(scheduleMode==='daily')draft.days=[1,1,1,1,1,1,1];else if(scheduleMode==='weekdays')draft.days=[1,1,1,1,1,0,0];else if(!draft.days.some(Boolean))draft.days=[1,0,0,0,0,0,0];render();return}if(t.dataset.day!==undefined){syncDraft();let i=Number(t.dataset.day);draft.days[i]=draft.days[i]?0:1;scheduleMode='custom';render();return}if(t.dataset.skip){syncDraft();let k=t.dataset.skip;draft.skips??=[];draft.skips=draft.skips.includes(k)?draft.skips.filter(x=>x!==k):[...draft.skips,k];render();return}let a=t.dataset.action;if(!a)return;if(a==='track-prev')trackWeekOffset--;if(a==='track-next')trackWeekOffset++;if(a==='track-today'){trackWeekOffset=0;trackCalendarOpen=false}if(a==='track-calendar')trackCalendarOpen=!trackCalendarOpen;if(a==='manage'){manage=!manage;render();document.querySelector('[data-action=manage]')?.focus({preventScroll:true});return}if(a==='back-list'){activityScreen='list';page='Home';draft=null;render();window.scrollTo(0,0);return}if(a==='back-edit'){activityScreen='edit';render();window.scrollTo(0,0);return}if(a==='open-schedule'){syncDraft();activityScreen='schedule';render();window.scrollTo(0,0);return}if(a==='save-schedule'){syncDraft();activityScreen='edit';render();window.scrollTo(0,0);return}if(a==='calendar-toggle'){syncDraft();calendarOpen=!calendarOpen}if(a==='schedule-today'){scheduleMonth=new Date(today.getFullYear(),today.getMonth(),1)}if(a==='schedule-prev'){scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()-1,1)}if(a==='schedule-next'){scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()+1,1)}if(a==='add-skip-date'){
  const input=document.getElementById('editSkipDate');
  if(!input.value||!input.checkValidity()){input.focus();return}
  syncDraft();
  if(!draft.skips.includes(input.value))draft.skips.push(input.value);
  render();document.getElementById('editSkipDate')?.focus({preventScroll:true});return;
}
if(a==='save-edit'){syncDraft();if(!draft.name.trim()||!draft.days.some(Boolean)){
  const error=document.getElementById('editError');
  if(error){error.hidden=false;error.textContent=draft.name.trim()?'Choose at least one day.':'Enter an activity name.'}
  document.querySelector(draft.name.trim()?'[data-editor-day]':'#editName')?.focus();
  return;
}if(editNew){draft.icon=suggestedActivityIcon(draft.name);draft.id=Math.max(0,...state.habits.map(x=>x.id))+1;state.habits.push(draft)}else{let idx=state.habits.findIndex(x=>x.id===editId);if(idx>=0){const old=state.habits[idx];const changed=JSON.stringify([old.days,old.skips,old.paused])!==JSON.stringify([draft.days,draft.skips,draft.paused]);if(changed){const history=old.scheduleHistory||[{effective:old.created||dayKey,days:old.days,skips:old.skips||[],paused:old.paused}];draft.scheduleHistory=[...history.filter(x=>x.effective!==dayKey),{effective:dayKey,days:[...draft.days],skips:[...(draft.skips||[])],paused:draft.paused}]}state.habits[idx]=draft}}save();activityScreen='list';page='Home';render();window.scrollTo(0,0);return}if(a==='ask-delete'){syncDraft();deleteConfirm=true};if(a==='cancel-delete'){syncDraft();deleteConfirm=false};if(a==='delete-edit'){state.habits=state.habits.filter(x=>x.id!==editId);for(const rec of Object.values(state.records))delete rec[editId];save();activityScreen='list';page='Home';render();window.scrollTo(0,0);return}if(a==='add'){startEdit(null);return}if(a==='calendar-picker')calendarPickerOpen=!calendarPickerOpen;if(a==='period-picker')periodPickerOpen=!periodPickerOpen;if(a==='calendar-today'){calOffset=0;selectedDate=dayKey;expanded=false}if(a==='prev-month'){calOffset--;selectedDate='';expanded=false}if(a==='next-month'&&calOffset<0){calOffset++;selectedDate='';expanded=false}if(a==='period-today'){periodOffset=0;selectedDate=dayKey;expanded=true}
if(a==='prev-period')moveProgressPeriod(-1);
if(a==='next-period')moveProgressPeriod(1);
if(a==='expand')expanded=!expanded;if(a==='reset')resetOpen=true;if(a==='cancel-reset')resetOpen=false;if(a==='confirm-reset'){state.records={};resetOpen=false;save()}if(a==='about')aboutOpen=!aboutOpen;if(a==='export-backup'){exportBackup(state);return}if(a==='import-backup'){document.getElementById('backup-file').click();return}if(a==='welcome'){showWelcome(true);return}render()});document.addEventListener('input',e=>{if(e.target.id==='editName'&&editNew){const el=document.getElementById('suggestedIcon');if(el)el.textContent=suggestedActivityIcon(e.target.value)}});document.addEventListener('change',e=>{let t=e.target;if(t.id==='backup-file'){restoreBackup(t.files[0]);return}if(t.id==='historyMonthPicker'&&t.value){const [y,m]=t.value.split('-').map(Number);calOffset=(y-today.getFullYear())*12+m-1-today.getMonth();selectedDate='';calendarPickerOpen=false;render();return}if(t.id==='periodDatePicker'&&t.value){
  const date=dateFrom(t.value);
  periodOffset=period==='week'?Math.round((startWeek(date)-weekStart)/604800000):
    period==='month'?(date.getFullYear()-today.getFullYear())*12+date.getMonth()-today.getMonth():
    date.getFullYear()-today.getFullYear();
  selectedDate=iso(date);expanded=true;periodPickerOpen=false;render(true);return;
}if(t.id==='trackDatePicker'&&t.value){let picked=startWeek(dateFrom(t.value));trackWeekOffset=Math.round((Date.UTC(picked.getFullYear(),picked.getMonth(),picked.getDate())-Date.UTC(weekStart.getFullYear(),weekStart.getMonth(),weekStart.getDate()))/604800000);trackCalendarOpen=false;render();return}if(t.dataset.check){if(t.dataset.date>dayKey){t.checked=false;return}mark(Number(t.dataset.check),t.dataset.date,t.checked);document.querySelector(`[data-check="${Number(t.dataset.check)}"]`)?.focus({preventScroll:true})}if(t.id==='editReminder'){
  draft.reminder=t.checked;
  const time=document.getElementById('editTime');
  time.disabled=!t.checked;
  time.closest('.editor-time').hidden=!t.checked;
  return;
}if(t.dataset.setting){state.settings[t.dataset.setting]=t.type==='checkbox'?t.checked:t.value;save();render()}});let scheduleMode='daily';let deleteConfirm=false;function startEdit(id){editId=id;editNew=id===null;let h=state.habits.find(x=>x.id===id);draft=h?JSON.parse(JSON.stringify(h)):{name:'',icon:'✨',days:[1,1,1,1,1,1,1],skips:[],paused:false,created:dayKey,reminder:false,time:'07:00'};scheduleMode=draft.days.every(Boolean)?'daily':draft.days.join('')==='1111100'?'weekdays':'custom';draft.skips??=[];draft.time??='07:00';draft.reminder??=false;deleteConfirm=false;calendarOpen=false;activityScreen='edit';page='Home';render();window.scrollTo(0,0)}function syncDraft(){if(!draft)return;const days=document.querySelectorAll('[data-editor-day]');if(days.length)draft.days=Array.from(days,day=>Number(day.checked));const name=document.getElementById('editName'),reminder=document.getElementById('editReminder'),time=document.getElementById('editTime'),paused=document.getElementById('editPaused');if(name)draft.name=name.value;if(reminder)draft.reminder=reminder.checked;if(time)draft.time=time.value;if(paused)draft.paused=paused.checked}
function moveActivity(from,to){if(from===to)return;let i=state.habits.findIndex(h=>h.id===from),j=state.habits.findIndex(h=>h.id===to);if(i<0||j<0)return;const [h]=state.habits.splice(i,1);state.habits.splice(j,0,h);save();render()}
let touchDrag=null;
function clearDrag(){if(!touchDrag)return;touchDrag.row.classList.remove('dragging');touchDrag.row.style.transform='';touchDrag.row.style.zIndex='';touchDrag.row.style.position='';document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));touchDrag=null}
document.addEventListener('contextmenu',e=>{if(e.target instanceof Element&&e.target.closest('.drag-handle'))e.preventDefault()});
document.addEventListener('selectstart',e=>{if(e.target instanceof Element&&e.target.closest('.drag-handle,.sortable-row.dragging'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const handle=e.target.closest('.drag-handle');if(!handle||e.button!==0)return;const row=handle.closest('.sortable-row');if(!row)return;e.preventDefault();touchDrag={id:Number(row.dataset.sortId),pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false,handle,row,target:null};try{handle.setPointerCapture(e.pointerId)}catch{} });
document.addEventListener('pointermove',e=>{const t=touchDrag;if(!t||e.pointerId!==t.pointer)return;const delta=e.clientY-t.y;if(!t.active&&Math.hypot(e.clientX-t.x,delta)>5){t.active=true;t.row.classList.add('dragging');t.row.style.position='relative';t.row.style.zIndex='10'}if(!t.active)return;e.preventDefault();t.row.style.transform=`translateY(${delta}px) scale(1)`;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sortable-row');document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));if(el&&el!==t.row&&el.parentElement===t.row.parentElement){el.classList.add('drop-target');t.target=Number(el.dataset.sortId)}else{t.target=null}if(e.clientY<90)window.scrollBy(0,-12);else if(e.clientY>innerHeight-105)window.scrollBy(0,12)},{passive:false});
document.addEventListener('pointerup',e=>{const t=touchDrag;if(!t||e.pointerId!==t.pointer)return;const target=t.target;const active=t.active;const id=t.id;clearDrag();if(active&&target!==null)moveActivity(id,target)});
document.addEventListener('pointercancel',clearDrag);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDrag()});
const onboardPages=[{title:'Small steps.\nBetter every day.',description:'Build better habits, one day at a time.'},{title:'Your day.\nYour routine.',description:'Plan activities and stay consistent.'},{title:'See your growth.',description:'Track progress, build streaks, and celebrate achievements.'}];
let onboardIndex=0,setupStage='choose',selectedPresets=new Set(['wake','workout','read']),customPresets=[],setupDraft=[];
function suggestedActivityIcon(name){const n=String(name||'').toLowerCase().trim();const rules=[[/wash|face|shower|bath|skincare|brush|teeth|floss|hygiene/, '🫧'],[/yoga|stretch|pilates/, '🧘'],[/meditat|mindful|breath|pray/, '🪷'],[/run|jog|sprint/, '🏃'],[/gym|workout|exercise|weight|fitness|lift/, '🏋️'],[/walk|steps|hike/, '🚶'],[/cycl|bike|bicycle/, '🚴'],[/swim/, '🏊'],[/read|book|novel/, '📖'],[/study|learn|course|homework/, '📚'],[/water|hydrat|drink/, '💧'],[/sleep|bed|rest|nap/, '😴'],[/wake|morning|sunrise/, '🌅'],[/cook|meal|breakfast|lunch|dinner|food/, '🍳'],[/clean|tidy|laundry|organize/, '🧹'],[/code|program|develop|computer/, '💻'],[/journal|write|diary/, '✍️'],[/music|sing|guitar|piano/, '🎵'],[/garden|plant|flower/, '🌱'],[/pet|dog|cat/, '🐾'],[/shop|grocery/, '🛒'],[/work|office|email/, '💼'],[/save|budget|money|finance/, '💰'],[/medicine|vitamin|pill/, '💊'],[/call|family|friend/, '📞']];return rules.find(([re])=>re.test(n))?.[1]||'✨'}
const activityPresets=[{id:'wake',name:'Wake up early',icon:'☀️',time:'06:00'},{id:'workout',name:'Workout',icon:'💪',time:'07:00'},{id:'meditate',name:'Meditation',icon:'🧘',time:'07:30'},{id:'read',name:'Read a book',icon:'📖',time:'20:00'},{id:'water',name:'Drink water',icon:'💧',time:'09:00'},{id:'sleep',name:'Sleep on time',icon:'🌙',time:'22:00'},{id:'walk',name:'Morning walk',icon:'🚶',time:'06:30'},{id:'healthy',name:'Healthy eating',icon:'🍎',time:'08:00'},{id:'journal',name:'Journaling',icon:'📝',time:'21:00'},{id:'learn',name:'Learn a skill',icon:'📚',time:'19:00'},{id:'clean',name:'Clean your space',icon:'🧹',time:'18:00'},{id:'screen',name:'Reduce screen time',icon:'📵',time:'20:30'}];
function setOnboard(n){
 onboardIndex=Math.max(0,Math.min(2,n));
 const track=document.getElementById('slideTrack');
 if(track)track.style.transform=`translate3d(-${onboardIndex*100}%,0,0)`;
 document.getElementById('onboardTitle').textContent=onboardPages[onboardIndex].title;
 document.getElementById('onboardDescription').textContent=onboardPages[onboardIndex].description;
 document.getElementById('onboardDots').innerHTML=onboardPages.map((_,i)=>`<span class="${i===onboardIndex?'on':''}" aria-label="Slide ${i+1}"></span>`).join('');
 document.getElementById('welcomeContinue').textContent=onboardIndex===2?'Get started →':'Continue →';
}
let replayingWelcome = false;
function showWelcome(replay = false){replayingWelcome = replay;document.getElementById('setupOverlay').hidden=true;document.getElementById('welcome').hidden=false;document.body.classList.add('welcome-open');setOnboard(0)}
function finishOnboard(){if(replayingWelcome){document.getElementById("welcome").hidden=true;document.body.classList.remove("welcome-open");document.querySelector('[data-action="welcome"]')?.focus();return;}document.getElementById('welcome').hidden=true;setupStage='choose';showSetup()}
function showSetup(){document.getElementById('setupOverlay').hidden=false;document.body.classList.add('welcome-open');renderSetup()}
function finishSetup(skip=false){if(!skip){const old=state.habits;state.habits=setupDraft.map((a,i)=>({id:i+1,name:a.name,icon:a.icon,days:a.days,paused:false,created:dayKey,time:a.time,reminder:false,skips:[]}));state.records={};save()}document.getElementById('setupOverlay').hidden=true;document.getElementById('welcome').hidden=true;document.body.classList.remove('welcome-open');try{localStorage.setItem('evola_welcome_seen_v1','yes');localStorage.setItem('evola_setup_done_v1','yes')}catch{}page='Home';activityScreen='list';render();window.scrollTo(0,0)}
function closeWelcome(){finishOnboard()}
function renderSetup(){const el=document.getElementById('setupContent');if(setupStage==='choose'){el.innerHTML=`<h1>Choose your activities</h1><p>Start with a few suggestions. Add your own or skip for now.</p><div class="preset-grid">${activityPresets.map(a=>`<button class="preset ${selectedPresets.has(a.id)?'on':''}" data-preset="${a.id}"><span class="symbol">${a.icon}<span class="tick">${selectedPresets.has(a.id)?'✓':''}</span></span><span class="preset-name">${a.name}</span></button>`).join('')}</div><label class="small"><b>Add your own activity</b></label><div class="setup-custom"><input class="field" id="customActivity" maxlength="60" placeholder="e.g. Learn a new skill"><button class="btn" data-setup="add-custom">+</button></div>${customPresets.map((a,i)=>`<div class="setup-chosen">${esc(a.name)} <button data-remove-custom="${i}" aria-label="Remove">×</button></div>`).join('')}<div class="setup-actions"><button class="btn" data-setup="finish-direct">Start Evola (${selectedPresets.size+customPresets.length}) →</button><button class="ghost" data-setup="skip">Skip for now</button></div>`}}
document.getElementById('welcomeContinue').addEventListener('click',()=>onboardIndex<2?setOnboard(onboardIndex+1):finishOnboard());document.getElementById('onboardSkip').addEventListener('click',finishOnboard);
// Sliding pages are controlled by full-screen swipes and Continue.
// The entire welcome page accepts horizontal swipes, while vertical scrolling and buttons stay native.
const welcomeSurface=document.getElementById('welcome');
let welcomeGesture=null;
welcomeSurface.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||e.target.closest('button,input,a,select,textarea')){welcomeGesture=null;return}
  welcomeGesture={x:e.touches[0].clientX,y:e.touches[0].clientY};
},{passive:true});
welcomeSurface.addEventListener('touchend',e=>{
  if(!welcomeGesture||e.changedTouches.length!==1)return;
  const dx=e.changedTouches[0].clientX-welcomeGesture.x;
  const dy=e.changedTouches[0].clientY-welcomeGesture.y;
  welcomeGesture=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.25){
    setOnboard(onboardIndex+(dx<0?1:-1));
    // Prevent a completed swipe from also activating a side icon.
    suppressCoverClickUntil=Date.now()+400;
  }
},{passive:true});
welcomeSurface.addEventListener('touchcancel',()=>{welcomeGesture=null},{passive:true});
let suppressCoverClickUntil=0;
welcomeSurface.addEventListener('click',e=>{
  if(e.target.closest('.slide-viewport')&&Date.now()<suppressCoverClickUntil){e.stopImmediatePropagation();e.preventDefault()}
},true);
document.getElementById('setupOverlay').addEventListener('click',e=>{const b=e.target.closest('[data-preset],[data-remove-custom],[data-setup]');if(!b)return;if(b.dataset.preset){selectedPresets.has(b.dataset.preset)?selectedPresets.delete(b.dataset.preset):selectedPresets.add(b.dataset.preset);renderSetup();return}if(b.dataset.removeCustom!==undefined){customPresets.splice(Number(b.dataset.removeCustom),1);renderSetup();return}const action=b.dataset.setup;if(action==='add-custom'){const inp=document.getElementById('customActivity');const name=inp.value.trim();if(name)customPresets.push({name,icon:suggestedActivityIcon(name),time:'07:00'});renderSetup()}if(action==='skip')finishSetup(true);if(action==='back'){setupStage='choose';renderSetup()}if(action==='to-schedule'){setupDraft=[...activityPresets.filter(a=>selectedPresets.has(a.id)),...customPresets].map(a=>({...a,days:[1,1,1,1,1,1,1]}));if(!setupDraft.length)return;setupStage='schedule';renderSetup()}if(action==='finish-direct'){setupDraft=[...activityPresets.filter(a=>selectedPresets.has(a.id)),...customPresets].map(a=>({...a,days:[1,1,1,1,1,1,1]}));if(!setupDraft.length)return;finishSetup()}if(action==='finish')finishSetup()});
document.getElementById('setupOverlay').addEventListener('change',e=>{const t=e.target;if(t.dataset.setupTime!==undefined)setupDraft[Number(t.dataset.setupTime)].time=t.value;if(t.dataset.setupDays!==undefined)setupDraft[Number(t.dataset.setupDays)].days=t.value==='weekdays'?[1,1,1,1,1,0,0]:t.value==='weekends'?[0,0,0,0,0,1,1]:[1,1,1,1,1,1,1]});
document.getElementById('topSettings').addEventListener('click',()=>{page='Settings';render();window.scrollTo(0,0)});render();try{if(localStorage.getItem('evola_welcome_seen_v1')!=='yes')showWelcome();else if(localStorage.getItem('evola_setup_done_v1')!=='yes')showSetup()}catch{showWelcome()}

async function restoreBackup(file) {
  if (!file) return;
  const message = document.getElementById("backup-message");
  try {
    const backup = await readBackup(file);
    document.getElementById("backup-file").value = "";
    if (!window.confirm("Replace this browser’s activities and history with the backup?")) return;
    localStorage.setItem("evola_v1", JSON.stringify(backup));
    state = backup;
    statsByDay.clear();
    render();
    document.getElementById("backup-message").textContent = "Backup restored.";
  } catch (error) {
    message.textContent = error.message;
  }
}

document.addEventListener("keydown", event => {
  if (!event.target.closest(".drag-handle") || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
  const row = event.target.closest("[data-sort-id]");
  const rows = [...row.parentElement.querySelectorAll("[data-sort-id]")];
  const target = rows[rows.indexOf(row) + (event.key === "ArrowUp" ? -1 : 1)];
  event.preventDefault();
  if (!target) return;
  const id = Number(row.dataset.sortId);
  moveActivity(id, Number(target.dataset.sortId));
  document.querySelector(`[data-sort-id="${id}"] .drag-handle`)?.focus();
  document.getElementById("app-status").textContent = "Activity moved.";
});
