import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { todayDate } from './domain';

export function useToday(){
  const [today,setToday]=useState(todayDate);
  useEffect(()=>{let timer:ReturnType<typeof setTimeout>;const refresh=()=>{const next=todayDate();setToday(old=>old.getTime()===next.getTime()?old:next);clearTimeout(timer);const now=new Date();timer=setTimeout(refresh,Math.max(1000,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime()-now.getTime()+100));};refresh();window.addEventListener('focus',refresh);window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearTimeout(timer);window.removeEventListener('focus',refresh);window.removeEventListener('pageshow',refresh);document.removeEventListener('visibilitychange',refresh);};},[]);
  return today;
}
export function useFocus(ref:RefObject<HTMLElement|null>,key:unknown){useEffect(()=>{ref.current?.focus({preventScroll:true});},[ref,key]);}
export function swipeDirection(dx:number,dy:number,elapsed:number){return Math.abs(dx)>=64&&Math.abs(dx)>=Math.abs(dy)*1.5&&elapsed<=1200?(dx<0?1:-1):0;}
export function useSwipe(enabled:boolean,onSwipe:(direction:number)=>void,region='.page-stage',onProgress?:(dx:number,phase:'move'|'end'|'cancel'|'commit')=>void){
  const callback=useRef(onSwipe);callback.current=onSwipe;const progress=useRef(onProgress);progress.current=onProgress;
  useEffect(()=>{
    if(!enabled)return;
    let swipe:{id:number;x:number;y:number;time:number;locked:boolean}|null=null,blocked=0,touchActive=false;const nativeTouch=region==='.page-stage'&&typeof TouchEvent!=='undefined';
    const down=(e:PointerEvent)=>{if(nativeTouch&&e.pointerType==='touch')return;if(e.isPrimary===false){swipe=null;return;}if(e.button!==0)return;const target=e.target;if(!(target instanceof Element))return;
      const blank=target===document.body||target===document.documentElement||target.matches('.app,.page-stage,#view,#root,.home-stream,.unified-progress-card,.activity-calendar-card');
      const surface=target.closest(region),welcome=region==='.welcome-panel',categoryScreen=welcome||region==='.add-library';
      if(categoryScreen&&e.clientX<=32)return;
      if(!surface&&!(region==='.page-stage'&&(blank||target.closest('.app'))))return;
      const dialog=target.closest('dialog,[role=dialog],[role=alertdialog]');
      if(target.closest('.app-toast,.activity-row-actions')||(dialog&&(!welcome||!dialog.contains(surface))))return;
      if(region==='.page-stage'&&document.querySelector('dialog[open]'))return;
      if(target.closest('select,textarea,a,.drag-handle,.page-header,.settings-header,form')||(target.closest('summary')&&!target.closest('.home-completed-list>summary,.progress-status-guide>summary')))return;
      if(target.closest('input')&&!(categoryScreen&&target.matches('input[type=checkbox]')&&target.closest('.welcome-choice,.library-choice')))return;
      if(target.closest('button')&&!target.closest('.home-checkin,.library-choice,.welcome-choice,.weekly-grid')&&!(region==='.page-stage'&&target.closest('.dashboard-bar,.date,.calendar-month-nav button,.calendar-current,.detailhead,.settings-link,.settings-icon-choices button'))&&!(categoryScreen&&target.closest('.starter-categories')))return;
      progress.current?.(0,'cancel');blocked=0;swipe={id:e.pointerId,x:e.clientX,y:e.clientY,time:Date.now(),locked:false};
    };
    const move=(e:PointerEvent)=>{if(nativeTouch&&e.pointerType==='touch')return;if(e.defaultPrevented||document.querySelector('.home-dragging,.actions-open')){if(swipe)progress.current?.(0,'cancel');swipe=null;return;}if(!swipe||e.pointerId!==swipe.id)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){progress.current?.(0,'cancel');swipe=null;return;}if(Math.abs(dx)>=14&&Math.abs(dx)>Math.abs(dy)*1.5)swipe.locked=true;if(swipe.locked){progress.current?.(dx,'move');if(e.cancelable)e.preventDefault();}};
    const up=(e:PointerEvent)=>{if(nativeTouch&&e.pointerType==='touch')return;if(!swipe||e.pointerId!==swipe.id)return;const last=swipe;swipe=null;const direction=last.locked?swipeDirection(e.clientX-last.x,e.clientY-last.y,Date.now()-last.time):0;progress.current?.(e.clientX-last.x,region==='.page-stage'&&direction?'commit':'end');if(!last.locked)return;blocked=Date.now()+450;if(direction)callback.current(direction);};
    const cancel=()=>{progress.current?.(0,'cancel');swipe=null;};
    const pointerCancel=()=>{if(!touchActive)cancel();};
    const point=(e:TouchEvent,t:Touch)=>({target:e.target,button:0,isPrimary:true,pointerType:'native-touch',pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY,defaultPrevented:e.defaultPrevented,cancelable:e.cancelable,preventDefault:()=>{}}) as PointerEvent;
    const touchStart=(e:TouchEvent)=>{if(e.touches.length!==1){touchActive=false;cancel();return;}touchActive=true;down(point(e,e.touches[0]));};
    const touchMove=(e:TouchEvent)=>{if(e.touches.length!==1){touchActive=false;cancel();return;}if(touchActive)move(point(e,e.touches[0]));};
    const touchEnd=(e:TouchEvent)=>{if(!touchActive)return;touchActive=false;const t=[...e.changedTouches].find(t=>t.identifier===swipe?.id);if(!t)return;if(swipe?.locked&&e.cancelable)e.preventDefault();up(point(e,t));};
    const touchCancel=()=>{touchActive=false;cancel();};
    const click=(e:MouseEvent)=>{if(e.target instanceof Element&&e.target.closest('.bottom-navigation'))return;if(Date.now()<blocked){e.preventDefault();e.stopImmediatePropagation();}};
    document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',pointerCancel);if(nativeTouch){document.addEventListener('touchstart',touchStart,{passive:true});document.addEventListener('touchmove',touchMove,{passive:true});document.addEventListener('touchend',touchEnd,{passive:false});document.addEventListener('touchcancel',touchCancel);}document.addEventListener('click',click,true);window.addEventListener('blur',cancel);
    return()=>{progress.current?.(0,'cancel');document.removeEventListener('pointerdown',down);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',pointerCancel);document.removeEventListener('touchstart',touchStart);document.removeEventListener('touchmove',touchMove);document.removeEventListener('touchend',touchEnd);document.removeEventListener('touchcancel',touchCancel);document.removeEventListener('click',click,true);window.removeEventListener('blur',cancel);};
  },[enabled,region]);
}
export interface RowGeometry {id:number;top:number;bottom:number;left:number;right:number}
export const dropTarget=(rows:RowGeometry[],x:number,y:number,from:number)=>rows.find(r=>r.id!==from&&x>=r.left&&x<=r.right&&y>=r.top&&y<r.bottom)?.id??null;
export function useReorder(ref:RefObject<HTMLDivElement|null>,onMove:(from:number,to:number)=>void){
  const callback=useRef(onMove);callback.current=onMove;
  useEffect(()=>{
    const list=ref.current;if(!list)return;
    let drag:{id:number;pointer:number;x:number;y:number;scroll:number;row:HTMLElement;rows:RowGeometry[];active:boolean;target:number|null}|null=null;
    const clean=()=>{if(drag){drag.row.style.transform='';drag.row.classList.remove('dragging');}list.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));list.classList.remove('is-dropping');drag=null;};
    const down=(e:PointerEvent)=>{const target=e.target;if(e.isPrimary===false){clean();return;}if(!(target instanceof Element)||e.button!==0)return;const handle=target.closest<HTMLElement>('.drag-handle'),row=handle?.closest<HTMLElement>('[data-sort-id]');if(!handle||!row)return;e.preventDefault();drag={id:Number(row.dataset.sortId),pointer:e.pointerId,x:e.clientX,y:e.clientY,scroll:window.scrollY,row,rows:[...list.querySelectorAll<HTMLElement>('[data-sort-id]')].map(r=>({id:Number(r.dataset.sortId),...r.getBoundingClientRect().toJSON()})),active:false,target:null};try{handle.setPointerCapture(e.pointerId);}catch{/* Cancel/up handlers still clean up unsupported captures. */}};
    const move=(e:PointerEvent)=>{const d=drag;if(!d||d.pointer!==e.pointerId)return;const delta=e.clientY-d.y+window.scrollY-d.scroll;if(!d.active&&Math.hypot(e.clientX-d.x,delta)>5)d.active=true;if(!d.active)return;e.preventDefault();d.row.classList.add('dragging');d.row.style.transform=`translateY(${delta}px)`;const y=e.clientY+window.scrollY-d.scroll;d.target=dropTarget(d.rows,e.clientX,y,d.id);list.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));if(d.target!==null)list.querySelector(`[data-sort-id="${d.target}"]`)?.classList.add('drop-target');if(e.clientY<90)window.scrollBy(0,-12);else if(e.clientY>innerHeight-105)window.scrollBy(0,12);};
    const up=(e:PointerEvent)=>{if(!drag||drag.pointer!==e.pointerId)return;const {active,id,target}=drag;clean();if(active&&target!==null)callback.current(id,target);};
    const hide=()=>{if(document.hidden)clean();};const context=(e:Event)=>{if(e.target instanceof Element&&e.target.closest('.drag-handle'))e.preventDefault();};
    list.addEventListener('pointerdown',down);list.addEventListener('contextmenu',context);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',clean);document.addEventListener('visibilitychange',hide);window.addEventListener('blur',clean);
    return()=>{clean();list.removeEventListener('pointerdown',down);list.removeEventListener('contextmenu',context);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',clean);document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',clean);};
  },[ref]);
}

// Rightward screen gestures mirror Back while preserving form controls and dragging.
export function useBackSwipe(enabled:boolean,onBack:()=>void,edgeOnly=false,region?:string){
 const callback=useRef(onBack);callback.current=onBack;
 useEffect(()=>{if(!enabled)return;let start:{id:number;x:number;y:number;time:number}|null=null,blocked=0;
 const down=(e:PointerEvent)=>{blocked=0;start=null;if(e.button!==0||e.isPrimary===false||document.querySelector('dialog[open]')||(edgeOnly&&e.clientX>32))return;const target=e.target;if(!(target instanceof Element)||(region&&!target.closest(region))||target.closest('input,select,textarea,a,summary,.drag-handle,[role=switch],.app-toast'))return;start={id:e.pointerId,x:e.clientX,y:e.clientY,time:Date.now()};};
 const move=(e:PointerEvent)=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dy)>14&&Math.abs(dy)>=Math.abs(dx)){start=null;return;}if(dx>16&&dx>Math.abs(dy)*1.5&&e.cancelable)e.preventDefault();};
 const up=(e:PointerEvent)=>{if(!start||e.pointerId!==start.id)return;const old=start;start=null;if(e.clientX-old.x>=72&&e.clientX-old.x>Math.abs(e.clientY-old.y)*1.5&&Date.now()-old.time<1200){blocked=Date.now()+450;callback.current();}};
 const cancel=()=>{start=null;};const click=(e:MouseEvent)=>{if(Date.now()<blocked){e.preventDefault();e.stopImmediatePropagation();}};
 document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancel);document.addEventListener('click',click,true);window.addEventListener('blur',cancel);
 return()=>{document.removeEventListener('pointerdown',down);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);document.removeEventListener('click',click,true);window.removeEventListener('blur',cancel);};
 },[enabled,edgeOnly,region]);
}
