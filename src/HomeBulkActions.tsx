import {useLayoutEffect,useRef,useState} from 'react';
import {Icon} from './ui';
import {menuPosition} from './menu-position';

export function HomeBulkActions({completed,count,actionCount=count,selectCount=count,onAction,onAdd,onSelect,onDeleteAll}:{completed?:boolean;count:number;actionCount?:number;selectCount?:number;onAction:()=>void;onAdd?:()=>void;onSelect?:()=>void;onDeleteAll?:()=>void}){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null),outsideStart=useRef(false);
 const label=completed?'Completed actions':'Activity actions';
 const close=()=>{setOpen(false);trigger.current?.focus({preventScroll:true})};
 const run=(action:()=>void)=>{dialog.current?.close();setOpen(false);action();};
 useLayoutEffect(()=>{
  if(!open)return;
  const el=dialog.current,button=trigger.current;if(!el||!button)return;
  el.showModal();
  const position=()=>{const rect=button.getBoundingClientRect(),view=window.visualViewport,viewport={left:view?.offsetLeft??0,top:view?.offsetTop??0,width:view?.width??innerWidth,height:view?.height??innerHeight};const p=menuPosition(rect,{width:el.offsetWidth,height:el.offsetHeight},viewport);el.style.left=p.left+'px';el.style.top=p.top+'px';};
  position();el.focus({preventScroll:true});
  const scrolled=(event:Event)=>{if(event.target instanceof Node&&el.contains(event.target))return;position();};
  window.addEventListener('resize',position);window.addEventListener('scroll',scrolled,true);window.visualViewport?.addEventListener('resize',position);window.visualViewport?.addEventListener('scroll',position);
  return()=>{window.removeEventListener('resize',position);window.removeEventListener('scroll',scrolled,true);window.visualViewport?.removeEventListener('resize',position);window.visualViewport?.removeEventListener('scroll',position);if(el.open)el.close();};
 },[open]);
 return <><button ref={trigger} type="button" className="home-more-action" aria-label={label} aria-haspopup="dialog" aria-expanded={open} disabled={!count&&!onAdd} onClick={()=>setOpen(true)}><Icon name="ellipsis"/></button><dialog ref={dialog} tabIndex={-1} className="home-bulk-menu" aria-label={label} onCancel={e=>{e.preventDefault();close()}} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();outsideStart.current=e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();if(outsideStart.current&&e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();outsideStart.current=false;}} onKeyDown={e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const buttons=[...e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];if(!buttons.length)return;e.preventDefault();const index=buttons.indexOf(document.activeElement as HTMLButtonElement),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?(index+1)%buttons.length:(index<=0?buttons.length-1:index-1);buttons[next].focus();}}>{onAdd&&<button type="button" onClick={()=>run(onAdd)}><Icon name="plus"/><span>Add activity</span></button>}<button type="button" disabled={!actionCount} aria-label={(completed?'Undo all ':'Complete all ')+actionCount+(completed?' completed':'')+' activities for today'} onClick={()=>run(onAction)}>{completed?<Icon name="rotate-ccw"/>:<span className="bulk-check" aria-hidden="true">✓</span>}<span>{completed?'Undo all':'Complete all'}</span></button>{onSelect&&<button type="button" disabled={!selectCount} onClick={()=>run(onSelect)}><Icon name="check"/><span>Select activities</span></button>}{onDeleteAll&&<button type="button" disabled={!count} className="home-bulk-delete" onClick={()=>run(onDeleteAll)}><Icon name="trash-2"/><span>Delete all activities</span></button>}</dialog></>;
}
