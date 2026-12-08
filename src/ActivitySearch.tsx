import {useEffect, useRef} from 'react';
import type {Habit} from './domain';
import {completed,scheduled} from './domain';
import {activityNameKey} from './activity-names';
import {activityCategory} from './activity-appearance';
import {useApp} from './store';
import {Icon,PageHeader} from './ui';
import {BotanicalStrike} from './BotanicalStrike';
import {flowerForActivity} from './botanical-models';
import './activity-search.css';

export function ActivitySearch({query,onQuery,onBack,onEdit,onAdd,autoFocus=true}:{autoFocus?:boolean;query:string;onQuery:(query:string)=>void;onBack:()=>void;onEdit:(habit:Habit)=>void;onAdd:()=>void}){
  const {data,today,dayKey}=useApp();
  const search=useRef<HTMLInputElement>(null);
  useEffect(()=>{if(autoFocus)search.current?.focus({preventScroll:true});},[autoFocus]);
  const key=activityNameKey(query);
  const matches=data.habits.filter(h=>!key||activityNameKey(h.name).includes(key));
  const status=(habit:Habit)=>habit.paused?(completed(data,habit,dayKey)?'Paused · completed today':'Paused'):completed(data,habit,dayKey)?'Completed today':scheduled(habit,today)?'Scheduled today':'Not scheduled today';
  const clear=()=>{onQuery('');search.current?.focus({preventScroll:true});};
  return <section className="card activity-editor activity-search-page">
    <PageHeader title="Search activities" onBack={onBack} backLabel="Back to Home"/>
    <div className="activity-search-field"><label className="sr-only" htmlFor="activity-search">Search your activities</label><input ref={search} id="activity-search" type="search" value={query} placeholder="Search your activities" onChange={e=>onQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'&&query){e.preventDefault();e.stopPropagation();clear();}}}/>{query&&<button type="button" aria-label="Clear search" onClick={clear}><Icon name="x"/></button>}</div>
    <p className="sr-only" role="status">{matches.length?`${matches.length} ${matches.length===1?'activity':'activities'} found.`:'No activities found.'}</p>
    {matches.length?<ul className="activity-search-results">{matches.map(h=><li key={h.id} data-activity-category={activityCategory(h.name)}><button type="button" className={completed(data,h,dayKey)?"is-completed":undefined} onClick={()=>onEdit(h)} aria-label={`${h.name}, ${status(h)}. Edit activity`}><span className="activity-icon"><Icon name={h.icon}/></span><span className="activity-search-copy"><span className={'activity-search-name'+(completed(data,h,dayKey)?' is-completed':'')}>{h.name}{completed(data,h,dayKey)&&data.settings.completionStyle==='strike'&&data.settings.strikeStyle==='botanical'&&<BotanicalStrike model={flowerForActivity(h.id)} size={data.settings.flowerSize} botanicalStyle={data.settings.botanicalStyle}/>}</span><small>{status(h)}</small></span>{completed(data,h,dayKey)&&data.settings.completionStyle==='fill'&&<span className="activity-search-check" aria-hidden="true"><Icon name="check"/></span>}<Icon name="chevron-right"/></button></li>)}</ul>:<div className="activity-search-empty"><p>{key?'No matching activities.':'No activities yet.'}</p><button type="button" onClick={onAdd}><Icon name="plus"/> Add activity</button></div>}
  </section>;
}
