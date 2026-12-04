import {useEffect, useState} from 'react';

/** Temporary on-device layout measurements; tap Today five times to open. */
export function NavigationDiagnostic(){
  const [open,setOpen]=useState(false),[report,setReport]=useState('');
  useEffect(()=>{
    let taps=0,last=0;
    const onClick=(event:MouseEvent)=>{
      if(!(event.target instanceof Element)||!event.target.closest('.home-today-header h1'))return;
      const now=Date.now(); taps=now-last<1200?taps+1:1;last=now;
      if(taps>=5){taps=0;setOpen(true);}
    };
    document.addEventListener('click',onClick);
    return()=>document.removeEventListener('click',onClick);
  },[]);
  useEffect(()=>{
    if(!open)return;
    const measure=()=>{
      const app=document.querySelector<HTMLElement>('.app'),nav=document.querySelector<HTMLElement>('.liquid-navigation'),pill=nav?.querySelector<HTMLElement>('.navinner');
      const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)';document.body.appendChild(probe);
      const safe=getComputedStyle(probe).paddingBottom;probe.remove();
      const rect=(el:HTMLElement|null|undefined)=>el?`${Math.round(el.getBoundingClientRect().top)}–${Math.round(el.getBoundingClientRect().bottom)} px`:'unavailable';
      const css=(el:HTMLElement|null|undefined)=>el?getComputedStyle(el):null;
      const vv=window.visualViewport;
      setReport([`Screen: ${screen.width} × ${screen.height} CSS px`,`Window: ${innerWidth} × ${innerHeight} px`,`Visual viewport: ${vv?`${Math.round(vv.width)} × ${Math.round(vv.height)}, offset ${Math.round(vv.offsetTop)}`:'unavailable'}`,`Document height: ${document.documentElement.clientHeight} px`,`Safe-area bottom: ${safe}`,`Display: ${matchMedia('(display-mode: standalone)').matches?'standalone':'browser'}`,`App top–bottom: ${rect(app)}`,`Navigation top–bottom: ${rect(nav)}`,`Pill top–bottom: ${rect(pill)}`,`App padding bottom: ${css(app)?.paddingBottom??'unavailable'}`,`Navigation padding bottom: ${css(nav)?.paddingBottom??'unavailable'}`,`Navigation margin bottom: ${css(nav)?.marginBottom??'unavailable'}`,`Pill margin bottom: ${css(pill)?.marginBottom??'unavailable'}`].join('\n'));
    };
    measure();window.addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);
    return()=>{window.removeEventListener('resize',measure);window.visualViewport?.removeEventListener('resize',measure);};
  },[open]);
  if(!open)return null;
  return <div role="dialog" aria-modal="true" aria-labelledby="layout-diagnostic-title" style={{position:'fixed',zIndex:99999,top:'max(12px, env(safe-area-inset-top))',left:12,right:12,maxHeight:'75dvh',overflow:'auto',padding:16,borderRadius:12,background:'#fff',color:'#111',boxShadow:'0 4px 24px #0006',font:'14px/1.5 system-ui'}}><strong id="layout-diagnostic-title">Navigation diagnostic</strong><pre style={{whiteSpace:'pre-wrap',font:'13px/1.5 monospace'}}>{report}</pre><button type="button" onClick={()=>setOpen(false)} style={{padding:'8px 16px'}}>Close</button></div>;
}
