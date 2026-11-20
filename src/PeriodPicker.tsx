import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Period } from './domain';
import { Icon } from './ui';

export function PeriodPicker({value,onChange}:{value:Period;onChange:(period:Period)=>void}){
  const [open,setOpen]=useState(false),[above,setAbove]=useState(false),root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),options=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{if(open&&root.current&&options.current){const rect=root.current.getBoundingClientRect();setAbove(rect.bottom+options.current.offsetHeight>window.innerHeight-8&&rect.top>options.current.offsetHeight+8);}},[open]);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};
    const close=()=>setOpen(false);
    document.addEventListener('pointerdown',outside);window.addEventListener('resize',close);
    return()=>{document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',close);};
  },[open]);
  const focusOption=()=>requestAnimationFrame(()=>options.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll:true}));
  return <div className="rhythm-period-picker" ref={root} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false);}} onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();setOpen(false);trigger.current?.focus({preventScroll:true});}
    if(open&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      e.preventDefault();const buttons=[...options.current?.querySelectorAll<HTMLButtonElement>('button')??[]],index=buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[next]?.focus({preventScroll:true});
    }
  }}>
    <button ref={trigger} className="rhythm-period-trigger" type="button" aria-label="Progress period" aria-expanded={open} aria-controls="rhythm-period-options" onClick={()=>setOpen(v=>!v)} onKeyDown={e=>{if(!open&&e.key==='ArrowDown'){e.preventDefault();setOpen(true);focusOption();}}}><span>{value[0].toUpperCase()+value.slice(1)}</span><Icon name="chevron-down"/></button>
    <div ref={options} id="rhythm-period-options" role="group" aria-label="Progress period options" className={'rhythm-period-options '+(above?'opens-above':'')} hidden={!open}>{(['week','month','year'] as const).map(period=><button key={period} type="button" aria-pressed={value===period} onClick={()=>{onChange(period);setOpen(false);trigger.current?.focus({preventScroll:true});}}>{period[0].toUpperCase()+period.slice(1)}</button>)}</div>
  </div>;
}
