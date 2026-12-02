import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import type { CSSProperties } from 'react';
import type { Habit } from './domain';
import { Icon } from './ui';
import { useHomeActivityGesture } from './useHomeActivityGesture';
import { useApp } from './store';
import { BotanicalStrike } from './BotanicalStrike';
import {activityCategory} from './activity-appearance';
import {flowerForActivity} from './botanical-models';

// Keep the rapid-tap guard when Undo moves a row to the other list.
const recentActivityTaps=new Map<number,number>();

export function SwipeActivity({habit,complete,open,onOpen,onToggle,onEdit,onDelete,onMove}:{habit:Habit;complete:boolean;open:boolean;onOpen:(value:boolean)=>void;onToggle:()=>void;onEdit:()=>void;onDelete:()=>void;onMove:(target:number)=>void}){
  const {data}=useApp();
  const completionTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const root=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null),edit=useRef<HTMLButtonElement>(null),keyboard=useRef(false),[finishing,setFinishing]=useState(false),[above,setAbove]=useState(false);
  const {dragging,suppress}=useHomeActivityGesture(root,{enabled:!finishing,onMenu:onOpen,onMove});
  useEffect(()=>{setFinishing(false);},[complete]);
  useEffect(()=>()=>{clearTimeout(completionTimer.current);},[]);
  useEffect(()=>{const cancel=()=>{clearTimeout(completionTimer.current);suppress.current=true;setFinishing(false);};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);return()=>{window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};},[]);
  useLayoutEffect(()=>{if(open){const rect=root.current?.getBoundingClientRect();setAbove(!!rect&&rect.top+102>window.innerHeight-12);if(keyboard.current){edit.current?.focus({preventScroll:true});keyboard.current=false;}}},[open]);
  useEffect(()=>{if(!open)return;const close=()=>onOpen(false);window.addEventListener('scroll',close,true);window.addEventListener('resize',close);return()=>{window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close);};},[open,onOpen]);
  const actionsId='activity-actions-'+habit.id;
  return <div ref={root} className={`activity home-activity swipe-activity ${complete?'done':''} ${open?'actions-open':''} ${finishing?'completion-transition':''} ${dragging?'home-dragging':''}`} data-activity-id={habit.id} data-activity-category={activityCategory(habit.name)} style={{'--row-reveal':'0px'} as CSSProperties}
    onKeyDown={e=>{if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();suppress.current=true;const peers=[...root.current?.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > .home-selectable-row > [data-activity-id]')??[]],index=peers.indexOf(root.current!);const target=peers[index+(e.key==='ArrowUp'?-1:1)];if(target)onMove(Number(target.dataset.activityId));return;}if(e.key==='Enter'||e.key===' ')suppress.current=false;if(e.key==='F10'&&e.shiftKey){e.preventDefault();keyboard.current=true;onOpen(true);if(open)edit.current?.focus();}if(e.key==='Escape'){e.preventDefault();onOpen(false);main.current?.focus({preventScroll:true});}}}>
    <div className={'activity-row-actions floating-actions '+(above?'float-above':'')} id={actionsId} role="group" aria-label={'Actions for '+habit.name} aria-hidden={!open} inert={!open}>
      <button ref={edit} type="button" disabled={!open} aria-label={'Edit '+habit.name} onClick={onEdit}><Icon name="pencil"/><span>Edit</span></button>
      <button type="button" disabled={!open} className="row-delete-action" aria-label={'Delete '+habit.name} onClick={onDelete}><Icon name="trash-2"/><span>Delete</span></button>
    </div>
    <div className="activity-row-front"><button ref={main} type="button" className={'home-checkin '+(complete?'is-complete':'')} aria-label={(complete?'Undo completion of ':'Complete ')+habit.name} aria-pressed={complete} aria-expanded={open} aria-controls={actionsId} aria-describedby="activity-action-help" aria-keyshortcuts="Shift+F10 Alt+ArrowUp Alt+ArrowDown" onClick={()=>{if(suppress.current||finishing)return;const now=Date.now();if(now-(recentActivityTaps.get(habit.id)??0)<450)return;for(const [id,time] of recentActivityTaps)if(now-time>1000)recentActivityTaps.delete(id);recentActivityTaps.set(habit.id,now);if(open){onOpen(false);return;}if(complete||matchMedia('(prefers-reduced-motion: reduce)').matches){onToggle();return;}setFinishing(true);const fire=data.settings.completionStyle==='strike'&&data.settings.strikeStyle!=='simple';completionTimer.current=setTimeout(onToggle,data.settings.completionStyle==='fill'?780:fire?950:260);}}><span className="activity-icon"><Icon name={habit.icon}/></span><span className="label">{habit.name}{data.settings.completionStyle==='strike'&&data.settings.strikeStyle==='botanical'&&<BotanicalStrike model={flowerForActivity(habit.id)} size={data.settings.flowerSize} botanicalStyle={data.settings.botanicalStyle}/>}</span><span className="completion-tick" aria-hidden="true"><Icon name="check"/></span></button></div>
  </div>;
}

export function DeleteActivityDialog({habit,onCancel,onDelete}:{habit:Habit;onCancel:()=>void;onDelete:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
  useEffect(()=>{dialog.current?.showModal();cancel.current?.focus();},[]);
  return <dialog ref={dialog} className="activity-delete-dialog" aria-labelledby="delete-activity-title" aria-describedby="delete-activity-copy" onCancel={e=>{e.preventDefault();onCancel();}}><h2 id="delete-activity-title">Delete activity?</h2><p id="delete-activity-copy">Delete <strong>{habit.name}</strong> and its progress history?</p><div className="btnrow"><button ref={cancel} type="button" className="btn outline" onClick={onCancel}>Cancel</button><button type="button" className="btn destructive-action" onClick={onDelete}>Delete activity</button></div></dialog>;
}
