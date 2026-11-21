import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export const HOME_MENU_DELAY=550;
export const HOME_DRAG_DELAY=1150;
type Slot={peer:HTMLElement;rect:{top:number;bottom:number;left:number;right:number}};
type Press={id:number;x:number;y:number;lastY:number;lastX:number;lastTime:number;velocity:number;scroll:number;slots:Slot[];origin:{top:number;bottom:number;left:number;right:number};phase:'press'|'menu'|'scroll'|'drag';target:number|null;capture:HTMLElement};
export function useHomeActivityGesture(root:RefObject<HTMLDivElement|null>,options:{enabled:boolean;onMenu:(open:boolean)=>void;onMove:(target:number)=>void}){
 const callbacks=useRef(options);callbacks.current=options;
 const suppress=useRef(false),press=useRef<Press|null>(null),[dragging,setDragging]=useState(false);
 useEffect(()=>{
  const row=root.current;if(!row)return;
  let menuTimer:ReturnType<typeof setTimeout>|undefined,dragTimer:ReturnType<typeof setTimeout>|undefined,frame=0,settling:Animation|undefined;
  const scroller=()=>row.closest<HTMLElement>('.page-stage');
  const stopTimers=()=>{clearTimeout(menuTimer);clearTimeout(dragTimer);};
  const clearMarks=()=>{row.style.transform='';const list=row.closest<HTMLElement>('.today-list');list?.classList.remove('home-is-dropping','home-reordering');list?.style.removeProperty('--home-drop-y');list?.querySelectorAll<HTMLElement>(':scope > [data-activity-id]').forEach(e=>{e.style.transform='';e.classList.remove('home-drop-target');});};
  const clean=()=>{stopTimers();cancelAnimationFrame(frame);press.current=null;clearMarks();setDragging(false);};
  // Include the gaps between cards, without accepting drops outside this list.
  const targetAt=(x:number,y:number)=>{const d=press.current;if(!d)return null;const scrollDelta=(scroller()?.scrollTop??0)-d.scroll;const boxes=d.slots.map(({peer,rect})=>({peer,rect:{...rect,top:rect.top-scrollDelta,bottom:rect.bottom-scrollDelta}}));if(!boxes.length)return null;const top=Math.min(...boxes.map(b=>b.rect.top)),bottom=Math.max(...boxes.map(b=>b.rect.bottom));if(y<top||y>bottom)return null;let nearest:HTMLElement|null=null,distance=Infinity;for(const {peer,rect} of boxes){if(x<rect.left||x>rect.right)continue;const delta=Math.abs(y-(rect.top+rect.bottom)/2);if(delta<distance){distance=delta;nearest=peer;}}return nearest===row?null:nearest;};
  const paint=()=>{const d=press.current;if(!d||d.phase!=='drag')return;const area=scroller(),r=area?.getBoundingClientRect();if(area&&r){if(d.lastY<r.top+50)area.scrollTop-=7;else if(d.lastY>r.bottom-50)area.scrollTop+=7;}
   row.style.transform=`translateY(${d.lastY-d.y+(area?.scrollTop??0)-d.scroll}px)`;
   const peers=[...row.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > [data-activity-id]')??[]].filter(e=>e!==row);
   const target=targetAt(d.lastX,d.lastY);d.target=target?Number(target.dataset.activityId):null;for(const peer of peers)peer.classList.toggle('home-drop-target',peer===target);
   const list=row.closest<HTMLElement>('.today-list'),from=d.slots.findIndex(s=>s.peer===row),to=d.slots.findIndex(s=>s.peer===target),next=d.slots[from+1],prior=d.slots[from-1];
   const gap=Math.max(0,next?next.rect.top-d.origin.bottom:prior?d.origin.top-prior.rect.bottom:6),stride=d.origin.bottom-d.origin.top+gap;
   // Hit testing uses the original slots, so animated cards cannot move the target.
   d.slots.forEach(({peer},i)=>{if(peer===row)return;const shift=to>from&&i>from&&i<=to?-stride:to>=0&&to<from&&i>=to&&i<from?stride:0;peer.style.transform=shift?`translateY(${shift}px)`:'';});
   list?.classList.toggle('home-is-dropping',!!target);if(list&&target){const rect=d.slots[to].rect,scrollDelta=(area?.scrollTop??0)-d.scroll,edge=to>from?rect.bottom-stride+gap/2:rect.top+stride-gap/2;list.style.setProperty('--home-drop-y',`${edge-scrollDelta-list.getBoundingClientRect().top}px`);}
   frame=requestAnimationFrame(paint);
  };
  const beginDrag=(d:Press)=>{stopTimers();d.phase='drag';suppress.current=true;callbacks.current.onMenu(false);row.closest('.today-list')?.classList.add('home-reordering');setDragging(true);frame=requestAnimationFrame(paint);};
  const down=(e:PointerEvent)=>{if(e.isPrimary===false){suppress.current=true;clean();return;}if(e.button!==0||!callbacks.current.enabled||!(e.target instanceof Element)||e.target.closest('.activity-row-actions,.completion-undo'))return;
   settling?.cancel();clean();suppress.current=false;const capture=e.target.closest<HTMLElement>('.home-checkin');if(!capture)return;
   const rect=row.getBoundingClientRect(),slots=[...row.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > [data-activity-id]')??[]].map(peer=>{const r=peer.getBoundingClientRect();return {peer,rect:{top:r.top,bottom:r.bottom,left:r.left,right:r.right}};});const d:Press={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,lastX:e.clientX,lastTime:Date.now(),velocity:0,scroll:scroller()?.scrollTop??0,slots,origin:{top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right},phase:'press',target:null,capture};press.current=d;
   try{capture.setPointerCapture(e.pointerId);}catch{/* Native cancellation still cleans the row. */}
   menuTimer=setTimeout(()=>{if(press.current!==d)return;d.phase='menu';suppress.current=true;callbacks.current.onMenu(true);},HOME_MENU_DELAY);
   dragTimer=setTimeout(()=>{if(press.current!==d||d.phase!=='menu')return;beginDrag(d);},HOME_DRAG_DELAY);
  };
  const move=(e:PointerEvent)=>{const d=press.current;if(!d||d.id!==e.pointerId)return;const now=Date.now(),dy=e.clientY-d.y,dx=e.clientX-d.x;d.velocity=(e.clientY-d.lastY)/Math.max(1,now-d.lastTime);d.lastY=e.clientY;d.lastX=e.clientX;d.lastTime=now;
   if(d.phase==='drag'){e.preventDefault();return;}
   if(d.phase==='menu'&&Math.hypot(dx,dy)>8){beginDrag(d);e.preventDefault();return;}
   if(d.phase==='scroll'){e.preventDefault();const area=scroller();if(area)area.scrollTop=d.scroll-dy;return;}
   if(Math.hypot(dx,dy)>10){stopTimers();suppress.current=true;if(Math.abs(dy)>Math.abs(dx)&&e.pointerType!=='mouse'){d.phase='scroll';callbacks.current.onMenu(false);const area=scroller();if(area)area.scrollTop=d.scroll-dy;e.preventDefault();}else clean();}
  };
  const up=(e:PointerEvent)=>{const d=press.current;if(!d||d.id!==e.pointerId)return;const {phase,velocity}=d;const peer=phase==='drag'?targetAt(e.clientX,e.clientY):null;const target=peer?Number(peer.dataset.activityId):null,releaseTop=row.getBoundingClientRect().top;if(phase!=='press')suppress.current=true;clean();if(phase==='drag'){if(target!==null)callbacks.current.onMove(target);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(()=>{if(!row.isConnected||!row.animate)return;const delta=releaseTop-row.getBoundingClientRect().top;if(Math.abs(delta)>1)settling=row.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});});}if(phase==='scroll'){const area=scroller();if(area&&!matchMedia('(prefers-reduced-motion: reduce)').matches)area.scrollBy({top:Math.max(-200,Math.min(200,-velocity*90)),behavior:'smooth'});}};
  const cancel=()=>{suppress.current=true;clean();callbacks.current.onMenu(false);};
  // WebKit must not convert an owned single-finger gesture into native panning.
  // Scrolling before the hold is handled by move(); other page areas stay native.
  const touchMove=(e:TouchEvent)=>{if(!press.current)return;if(e.touches.length!==1){cancel();return;}if(e.cancelable)e.preventDefault();};
  const context=(e:Event)=>{if(e.target instanceof Element&&e.target.closest('.activity-row-actions,.completion-undo'))return;e.preventDefault();suppress.current=true;if(!press.current)callbacks.current.onMenu(true);};
  row.addEventListener('pointerdown',down);row.addEventListener('contextmenu',context);row.addEventListener('touchmove',touchMove,{passive:false});document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
  return()=>{stopTimers();cancelAnimationFrame(frame);settling?.cancel();clearMarks();press.current=null;row.removeEventListener('pointerdown',down);row.removeEventListener('contextmenu',context);row.removeEventListener('touchmove',touchMove);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};
 },[root]);
 return {dragging,suppress};
}
