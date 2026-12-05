import {useId,useLayoutEffect,useRef,useState} from 'react';
import {Icon} from './ui';
import {menuKeyIndex,menuPosition} from './menu-position';

export function HomeBulkActions({completed,count,actionCount=count,selectCount=count,onAction,onAdd,onSelect,onDeleteAll}:{completed?:boolean;count:number;actionCount?:number;selectCount?:number;onAction:()=>void;onAdd?:()=>void;onSelect?:(keyboard?:boolean)=>void;onDeleteAll?:()=>void}){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null),outsideStart=useRef(false),keyboardOpen=useRef(false),menuId=useId();
 const label=completed?'Completed actions':'Activity actions';
 const close=()=>{if(dialog.current?.open)dialog.current.close();setOpen(false);trigger.current?.focus({preventScroll:true});};
 const run=(action:()=>void)=>{dialog.current?.close();setOpen(false);action();};
 useLayoutEffect(()=>{
  if(!open)return;
  const el=dialog.current,button=trigger.current;if(!el||!button)return;
  el.showModal();
  const position=()=>{
   const rect=button.getBoundingClientRect(),view=window.visualViewport,viewport={left:view?.offsetLeft??0,top:view?.offsetTop??0,width:view?.width??innerWidth,height:view?.height??innerHeight};
   const width=Math.max(0,viewport.width-24),height=Math.max(0,viewport.height-24);
   el.style.maxWidth=width+'px';el.style.minWidth=Math.min(190,width)+'px';el.style.maxHeight=height+'px';
   const p=menuPosition(rect,{width:el.offsetWidth,height:el.offsetHeight},viewport);el.style.left=p.left+'px';el.style.top=p.top+'px';
  };
  position();
  if(keyboardOpen.current)(el.querySelector<HTMLButtonElement>('button:not(:disabled)')??el).focus({preventScroll:true});
  else el.focus({preventScroll:true});
  keyboardOpen.current=false;
  const scrolled=(event:Event)=>{if(event.target instanceof Node&&el.contains(event.target))return;position();};
  window.addEventListener('resize',position);window.addEventListener('scroll',scrolled,true);window.visualViewport?.addEventListener('resize',position);window.visualViewport?.addEventListener('scroll',position);
  return()=>{window.removeEventListener('resize',position);window.removeEventListener('scroll',scrolled,true);window.visualViewport?.removeEventListener('resize',position);window.visualViewport?.removeEventListener('scroll',position);if(el.open)el.close();};
 },[open]);
 useLayoutEffect(()=>{if(open&&!count&&!onAdd){if(dialog.current?.open)dialog.current.close();setOpen(false);trigger.current?.closest('.home-tabs-header')?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.focus({preventScroll:true});}},[open,count,onAdd]);
 const actionLabel=(completed?'Undo all ':'Complete all ')+actionCount+(completed?' completed':'')+(actionCount===1?' activity':' activities')+' for today';
 return <><button ref={trigger} type="button" className="home-more-action" aria-label={label} aria-haspopup="dialog" aria-controls={menuId} aria-expanded={open} disabled={!count&&!onAdd} onClick={e=>{keyboardOpen.current=e.detail===0;setOpen(true);}}><Icon name="ellipsis"/></button>
 <dialog ref={dialog} id={menuId} tabIndex={-1} className="home-bulk-menu" aria-label={label} onCancel={e=>{e.preventDefault();close();}} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();outsideStart.current=e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);}} onPointerCancel={()=>{outsideStart.current=false;}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();if(outsideStart.current&&e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();outsideStart.current=false;}} onKeyDown={e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const buttons=[...e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];const next=menuKeyIndex(e.key,buttons.indexOf(document.activeElement as HTMLButtonElement),buttons.length);if(next!==null){e.preventDefault();buttons[next].focus();}}}>
 <div className="home-bulk-heading" aria-hidden="true"><span>{completed?'Completed':'Activities'}</span><span>{actionCount} {completed?'completed':'left'}</span></div>
 {onAdd&&<button type="button" onClick={()=>run(onAdd)}><Icon name="plus"/><span>Add activity</span></button>}
 <button type="button" disabled={!actionCount} aria-label={actionLabel} onClick={()=>run(onAction)}>{completed?<Icon name="rotate-ccw"/>:<Icon name="check-check"/>}<span>{completed?'Undo all':'Complete all'}</span><span className="home-bulk-count" aria-hidden="true">{actionCount}</span></button>
 {onSelect&&<button type="button" disabled={!selectCount} onClick={e=>run(()=>onSelect(e.detail===0))}><Icon name="list-checks"/><span>Select activities</span></button>}
 {onDeleteAll&&<button type="button" disabled={!count} className="home-bulk-delete" aria-label={'Delete all '+count+(count===1?' activity':' activities')} onClick={()=>run(onDeleteAll)}><Icon name="trash-2"/><span>Delete all activities</span><span className="home-bulk-count" aria-hidden="true">{count}</span></button>}
 </dialog></>;
}
