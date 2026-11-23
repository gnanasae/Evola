import {useEffect} from 'react';
import type {RefObject} from 'react';
import {homeGapTarget} from './homeScrollSettle';

export function useHomeScrollSettle(stageRef:RefObject<HTMLDivElement|null>,enabled:boolean,screen:'home'|'settings'='home'){
  useEffect(()=>{
    const stage=stageRef.current;if(!enabled||!stage)return;
    const nativeScrollEnd='onscrollend' in stage;
    let idle:ReturnType<typeof setTimeout>|undefined,verification:ReturnType<typeof setTimeout>|undefined,holding=false,userScroll=false,moved=false,endedWhileHolding=false,gesture=0;
    const settle=()=>{
      clearTimeout(idle);
      if(holding||!userScroll)return;
      if(!moved){userScroll=false;return;}
      userScroll=false;moved=false;
      if(stage.querySelector('.home-dragging,.actions-open')||document.querySelector('dialog[open]'))return;
      const selector=screen==='settings'?'.settings-minimal>.settings-group':'.home-stream .home-activity';
      const rows=[...stage.querySelectorAll<HTMLElement>(selector)].filter(row=>row.getClientRects().length>0).map(row=>row.getBoundingClientRect());
      const target=homeGapTarget(stage.scrollTop,stage.scrollHeight-stage.clientHeight,stage.getBoundingClientRect().bottom,rows,screen==='settings'?16:6);
      if(target!==null){
        const token=gesture,behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
        stage.scrollTo({top:target,behavior});
        // Older iPhone WebKit can ignore a position request at momentum's end.
        // Verify once, without overriding any subsequent user gesture.
        verification=setTimeout(()=>{if(token===gesture&&!holding&&!userScroll&&!document.querySelector('dialog[open]')&&Math.abs(stage.scrollTop-target)>1)stage.scrollTo({top:target,behavior});},400);
      }
    };
    const schedule=()=>{clearTimeout(idle);idle=setTimeout(settle,500);};
    const scroll=()=>{if(userScroll){moved=true;endedWhileHolding=false;clearTimeout(idle);if(!nativeScrollEnd)schedule();}};
    const wheel=()=>{clearTimeout(verification);gesture++;userScroll=true;holding=false;};
    const start=()=>{clearTimeout(idle);clearTimeout(verification);gesture++;userScroll=true;moved=false;holding=true;endedWhileHolding=false;};
    // Composited scrolling may report its first scroll event after touchend.
    // Keep the gesture alive for the idle window instead of treating it as a tap.
    const end=()=>{holding=false;if(endedWhileHolding){settle();return;}if(!nativeScrollEnd||!moved)schedule();};
    const scrollEnd=()=>{if(holding){endedWhileHolding=moved;return;}settle();};
    const pointerStart=(event:PointerEvent)=>{if(event.pointerType!=='touch')start();};
    const pointerEnd=(event:PointerEvent)=>{if(event.pointerType!=='touch')end();};
    stage.addEventListener('wheel',wheel,{passive:true});
    stage.addEventListener('touchstart',start,{passive:true});
    stage.addEventListener('touchend',end,{passive:true});
    stage.addEventListener('touchcancel',end,{passive:true});
    stage.addEventListener('pointerdown',pointerStart,{passive:true});
    window.addEventListener('pointerup',pointerEnd,{passive:true});
    stage.addEventListener('scroll',scroll,{passive:true});
    stage.addEventListener('scrollend',scrollEnd);
    return()=>{clearTimeout(idle);clearTimeout(verification);stage.removeEventListener('wheel',wheel);stage.removeEventListener('touchstart',start);stage.removeEventListener('touchend',end);stage.removeEventListener('touchcancel',end);stage.removeEventListener('pointerdown',pointerStart);window.removeEventListener('pointerup',pointerEnd);stage.removeEventListener('scroll',scroll);stage.removeEventListener('scrollend',scrollEnd);};
  },[stageRef,enabled,screen]);
}
