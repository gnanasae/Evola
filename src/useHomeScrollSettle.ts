import {useEffect} from 'react';
import type {RefObject} from 'react';
import {homeGapTarget} from './homeScrollSettle';

export function useHomeScrollSettle(stageRef:RefObject<HTMLDivElement|null>,enabled:boolean,screen:'home'|'settings'='home'){
  useEffect(()=>{
    const stage=stageRef.current;if(!enabled||!stage)return;
    let idle:ReturnType<typeof setTimeout>|undefined,holding=false,userScroll=false,moved=false;
    const settle=()=>{
      clearTimeout(idle);
      if(holding||!userScroll)return;
      if(!moved){userScroll=false;return;}
      userScroll=false;moved=false;
      if(stage.querySelector('.home-dragging,.actions-open')||document.querySelector('dialog[open]'))return;
      const selector=screen==='settings'?'.settings-minimal>.settings-group':'.home-stream .home-activity';
      const rows=[...stage.querySelectorAll<HTMLElement>(selector)].filter(row=>row.getClientRects().length>0).map(row=>row.getBoundingClientRect());
      const target=homeGapTarget(stage.scrollTop,stage.scrollHeight-stage.clientHeight,stage.getBoundingClientRect().bottom,rows,screen==='settings'?16:6);
      if(target!==null)stage.scrollTo({top:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    };
    const schedule=()=>{clearTimeout(idle);idle=setTimeout(settle,180);};
    const scroll=()=>{if(userScroll){moved=true;schedule();}};
    const wheel=()=>{userScroll=true;holding=false;};
    const start=()=>{clearTimeout(idle);userScroll=true;moved=false;holding=true;};
    // Composited scrolling may report its first scroll event after touchend.
    // Keep the gesture alive for the idle window instead of treating it as a tap.
    const end=()=>{holding=false;schedule();};
    const pointerStart=(event:PointerEvent)=>{if(event.pointerType!=='touch')start();};
    const pointerEnd=(event:PointerEvent)=>{if(event.pointerType!=='touch')end();};
    stage.addEventListener('wheel',wheel,{passive:true});
    stage.addEventListener('touchstart',start,{passive:true});
    stage.addEventListener('touchend',end,{passive:true});
    stage.addEventListener('touchcancel',end,{passive:true});
    stage.addEventListener('pointerdown',pointerStart,{passive:true});
    window.addEventListener('pointerup',pointerEnd,{passive:true});
    stage.addEventListener('scroll',scroll,{passive:true});
    stage.addEventListener('scrollend',settle);
    return()=>{clearTimeout(idle);stage.removeEventListener('wheel',wheel);stage.removeEventListener('touchstart',start);stage.removeEventListener('touchend',end);stage.removeEventListener('touchcancel',end);stage.removeEventListener('pointerdown',pointerStart);window.removeEventListener('pointerup',pointerEnd);stage.removeEventListener('scroll',scroll);stage.removeEventListener('scrollend',settle);};
  },[stageRef,enabled,screen]);
}
