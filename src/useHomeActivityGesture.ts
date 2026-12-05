import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { RefObject } from 'react';
import { homeDropLayout } from './homeDropLayout';
import { stableDragTarget } from './homeDragStability';

export const HOME_MENU_DELAY=550;
// Leave the action menu visible long enough to choose Edit or Delete.
// A deliberate move after the menu appears can still start drag immediately.
export const HOME_DRAG_DELAY=1400;
type Slot={peer:HTMLElement;rect:{top:number;bottom:number;left:number;right:number}};
type Press={source:'pointer'|'touch';id:number;x:number;y:number;lastY:number;lastX:number;lastTime:number;velocity:number;scroll:number;slots:Slot[];origin:{top:number;bottom:number;left:number;right:number};phase:'press'|'menu'|'scroll'|'drag';target:number|null;capture:HTMLElement};
export function useHomeActivityGesture(root:RefObject<HTMLDivElement|null>,options:{enabled:boolean;onMenu:(open:boolean)=>void;onMove:(target:number)=>void}){
 const callbacks=useRef(options);callbacks.current=options;
 const suppress=useRef(false),press=useRef<Press|null>(null),[dragging,setDragging]=useState(false);
 useEffect(()=>{
  const row=root.current;if(!row)return;
  const nativeTouch=typeof TouchEvent!=='undefined';
  let menuTimer:ReturnType<typeof setTimeout>|undefined,dragTimer:ReturnType<typeof setTimeout>|undefined,frame=0,settling:Animation|undefined;
  const scroller=()=>row.closest<HTMLElement>('.home-list-viewport')??row.closest<HTMLElement>('.page-stage');
  const stopTimers=()=>{clearTimeout(menuTimer);clearTimeout(dragTimer);};
  const clearMarks=()=>{row.style.transform='';const list=row.closest<HTMLElement>('.today-list');list?.classList.remove('home-is-dropping','home-reordering');list?.style.removeProperty('--home-drop-y');list?.querySelectorAll<HTMLElement>(':scope > .home-selectable-row > [data-activity-id]').forEach(e=>{e.style.transform='';e.classList.remove('home-drop-target');});};
  const clean=()=>{const wasDragging=press.current?.phase==='drag';document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',pointerCancel);stopTimers();cancelAnimationFrame(frame);press.current=null;if(wasDragging){clearMarks();setDragging(false);}};
  const layoutAt=(x:number,y:number)=>{const d=press.current;if(!d)return null;const boxes=d.slots.map(({peer,rect})=>({id:Number(peer.dataset.activityId),...rect})),source=Number(row.dataset.activityId),scroll=(scroller()?.scrollTop??0)-d.scroll;
   const next=homeDropLayout(boxes,source,x,y,d.y-d.origin.top,scroll);if(!next)return null;
   const stable=stableDragTarget(boxes,d.target??source,next.targetId,y+scroll);
   if(stable===next.targetId)return next;const box=boxes.find(b=>b.id===stable);return box?homeDropLayout(boxes,source,x,(box.top+box.bottom)/2-scroll,d.y-d.origin.top,scroll):next;
  };
  const paint=()=>{const d=press.current;if(!d||d.phase!=='drag')return;const area=scroller(),r=area?.getBoundingClientRect();if(area&&r&&Math.hypot(d.lastX-d.x,d.lastY-d.y)>8){if(d.lastY<r.top+50)area.scrollTop-=7;else if(d.lastY>r.bottom-50)area.scrollTop+=7;}
   row.style.transform=`translateY(${d.lastY-d.y+(area?.scrollTop??0)-d.scroll}px)`;
   const layout=layoutAt(d.lastX,d.lastY);d.target=layout?.targetId??null;
   d.slots.forEach(({peer})=>{if(peer===row)return;const shift=layout?.shifts.find(s=>s.id===Number(peer.dataset.activityId))?.offset??0;peer.style.transform=shift?`translateY(${shift}px)`:'';peer.classList.toggle('home-drop-target',Number(peer.dataset.activityId)===d.target);});
   const list=row.closest<HTMLElement>('.today-list');list?.classList.toggle('home-is-dropping',!!layout);if(list&&layout)list.style.setProperty('--home-drop-y',`${layout.markerY-list.getBoundingClientRect().top}px`);
   frame=requestAnimationFrame(paint);
  };
  const beginDrag=(d:Press)=>{if(!callbacks.current.enabled){cancel();return;}stopTimers();const rect=row.getBoundingClientRect();d.origin={top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right};d.scroll=scroller()?.scrollTop??0;d.slots=[...row.closest('.today-list')?.querySelectorAll<HTMLElement>(':scope > .home-selectable-row > [data-activity-id]')??[]].map(peer=>{const r=peer.getBoundingClientRect();return {peer,rect:{top:r.top,bottom:r.bottom,left:r.left,right:r.right}};});d.phase='drag';suppress.current=true;callbacks.current.onMenu(false);row.closest('.today-list')?.classList.add('home-reordering');setDragging(true);frame=requestAnimationFrame(paint);};
  const start=(e:Pick<PointerEvent,'pointerId'|'clientX'|'clientY'|'target'>,source:'pointer'|'touch')=>{if(!callbacks.current.enabled||!(e.target instanceof Element)||e.target.closest('.activity-row-actions,.completion-undo'))return;
   settling?.cancel();clean();suppress.current=false;const capture=e.target.closest<HTMLElement>('.home-checkin');if(!capture)return;
   const d:Press={source,id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,lastX:e.clientX,lastTime:Date.now(),velocity:0,scroll:0,slots:[],origin:{top:0,bottom:0,left:0,right:0},phase:'press',target:null,capture};press.current=d;
   if(source==='pointer'){document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',pointerCancel);}
   if(source==='pointer')try{capture.setPointerCapture(e.pointerId);}catch{/* Native cancellation still cleans the row. */}
   menuTimer=setTimeout(()=>{if(press.current!==d)return;if(!callbacks.current.enabled){cancel();return;}d.phase='menu';suppress.current=true;callbacks.current.onMenu(true);},HOME_MENU_DELAY);
   dragTimer=setTimeout(()=>{if(press.current!==d||d.phase!=='menu')return;beginDrag(d);},HOME_DRAG_DELAY);
  };
  const down=(e:PointerEvent)=>{if(nativeTouch&&e.pointerType==='touch')return;if(e.isPrimary===false){suppress.current=true;clean();return;}if(e.button===0)start(e,'pointer');};
  const move=(e:PointerEvent)=>{const d=press.current;if(!d||d.source!=='pointer'||d.id!==e.pointerId)return;if(!callbacks.current.enabled){cancel();return;}const now=Date.now(),dy=e.clientY-d.y,dx=e.clientX-d.x;d.velocity=(e.clientY-d.lastY)/Math.max(1,now-d.lastTime);d.lastY=e.clientY;d.lastX=e.clientX;d.lastTime=now;
   if(d.phase==='drag'){e.preventDefault();return;}
   if(d.phase==='menu'&&Math.hypot(dx,dy)>8){beginDrag(d);e.preventDefault();return;}
   if(d.phase==='scroll'){e.preventDefault();const area=scroller();if(area)area.scrollTop=d.scroll-dy;return;}
   if(Math.hypot(dx,dy)>10){stopTimers();suppress.current=true;if(Math.abs(dy)>Math.abs(dx)&&e.pointerType!=='mouse'){d.phase='scroll';callbacks.current.onMenu(false);const area=scroller();if(area)area.scrollTop=d.scroll-dy;e.preventDefault();}else clean();}
  };
  const finish=(e:Pick<PointerEvent,'pointerId'|'clientX'|'clientY'>)=>{const d=press.current;if(!d||d.id!==e.pointerId)return;if(!callbacks.current.enabled){cancel();return;}const {phase,velocity}=d;const target=phase==='drag'?layoutAt(e.clientX,e.clientY)?.targetId??null:null,releaseTop=row.getBoundingClientRect().top;if(phase!=='press')suppress.current=true;
   if(phase==='drag'){
    // Commit the reordered DOM before measuring its destination. Clearing the
    // transform and waiting a frame lets the card flash in its old position.
    flushSync(()=>{clean();if(target!==null&&target!==Number(row.dataset.activityId))callbacks.current.onMove(target);});
    if(row.isConnected&&row.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const delta=releaseTop-row.getBoundingClientRect().top;if(Math.abs(delta)>1)settling=row.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});}
   }else {clean();if(phase==='scroll'){const area=scroller();if(area&&!matchMedia('(prefers-reduced-motion: reduce)').matches)area.scrollBy({top:Math.max(-200,Math.min(200,-velocity*90)),behavior:'smooth'});}}
  };
  const cancel=()=>{suppress.current=true;clean();callbacks.current.onMenu(false);};
  const up=(e:PointerEvent)=>{if(press.current?.source==='pointer')finish(e);};
  const pointerCancel=()=>{if(press.current?.source==='pointer')cancel();};
  // Native touch scrolling keeps its momentum. Only an already-held touch is owned.
  const touchStart=(e:TouchEvent)=>{if(e.touches.length!==1){cancel();return;}const t=e.touches[0];start({pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY,target:e.target},'touch');if(press.current?.source==='touch')row.classList.add('home-touch-contact');};
  const touchMove=(e:TouchEvent)=>{const d=press.current;if(!d)return;if(!callbacks.current.enabled){cancel();return;}if(e.touches.length!==1){cancel();return;}if(d.source!=='touch'){if(!nativeTouch&&e.cancelable)e.preventDefault();return;}const t=[...e.touches].find(t=>t.identifier===d.id);if(!t)return;d.lastX=t.clientX;d.lastY=t.clientY;const distance=Math.hypot(t.clientX-d.x,t.clientY-d.y);if(d.phase==='press'){if(distance>10)cancel();return;}if(d.phase==='menu'&&distance>8)beginDrag(d);
   // This listener is non-passive from touch start, so WebKit permits a
   // deliberate hold to become drag. It never blocks ordinary scroll motion.
   if((d.phase==='menu'||d.phase==='drag')&&e.cancelable)e.preventDefault();};
  const touchEnd=(e:TouchEvent)=>{row.classList.remove('home-touch-contact');const d=press.current;if(d?.source!=='touch')return;const t=[...e.changedTouches].find(t=>t.identifier===d.id);if(!t)return;if(d.phase!=='press'&&e.cancelable)e.preventDefault();finish({pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY});};
  const endContact=()=>{row.classList.remove('home-touch-contact');cancel();};
  const context=(e:Event)=>{if(e.target instanceof Element&&e.target.closest('.activity-row-actions,.completion-undo'))return;e.preventDefault();suppress.current=true;if(!press.current)callbacks.current.onMenu(true);};
  row.addEventListener('pointerdown',down);row.addEventListener('contextmenu',context);if(nativeTouch){row.addEventListener('touchstart',touchStart,{passive:true});document.addEventListener('touchend',touchEnd,{passive:false});document.addEventListener('touchcancel',endContact);}row.addEventListener('touchmove',touchMove,{passive:false});window.addEventListener('blur',endContact);document.addEventListener('visibilitychange',endContact);
  return()=>{stopTimers();cancelAnimationFrame(frame);settling?.cancel();clearMarks();row.classList.remove('home-touch-contact');press.current=null;row.removeEventListener('pointerdown',down);row.removeEventListener('contextmenu',context);row.removeEventListener('touchstart',touchStart);document.removeEventListener('touchend',touchEnd);document.removeEventListener('touchcancel',endContact);row.removeEventListener('touchmove',touchMove);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',pointerCancel);window.removeEventListener('blur',endContact);document.removeEventListener('visibilitychange',endContact);};
 },[root]);
 return {dragging,suppress};
}
