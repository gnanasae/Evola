import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export const HOME_MENU_DELAY=550;
export const HOME_DRAG_DELAY=1150;
type Press={id:number;x:number;y:number;lastY:number;lastX:number;lastTime:number;velocity:number;scroll:number;phase:'press'|'menu'|'scroll'|'drag';target:number|null;capture:HTMLElement};
export function useHomeActivityGesture(root:RefObject<HTMLDivElement|null>,options:{enabled:boolean;onMenu:(open:boolean)=>void;onMove:(target:number)=>void}){
 const callbacks=useRef(options);callbacks.current=options;
 const suppress=useRef(false),press=useRef<Press|null>(null),[dragging,setDragging]=useState(false);
 useEffect(()=>{
  const row=root.current;if(!row)return;
  let menuTimer:ReturnType<typeof setTimeout>|undefined,dragTimer:ReturnType<typeof setTimeout>|undefined,frame=0;
  const scroller=()=>row.closest<HTMLElement>('.page-stage');
  const stopTimers=()=>{clearTimeout(menuTimer);clearTimeout(dragTimer);};
  const clearMarks=()=>{row.style.transform='';row.closest('.today-list')?.querySelectorAll('.home-drop-target').forEach(e=>e.classList.remove('home-drop-target'));};
  const clean=()=>{stopTimers();cancelAnimationFrame(frame);press.current=null;clearMarks();setDragging(false);};
  const paint=()=>{const d=press.current;if(!d||d.phase!=='drag')return;const area=scroller(),r=area?.getBoundingClientRect();if(area&&r){if(d.lastY<r.top+50)area.scrollTop-=7;else if(d.lastY>r.bottom-50)area.scrollTop+=7;}
   row.style.transform=`translateY(${d.lastY-d.y+(area?.scrollTop??0)-d.scroll}px)`;
   const peers=[...row.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > [data-activity-id]')??[]].filter(e=>e!==row);
   d.target=null;for(const peer of peers){const rect=peer.getBoundingClientRect(),hit=d.lastY>=rect.top&&d.lastY<rect.bottom&&d.lastX>=rect.left&&d.lastX<=rect.right;peer.classList.toggle('home-drop-target',hit);if(hit)d.target=Number(peer.dataset.activityId);}
   frame=requestAnimationFrame(paint);
  };
  const down=(e:PointerEvent)=>{if(e.isPrimary===false){suppress.current=true;clean();return;}if(e.button!==0||!callbacks.current.enabled||!(e.target instanceof Element)||e.target.closest('.activity-row-actions,.completion-undo'))return;
   clean();suppress.current=false;const capture=e.target.closest<HTMLElement>('.home-checkin');if(!capture)return;
   const d:Press={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,lastX:e.clientX,lastTime:Date.now(),velocity:0,scroll:scroller()?.scrollTop??0,phase:'press',target:null,capture};press.current=d;
   try{capture.setPointerCapture(e.pointerId);}catch{/* Native cancellation still cleans the row. */}
   menuTimer=setTimeout(()=>{if(press.current!==d)return;d.phase='menu';suppress.current=true;callbacks.current.onMenu(true);},HOME_MENU_DELAY);
   dragTimer=setTimeout(()=>{if(press.current!==d||d.phase!=='menu')return;d.phase='drag';suppress.current=true;callbacks.current.onMenu(false);setDragging(true);frame=requestAnimationFrame(paint);},HOME_DRAG_DELAY);
  };
  const move=(e:PointerEvent)=>{const d=press.current;if(!d||d.id!==e.pointerId)return;const now=Date.now(),dy=e.clientY-d.y,dx=e.clientX-d.x;d.velocity=(e.clientY-d.lastY)/Math.max(1,now-d.lastTime);d.lastY=e.clientY;d.lastX=e.clientX;d.lastTime=now;
   if(d.phase==='drag'){e.preventDefault();return;}
   if(d.phase==='scroll'){e.preventDefault();const area=scroller();if(area)area.scrollTop=d.scroll-dy;return;}
   if(Math.hypot(dx,dy)>10){stopTimers();suppress.current=true;if(Math.abs(dy)>Math.abs(dx)&&e.pointerType!=='mouse'){d.phase='scroll';callbacks.current.onMenu(false);const area=scroller();if(area)area.scrollTop=d.scroll-dy;e.preventDefault();}else clean();}
  };
  const up=(e:PointerEvent)=>{const d=press.current;if(!d||d.id!==e.pointerId)return;const {phase,velocity}=d;const peer=phase==='drag'?[...row.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > [data-activity-id]')??[]].find(p=>{const r=p.getBoundingClientRect();return p!==row&&e.clientY>=r.top&&e.clientY<r.bottom&&e.clientX>=r.left&&e.clientX<=r.right;}):undefined;const target=peer?Number(peer.dataset.activityId):null;if(phase!=='press')suppress.current=true;clean();if(phase==='drag'&&target!==null)callbacks.current.onMove(target);if(phase==='scroll'){const area=scroller();if(area&&!matchMedia('(prefers-reduced-motion: reduce)').matches)area.scrollBy({top:Math.max(-200,Math.min(200,-velocity*90)),behavior:'smooth'});}};
  const cancel=()=>{suppress.current=true;clean();callbacks.current.onMenu(false);};
  const context=(e:Event)=>{if(e.target instanceof Element&&e.target.closest('.activity-row-actions,.completion-undo'))return;e.preventDefault();suppress.current=true;if(!press.current)callbacks.current.onMenu(true);};
  row.addEventListener('pointerdown',down);row.addEventListener('contextmenu',context);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
  return()=>{stopTimers();cancelAnimationFrame(frame);clearMarks();press.current=null;row.removeEventListener('pointerdown',down);row.removeEventListener('contextmenu',context);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};
 },[root]);
 return {dragging,suppress};
}
