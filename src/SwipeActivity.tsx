import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import type { CSSProperties } from 'react';
import type { Habit } from './domain';
import { ConfirmDialog, Icon } from './ui';
import {addDays,dateFrom,iso} from './domain';
import { useHomeActivityGesture } from './useHomeActivityGesture';
import { useApp } from './store';
import { BotanicalStrike } from './BotanicalStrike';
import {activityCategory} from './activity-appearance';
import {flowerForActivity} from './botanical-models';
import {activityMenuPosition,menuKeyIndex} from './menu-position';

// Keep the rapid-tap guard when Undo moves a row to the other list.
const recentActivityTaps=new Map<number,number>();

export function SwipeActivity({habit,complete,open,onOpen,onToggle,onEdit,onDelete,onMove,onChallenge,onPause,onSkip,selecting=false,selected=false}:{onSkip?:(habit:Habit)=>void;onPause?:(habit:Habit,keyboard?:boolean)=>void;onChallenge?:(habit:Habit)=>void;habit:Habit;complete:boolean;open:boolean;selecting?:boolean;selected?:boolean;onOpen:(value:boolean)=>void;onToggle:()=>void;onEdit:()=>void;onDelete:()=>void;onMove:(target:number)=>void}){
  const {data,dayKey}=useApp();
  const hasChallenge=data.challenges?.some(c=>c.linked&&c.habitId===habit.id&&c.start<=dayKey&&iso(addDays(dateFrom(c.start),c.days-1))>=dayKey)??false;
  const completionTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const root=useRef<HTMLDivElement>(null),menu=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null),edit=useRef<HTMLButtonElement>(null),keyboard=useRef(false),[finishing,setFinishing]=useState(false),[menuLayout,setMenuLayout]=useState<{top:number;maxHeight:number}|null>(null);
  const {dragging,suppress}=useHomeActivityGesture(root,{enabled:!finishing&&!selecting,onMenu:onOpen,onMove});
  useEffect(()=>{setFinishing(false);},[complete]);
  useEffect(()=>()=>{clearTimeout(completionTimer.current);},[]);
  useEffect(()=>{const cancel=()=>{clearTimeout(completionTimer.current);suppress.current=true;setFinishing(false);};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);return()=>{window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};},[]);
  useLayoutEffect(()=>{if(!open)return;const element=root.current,popup=menu.current;if(element&&popup){const rect=element.getBoundingClientRect(),list=element.closest('.home-list-viewport')?.getBoundingClientRect(),view=window.visualViewport,viewport={top:view?.offsetTop??0,bottom:(view?.offsetTop??0)+(view?.height??window.innerHeight)};setMenuLayout(activityMenuPosition(rect,list??viewport,viewport,popup.scrollHeight+2));}if(keyboard.current){edit.current?.focus({preventScroll:true});keyboard.current=false;}},[open]);
  useEffect(()=>{if(!open)return;const scroll=(event:Event)=>{if(event.target instanceof Node&&menu.current?.contains(event.target))return;onOpen(false);};const close=()=>onOpen(false);window.addEventListener('scroll',scroll,true);window.addEventListener('resize',close);return()=>{window.removeEventListener('scroll',scroll,true);window.removeEventListener('resize',close);};},[open,onOpen]);
  const actionsId='activity-actions-'+habit.id;
  const runAction=(action:()=>void)=>{onOpen(false);action();};
  return <div ref={root} className={`activity home-activity swipe-activity ${complete?'done':''} ${open?'actions-open':''} ${finishing?'completion-transition':''} ${dragging?'home-dragging':''}`} data-activity-id={habit.id} data-activity-category={activityCategory(habit.name)} style={{'--row-reveal':'0px'} as CSSProperties}
    onKeyDown={e=>{if(selecting)return;if(open&&menu.current?.contains(e.target as Node)&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){const buttons=[...menu.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];if(buttons.length){e.preventDefault();const next=menuKeyIndex(e.key,buttons.indexOf(document.activeElement as HTMLButtonElement),buttons.length);if(next!==null)buttons[next].focus();}return;}if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();suppress.current=true;const peers=[...root.current?.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > .home-selectable-row > [data-activity-id]')??[]],index=peers.indexOf(root.current!);const target=peers[index+(e.key==='ArrowUp'?-1:1)];if(target)onMove(Number(target.dataset.activityId));return;}if(e.key==='Enter'||e.key===' ')suppress.current=false;if(e.key==='F10'&&e.shiftKey){e.preventDefault();keyboard.current=true;onOpen(true);if(open)edit.current?.focus();}if(e.key==='Escape'){e.preventDefault();onOpen(false);main.current?.focus({preventScroll:true});}}}>
    <div ref={menu} className="activity-row-actions floating-actions" style={menuLayout?{top:menuLayout.top,maxHeight:menuLayout.maxHeight,overflowY:'auto',overscrollBehavior:'contain'}:undefined} id={actionsId} role="group" aria-label={'Actions for '+habit.name} aria-hidden={!open} inert={!open}>
      <button ref={edit} type="button" disabled={!open} aria-label={'Edit '+habit.name} onClick={()=>runAction(onEdit)}><Icon name="pencil"/><span>Edit</span></button>
      {onChallenge&&<button type="button" disabled={!open} aria-label={'Challenge '+habit.name} onClick={()=>runAction(()=>onChallenge(habit))}><Icon name="sparkles"/><span>Challenge</span></button>}
      {onSkip&&<button type="button" disabled={!open} aria-label={'Skip '+habit.name+' today'} onClick={()=>runAction(()=>onSkip(habit))}><Icon name="calendar-x"/><span>Skip today</span></button>}
      {onPause&&<button type="button" disabled={!open} aria-label={'Pause '+habit.name} onClick={e=>runAction(()=>onPause(habit,e.detail===0))}><Icon name="pause"/><span>Pause</span></button>}
      <button type="button" disabled={!open} className="row-delete-action" aria-label={'Delete '+habit.name} onClick={()=>runAction(onDelete)}><Icon name="trash-2"/><span>Delete</span></button>
    </div>
    <div className="activity-row-front"><button ref={main} type="button" className={'home-checkin '+(complete?'is-complete':'')} aria-label={selecting?(selected?'Deselect ':'Select ')+habit.name:(complete?'Undo completion of ':'Complete ')+habit.name+(hasChallenge?', linked to a challenge':'')} aria-pressed={selecting?selected:complete} aria-expanded={selecting?undefined:open} aria-controls={selecting?undefined:actionsId} aria-describedby={selecting?undefined:"activity-action-help"} aria-keyshortcuts={selecting?undefined:"Shift+F10 Alt+ArrowUp Alt+ArrowDown"} onClick={()=>{if(finishing)return;if(selecting){onToggle();return;}if(suppress.current)return;const now=Date.now();if(now-(recentActivityTaps.get(habit.id)??0)<450)return;for(const [id,time] of recentActivityTaps)if(now-time>1000)recentActivityTaps.delete(id);recentActivityTaps.set(habit.id,now);if(open){onOpen(false);return;}if(complete||matchMedia('(prefers-reduced-motion: reduce)').matches){onToggle();return;}setFinishing(true);const fire=data.settings.completionStyle==='strike'&&data.settings.strikeStyle!=='simple';completionTimer.current=setTimeout(onToggle,data.settings.completionStyle==='fill'?780:fire?950:260);}}><span className="activity-icon"><Icon name={habit.icon}/></span><span className="label">{habit.name}{hasChallenge&&<span className="activity-challenge-marker" aria-hidden="true"><Icon name="sparkles"/></span>}{data.settings.completionStyle==='strike'&&data.settings.strikeStyle==='botanical'&&<BotanicalStrike model={flowerForActivity(habit.id)} size={data.settings.flowerSize} botanicalStyle={data.settings.botanicalStyle}/>}</span><span className="completion-tick" aria-hidden="true"><Icon name="check"/></span></button></div>
  </div>;
}

export function DeleteActivityDialog({habit,onCancel,onDelete}:{habit:Habit;onCancel:()=>void;onDelete:()=>void}){
  const {data}=useApp(),linked=data.challenges?.some(c=>c.linked&&c.habitId===habit.id);
  return <ConfirmDialog title="Delete activity?" confirmLabel="Delete activity" onCancel={onCancel} onConfirm={onDelete}><p>Delete <strong>{habit.name}</strong> and its progress history?{linked?' Linked challenges and their check-ins will be kept separately.':''}</p></ConfirmDialog>;
}
