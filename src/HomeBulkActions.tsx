import {useLayoutEffect,useRef,useState} from 'react';
import {Icon} from './ui';

export function HomeBulkActions({completed,count,onAction}:{completed?:boolean;count:number;onAction:()=>void}){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const label=completed?'Completed actions':'Activity actions';
 const close=()=>{setOpen(false);trigger.current?.focus({preventScroll:true})};
 useLayoutEffect(()=>{if(!open)return;const el=dialog.current,button=trigger.current;if(!el||!button)return;el.showModal();const rect=button.getBoundingClientRect(),width=el.offsetWidth,height=el.offsetHeight;el.style.left=Math.max(12,Math.min(rect.right-width,innerWidth-width-12))+'px';el.style.top=(rect.bottom+height+12<innerHeight?rect.bottom+4:Math.max(12,rect.top-height-4))+'px';const dismiss=()=>{setOpen(false);button.focus({preventScroll:true})};window.addEventListener('resize',dismiss);return()=>{window.removeEventListener('resize',dismiss);el.close()};},[open]);
 return <><button ref={trigger} type="button" className="home-more-action" aria-label={label} aria-haspopup="dialog" aria-expanded={open} disabled={!count} onClick={()=>setOpen(true)}><Icon name="ellipsis"/></button><dialog ref={dialog} className="home-bulk-menu" aria-label={label} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}><button type="button" aria-label={(completed?'Undo all ':'Complete all ')+count+(completed?' completed':'')+' activities for today'} onClick={()=>{dialog.current?.close();setOpen(false);onAction()}}>{completed?<Icon name="rotate-ccw"/>:<span className="bulk-check" aria-hidden="true">✓</span>}<span>{completed?'Undo all':'Complete all'}</span></button></dialog></>;
}
