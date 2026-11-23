import {useLayoutEffect} from 'react';
import type {RefObject} from 'react';

export function fittedHomeSlots(height:number,minimum:number,gap=6){
  const count=Math.max(1,Math.floor((height+gap)/(minimum+gap)));
  const rowHeight=Math.floor((height-(count-1)*gap)/count);
  return {count,rowHeight,viewportHeight:count*rowHeight+(count-1)*gap};
}

// Fit whole rows to the available viewport. Never write scrollTop or own momentum.
export function useFittedHomeList(ref:RefObject<HTMLDivElement|null>){
  useLayoutEffect(()=>{
    const list=ref.current,stage=list?.closest<HTMLElement>('.page-stage');
    if(!list||!stage)return;
    const measure=()=>{
      // Read the available space from the fixed controls, not the scroll content.
      const height=stage.getBoundingClientRect().bottom-list.getBoundingClientRect().top;
      const label=list.querySelector<HTMLElement>('.label')??list;
      const style=getComputedStyle(label),line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.4;
      const minimum=Math.ceil(Math.max(56,line+26));
      const short=height<minimum;
      stage.classList.toggle('home-list-short',short);
      const {rowHeight,viewportHeight}=fittedHomeSlots(Math.max(minimum,height-6),minimum);
      list.style.setProperty('--home-list-height',(viewportHeight+6)+'px');
      const value=rowHeight+'px';
      if(list.style.getPropertyValue('--home-slot-height')!==value)list.style.setProperty('--home-slot-height',value);
    };
    const observer=new ResizeObserver(measure);
    observer.observe(stage);
    const section=list.parentElement;
    if(section)for(const child of section.children)if(child!==list)observer.observe(child);
    const attributes=new MutationObserver(measure);
    attributes.observe(document.documentElement,{attributes:true,attributeFilter:['data-font-style','data-font-size','style']});
    document.fonts?.addEventListener('loadingdone',measure);
    measure();
    return()=>{observer.disconnect();attributes.disconnect();document.fonts?.removeEventListener('loadingdone',measure);stage.classList.remove('home-list-short');};
  },[ref]);
}
