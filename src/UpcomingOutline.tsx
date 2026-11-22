import {useLayoutEffect,useRef,useState} from 'react';
import {dashOutline,type OutlineKind} from './outline-geometry';

export function UpcomingOutline({kind='chart'}:{kind?:OutlineKind}){
  const ref=useRef<SVGSVGElement>(null),[size,setSize]=useState({width:0,height:0});
  useLayoutEffect(()=>{
    const svg=ref.current;if(!svg)return;
    const measure=()=>{const width=svg.clientWidth,height=svg.clientHeight;setSize(old=>old.width===width&&old.height===height?old:{width,height});};
    measure();const observer=new ResizeObserver(measure);observer.observe(svg);return()=>observer.disconnect();
  },[]);
  const outline=dashOutline(size.width,size.height,kind);
  return <svg ref={ref} className="upcoming-outline" aria-hidden="true" focusable="false">{outline&&<path d={outline.path} fill="none" vectorEffect="non-scaling-stroke" style={{strokeWidth:outline.stroke,strokeDasharray:`${outline.dash} ${outline.gap}`,strokeDashoffset:outline.dash/2,strokeLinecap:'round'}}/>}</svg>;
}
