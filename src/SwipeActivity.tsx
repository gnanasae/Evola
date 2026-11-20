import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { Habit } from './domain';
import { LONG_PRESS_MS, ROW_ACTION_WIDTH, RowGesture } from './row-gestures';
import { Icon } from './ui';

export function SwipeActivity({habit,complete,open,onOpen,onToggle,onEdit,onDelete}:{habit:Habit;complete:boolean;open:boolean;onOpen:(value:boolean)=>void;onToggle:()=>void;onEdit:()=>void;onDelete:()=>void}){
  const root=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null),edit=useRef<HTMLButtonElement>(null),gesture=useRef(new RowGesture()),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),pointer=useRef<number|null>(null),blocked=useRef(0),keyboard=useRef(false);
  const stopTimer=()=>{clearTimeout(timer.current);timer.current=undefined;};
  const reveal=(pixels:number)=>root.current?.style.setProperty('--row-reveal',pixels+'px');
  const cancel=()=>{stopTimer();gesture.current.cancel();pointer.current=null;root.current?.classList.remove('is-swiping');reveal(open?ROW_ACTION_WIDTH:0);};
  useEffect(()=>{if(open&&keyboard.current){edit.current?.focus({preventScroll:true});keyboard.current=false;}},[open]);
  useEffect(()=>{const hide=()=>{if(document.hidden)cancel();};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',hide);return()=>{stopTimer();window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',hide);};},[open]);
  const actionsId='activity-actions-'+habit.id;
  return <div ref={root} className={`activity home-activity swipe-activity ${complete?'done':''} ${open?'actions-open':''}`} data-activity-id={habit.id} style={{'--row-reveal':(open?ROW_ACTION_WIDTH:0)+'px'} as CSSProperties}
    onPointerDown={e=>{if(e.isPrimary===false){cancel();return;}if(e.button!==0||(e.target as Element).closest('.activity-row-actions'))return;stopTimer();pointer.current=e.pointerId;gesture.current.begin(e.clientX,e.clientY,open);timer.current=setTimeout(()=>{if(gesture.current.longPress()){blocked.current=Date.now()+700;reveal(ROW_ACTION_WIDTH);onOpen(true);}},LONG_PRESS_MS);}}
    onPointerMove={e=>{if(pointer.current!==e.pointerId)return;const result=gesture.current.move(e.clientX,e.clientY);if(result.kind==='vertical'){stopTimer();pointer.current=null;reveal(open?ROW_ACTION_WIDTH:0);return;}if(result.kind!=='reveal')return;stopTimer();root.current?.classList.add('is-swiping');if(e.cancelable)e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch{/* Pointer-up/cancel still cleans up. */}reveal(result.reveal);}}
    onPointerUp={e=>{if(pointer.current!==e.pointerId)return;stopTimer();pointer.current=null;const result=gesture.current.finish(e.clientX,e.clientY);root.current?.classList.remove('is-swiping');if(result.handled){blocked.current=Date.now()+450;reveal(result.open?ROW_ACTION_WIDTH:0);onOpen(result.open);if(e.cancelable)e.preventDefault();}}}
    onPointerCancel={cancel}
    onContextMenu={e=>{e.preventDefault();stopTimer();blocked.current=Date.now()+450;reveal(ROW_ACTION_WIDTH);onOpen(true);}}
    onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='F10'&&e.shiftKey){e.preventDefault();keyboard.current=true;onOpen(true);if(open)edit.current?.focus();}if(e.key==='Escape'||e.key==='ArrowRight'){e.preventDefault();onOpen(false);reveal(0);main.current?.focus({preventScroll:true});}}}>
    <div className="activity-row-actions" id={actionsId} aria-hidden={!open} inert={!open}>
      <button ref={edit} type="button" disabled={!open} aria-label={'Edit '+habit.name} onClick={onEdit}><Icon name="pencil"/><span>Edit</span></button>
      <button type="button" disabled={!open} className="row-delete-action" aria-label={'Delete '+habit.name} onClick={onDelete}><Icon name="trash-2"/><span>Delete</span></button>
    </div>
    <div className="activity-row-front"><button ref={main} type="button" className={'home-checkin '+(complete?'is-complete':'')} aria-label={(complete?'Undo completion of ':'Complete ')+habit.name} aria-pressed={complete} aria-expanded={open} aria-controls={actionsId} aria-describedby="activity-action-help" aria-keyshortcuts="ArrowLeft Shift+F10" onClick={()=>{if(Date.now()<blocked.current)return;if(open){onOpen(false);reveal(0);return;}onToggle();}}><span className="activity-icon"><Icon name={habit.icon}/></span><span className="label">{habit.name}</span>{complete&&<span className="completed-undo" aria-hidden="true">Undo</span>}</button></div>
  </div>;
}

export function DeleteActivityDialog({habit,onCancel,onDelete}:{habit:Habit;onCancel:()=>void;onDelete:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
  useEffect(()=>{dialog.current?.showModal();cancel.current?.focus();},[]);
  return <dialog ref={dialog} className="activity-delete-dialog" aria-labelledby="delete-activity-title" aria-describedby="delete-activity-copy" onCancel={e=>{e.preventDefault();onCancel();}}><h2 id="delete-activity-title">Delete activity?</h2><p id="delete-activity-copy">Delete <strong>{habit.name}</strong> and its progress history?</p><div className="btnrow"><button ref={cancel} type="button" className="btn outline" onClick={onCancel}>Cancel</button><button type="button" className="btn destructive-action" onClick={onDelete}>Delete activity</button></div></dialog>;
}
