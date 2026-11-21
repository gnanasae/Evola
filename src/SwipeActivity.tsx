import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import type { CSSProperties } from 'react';
import type { Habit } from './domain';
import { Icon } from './ui';
import { useApp } from './store';

export function SwipeActivity({habit,complete,open,onOpen,onToggle,onEdit,onDelete}:{habit:Habit;complete:boolean;open:boolean;onOpen:(value:boolean)=>void;onToggle:()=>void;onEdit:()=>void;onDelete:()=>void}){
  const {data}=useApp();
  const completionTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const root=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null),edit=useRef<HTMLButtonElement>(null),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),start=useRef<{id:number;x:number;y:number}|null>(null),suppress=useRef(false),keyboard=useRef(false),[finishing,setFinishing]=useState(false),[above,setAbove]=useState(false);
  const stop=()=>{clearTimeout(timer.current);timer.current=undefined;};
  useEffect(()=>{setFinishing(false);},[complete]);
  useEffect(()=>()=>{stop();clearTimeout(completionTimer.current);},[]);
  useEffect(()=>{const cancel=()=>{stop();clearTimeout(completionTimer.current);start.current=null;suppress.current=true;setFinishing(false);};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);return()=>{window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};},[]);
  useLayoutEffect(()=>{if(open){const rect=root.current?.getBoundingClientRect();setAbove(!!rect&&rect.top+102>window.innerHeight-12);if(keyboard.current){edit.current?.focus({preventScroll:true});keyboard.current=false;}}},[open]);
  useEffect(()=>{if(!open)return;const close=()=>onOpen(false);window.addEventListener('scroll',close,true);window.addEventListener('resize',close);return()=>{window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close);};},[open,onOpen]);
  const actionsId='activity-actions-'+habit.id;
  return <div ref={root} className={`activity home-activity swipe-activity ${complete?'done':''} ${open?'actions-open':''} ${finishing?'completion-transition':''}`} data-activity-id={habit.id} style={{'--row-reveal':'0px'} as CSSProperties}
    onPointerDown={e=>{if(finishing||e.button!==0||!e.isPrimary||(e.target as Element).closest('.activity-row-actions,.completion-undo'))return;stop();suppress.current=false;start.current={id:e.pointerId,x:e.clientX,y:e.clientY};timer.current=setTimeout(()=>{suppress.current=true;start.current=null;onOpen(true);},550);}}
    onPointerMove={e=>{const s=start.current;if(!s||s.id!==e.pointerId)return;if(Math.hypot(e.clientX-s.x,e.clientY-s.y)>10){stop();start.current=null;suppress.current=true;}}}
    onPointerUp={()=>{stop();start.current=null;}}
    onPointerCancel={()=>{stop();start.current=null;suppress.current=true;}}
    onContextMenu={e=>{if((e.target as Element).closest('.activity-row-actions,.completion-undo'))return;e.preventDefault();stop();suppress.current=true;onOpen(true);}}
    onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')suppress.current=false;if(e.key==='F10'&&e.shiftKey){e.preventDefault();keyboard.current=true;onOpen(true);if(open)edit.current?.focus();}if(e.key==='Escape'){e.preventDefault();onOpen(false);main.current?.focus({preventScroll:true});}}}>
    <div className={'activity-row-actions floating-actions '+(above?'float-above':'')} id={actionsId} role="group" aria-label={'Actions for '+habit.name} aria-hidden={!open} inert={!open}>
      <button ref={edit} type="button" disabled={!open} aria-label={'Edit '+habit.name} onClick={onEdit}><Icon name="pencil"/><span>Edit</span></button>
      <button type="button" disabled={!open} className="row-delete-action" aria-label={'Delete '+habit.name} onClick={onDelete}><Icon name="trash-2"/><span>Delete</span></button>
    </div>
    <div className="activity-row-front"><button ref={main} type="button" className={'home-checkin '+(complete?'is-complete':'')} aria-label={(complete?'Undo completion of ':'Complete ')+habit.name} aria-pressed={complete} aria-expanded={open} aria-controls={actionsId} aria-describedby="activity-action-help" aria-keyshortcuts="Shift+F10" onClick={()=>{if(suppress.current||finishing)return;if(open){onOpen(false);return;}if(complete||matchMedia('(prefers-reduced-motion: reduce)').matches){onToggle();return;}setFinishing(true);const fire=data.settings.completionStyle==='strike'&&data.settings.strikeStyle==='adaptive';completionTimer.current=setTimeout(onToggle,fire?950:260);}}><span className="activity-icon"><Icon name={habit.icon}/></span><span className="label">{habit.name}</span><span className="completion-tick" aria-hidden="true"><Icon name="check"/></span></button>{complete&&<button type="button" className="completion-undo" aria-label={"Undo "+habit.name} onClick={e=>{e.stopPropagation();onToggle();}}>Undo</button>}</div>
  </div>;
}

export function DeleteActivityDialog({habit,onCancel,onDelete}:{habit:Habit;onCancel:()=>void;onDelete:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
  useEffect(()=>{dialog.current?.showModal();cancel.current?.focus();},[]);
  return <dialog ref={dialog} className="activity-delete-dialog" aria-labelledby="delete-activity-title" aria-describedby="delete-activity-copy" onCancel={e=>{e.preventDefault();onCancel();}}><h2 id="delete-activity-title">Delete activity?</h2><p id="delete-activity-copy">Delete <strong>{habit.name}</strong> and its progress history?</p><div className="btnrow"><button ref={cancel} type="button" className="btn outline" onClick={onCancel}>Cancel</button><button type="button" className="btn destructive-action" onClick={onDelete}>Delete activity</button></div></dialog>;
}
