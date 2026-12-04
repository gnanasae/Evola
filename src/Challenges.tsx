import {useLeaveGuard} from './leave-guard';
import './challenge-form.css';
import {useEffect,useRef,useState} from 'react';
import {addDays,dateFrom,iso} from './domain';
import type {AppState,Challenge} from './domain';
import {useApp} from './store';
import {ConfirmDialog,FixedPageHeader,Icon} from './ui';

export function challengeProgress(challenge:Challenge,data:AppState,today:Date){
 const start=dateFrom(challenge.start),end=addDays(start,challenge.days-1);let done=0;
 for(let date=new Date(start);date<=end&&date<=today;date=addDays(date,1))if(challenge.checkins?.includes(iso(date))||(challenge.checkins===undefined&&challenge.habitId!==undefined&&data.records[iso(date)]?.[challenge.habitId]))done++;
 return {done,end,finished:iso(today)>iso(end),upcoming:iso(today)<challenge.start};
}
function ChallengeOptions({name,onDelete,onUndo}:{name:string;onDelete:()=>void;onUndo?:()=>void}){
 const ref=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const outside=(e:PointerEvent)=>{if(ref.current?.open&&e.target instanceof Node&&!ref.current.contains(e.target))ref.current.open=false;};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&ref.current?.open){ref.current.open=false;ref.current.querySelector('summary')?.focus();}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};},[]);
 return <details className="challenge-card-menu" ref={ref}><summary aria-label={`Options for ${name}`}><Icon name="ellipsis"/></summary><div className="challenge-card-menu-popover">{onUndo&&<button type="button" onClick={()=>{if(ref.current)ref.current.open=false;onUndo();}}>Undo today</button>}<button type="button" onClick={()=>{if(ref.current)ref.current.open=false;onDelete();}}>Delete challenge</button></div></details>;
}
export function Challenges({onExit,active=true}:{onExit:()=>void;active?:boolean}){
 const {data,update,today,dayKey,announce}=useApp();const [creating,setCreating]=useState(false),[name,setName]=useState(''),[start,setStart]=useState(dayKey),[days,setDays]=useState('7'),[goal,setGoal]=useState('5'),[error,setError]=useState('');
 const [hint,setHint]=useState(()=>{try{return localStorage.getItem('evola-challenge-hint-v1')!=='seen';}catch{return true;}});
 const [deleting,setDeleting]=useState<Challenge|null>(null),[discard,setDiscard]=useState(false),nameInput=useRef<HTMLInputElement>(null),initialStart=useRef(dayKey);
 const leaveGuard=useLeaveGuard(active&&creating&&!!(name.trim()||start!==initialStart.current||days!=='7'||goal!=='5'));
 const requestDiscard=()=>{if(name.trim()||start!==initialStart.current||days!=='7'||goal!=='5')setDiscard(true);else{setCreating(false);setError('');}};
 useEffect(()=>{const open=()=>{if(creating)return;setName('');setStart(dayKey);initialStart.current=dayKey;setDays('7');setGoal('5');setError('');setCreating(true);};window.addEventListener('evola:new-challenge',open);return()=>window.removeEventListener('evola:new-challenge',open);},[dayKey,creating]);
 useEffect(()=>{if(creating)nameInput.current?.scrollIntoView({block:'nearest'});},[creating]);
 const challenges=[...(data.challenges??[])].reverse();
 const current=challenges.filter(c=>!challengeProgress(c,data,today).finished),past=challenges.filter(c=>challengeProgress(c,data,today).finished);
 const openForm=()=>{setName('');setStart(dayKey);initialStart.current=dayKey;setDays('7');setGoal('5');setError('');setCreating(true);};
 const save=()=>{if(!name.trim()||name.trim().length>80){setError('Enter a challenge name (up to 80 characters).');return;}if(!start||start<dayKey||!Number.isFinite(dateFrom(start).getTime())||iso(dateFrom(start))!==start){setError('Choose today or a future start date.');return;}if(!Number.isInteger(Number(days))||!days||Number(days)<1||Number(days)>365||!Number.isInteger(Number(goal))||!goal||Number(goal)<1||Number(goal)>Number(days)){setError('Choose a goal within the challenge duration.');return;}const item:Challenge={id:crypto.randomUUID(),name:name.trim(),checkins:[],start,days:Number(days),goal:Number(goal)};update(d=>({...d,challenges:[...(d.challenges??[]),item]}));setCreating(false);setError('');announce('Challenge created.');};
 const card=(c:Challenge)=>{
  const p=challengeProgress(c,data,today),remaining=Math.max(0,Math.round((Date.UTC(p.end.getFullYear(),p.end.getMonth(),p.end.getDate())-Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()))/86400000));
  const doneToday=!!c.checkins?.includes(dayKey),startDate=dateFrom(c.start),lastDay=iso(p.end),windowEnd=dayKey<c.start?iso(addDays(startDate,Math.min(6,c.days-1))):dayKey>lastDay?lastDay:dayKey;
  const windowStart=Math.max(0,Math.round((Date.UTC(dateFrom(windowEnd).getFullYear(),dateFrom(windowEnd).getMonth(),dateFrom(windowEnd).getDate())-Date.UTC(startDate.getFullYear(),startDate.getMonth(),startDate.getDate()))/86400000)-6);
  const bars=Array.from({length:Math.min(7,c.days-windowStart)},(_,i)=>{const date=iso(addDays(startDate,windowStart+i)),state=c.checkins?.includes(date)?'done':date<dayKey?'missed':date===dayKey?'today':'upcoming';return {date,state};});
  const toggle=()=>{update(d=>({...d,challenges:(d.challenges??[]).map(item=>item.id===c.id?{...item,checkins:doneToday?(item.checkins??[]).filter(key=>key!==dayKey):[...new Set([...(item.checkins??[]),dayKey])]}:item)}));announce(doneToday?'Check-in undone.':'Challenge checked in.');};
  const canCheck=!p.finished&&!p.upcoming&&!doneToday;
  return <article className="challenge-card challenge-compact" key={c.id}>
   {canCheck&&<button type="button" className="challenge-card-action" onClick={toggle} aria-label={`Check in today for ${c.name??'challenge'}`}/>}
   <div className="challenge-compact-top"><h2 title={c.name}>{c.name??'Challenge'}</h2><span>{p.done} / {c.goal} days</span><ChallengeOptions name={c.name??'challenge'} onUndo={doneToday&&!p.finished?toggle:undefined} onDelete={()=>setDeleting(c)}/></div>
   <div className="challenge-compact-bottom"><div className="challenge-day-bars" role="img" aria-label={bars.map(b=>`${b.date}: ${b.state==='done'?'completed':b.state==='missed'?'missed':b.state==='today'?'today, not checked in':'upcoming'}`).join(', ')}>{bars.map(b=><span key={b.date} className={'challenge-day-bar '+b.state}>{b.state==='missed'?'×':''}</span>)}</div><span>{p.upcoming?'Upcoming':p.finished?(p.done>=c.goal?'Goal reached':'Finished'):`${doneToday?'✓ Today · ':''}${remaining===0?'Last day':remaining+'d left'}`}</span></div>
  </article>;
 };

 return <section className="challenge-mode"><FixedPageHeader active={active}>{creating?<header className="challenge-create-header"><button type="button" aria-label="Back to challenges" onClick={requestDiscard}><Icon name="chevron-left"/></button><h1>New challenge</h1><span/></header>:<header className="challenge-header"><Icon name="sparkles"/><div><h1>Challenge mode</h1><p>Your goals, one day at a time</p></div><button type="button" onClick={onExit}>Exit</button></header>}</FixedPageHeader>
 {!creating&&<div className="challenge-heading"><h2>Challenges</h2><button type="button" onClick={openForm}>＋ New</button></div>}
 {creating&&<form className="challenge-form challenge-create" onSubmit={e=>{e.preventDefault();save();}}><label htmlFor="challenge-name" className="challenge-create-label">Challenge</label><div className="challenge-create-name"><input id="challenge-name" ref={nameInput} enterKeyHint="done" onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.blur();}}} value={name} onChange={e=>setName(e.target.value)} maxLength={80} placeholder="What would you like to achieve?" required/></div><h2 className="challenge-create-label">Schedule</h2><div className="challenge-create-group"><label className="challenge-create-row"><span>Starts</span><span className="challenge-date-value"><span aria-hidden="true">{start?dateFrom(start).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Choose date'}</span><Icon name="chevron-right"/><input type="date" aria-label="Challenge start date" min={dayKey} value={start} onChange={e=>setStart(e.target.value)} required/></span></label><label className="challenge-create-row"><span>Duration</span><span className="challenge-number-value"><input aria-label="Duration in days" type="number" inputMode="numeric" min="1" max="365" value={days} onChange={e=>setDays(e.target.value)} required/><span>days</span><Icon name="chevron-right"/></span></label><label className="challenge-create-row"><span>Goal</span><span className="challenge-number-value"><input aria-label="Goal in days" type="number" inputMode="numeric" min="1" max={days||365} value={goal} onChange={e=>setGoal(e.target.value)} required/><span>days</span><Icon name="chevron-right"/></span></label></div><p className="challenge-form-hint">Check in once a day to reach your goal.</p>{error&&<p role="alert" className="challenge-create-error">{error}</p>}<button type="submit" className="challenge-create-submit">Create challenge</button><button type="button" className="challenge-create-cancel" onClick={requestDiscard}>Cancel</button></form>}
 {!challenges.length&&!creating&&<div className="challenge-empty"><Icon name="sparkles"/><h2>Start with one goal</h2><p>Set a challenge and check in each day to track your progress.</p><button type="button" onClick={openForm}>Create challenge</button></div>}
 {!creating&&!!current.length&&hint&&<div className="challenge-once-hint">Tap a challenge to check in <button type="button" onClick={()=>{setHint(false);try{localStorage.setItem('evola-challenge-hint-v1','seen');}catch{/* Hidden for this session. */}}}>Got it</button></div>}
 {!creating&&!!current.length&&<div className="challenge-list">{current.map(card)}</div>}
 {!creating&&!!past.length&&<details className="challenge-past"><summary>Past challenges <span>{past.length}</span></summary><div className="challenge-list">{past.map(card)}</div></details>}
 {leaveGuard.confirming&&<ConfirmDialog title="Discard challenge?" confirmLabel="Discard" onCancel={leaveGuard.cancel} onConfirm={()=>{setCreating(false);setError('');leaveGuard.discard();}}><p>Your unfinished challenge will be discarded.</p></ConfirmDialog>}
 {discard&&<ConfirmDialog title="Discard challenge?" confirmLabel="Discard" onCancel={()=>setDiscard(false)} onConfirm={()=>{setDiscard(false);setCreating(false);setError('');}}><p>Your unfinished challenge will be discarded.</p></ConfirmDialog>}
 {deleting&&<ConfirmDialog title="Delete challenge?" confirmLabel="Delete challenge" onCancel={()=>setDeleting(null)} onConfirm={()=>{update(d=>({...d,challenges:(d.challenges??[]).filter(c=>c.id!==deleting.id)}));setDeleting(null);announce("Challenge deleted.");}}><p>This removes the challenge and its check-ins from this device.</p></ConfirmDialog>}
 </section>;
}
