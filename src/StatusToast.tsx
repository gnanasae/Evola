import {useRef} from 'react';
import {Icon} from './ui';
export const alertSwipeDismiss=(dx:number,dy:number)=>dy<=-28&&Math.abs(dy)>Math.abs(dx)*1.3;
export function StatusToast({message,onDismiss}:{message:string;onDismiss:()=>void}){
 const start=useRef<{x:number;y:number;id:number}|null>(null);
 const reset=(element:HTMLElement)=>{element.style.transform='';start.current=null;};
 return <div className="app-toast" aria-hidden="true" onPointerDown={e=>{e.stopPropagation();if(e.isPrimary===false||e.button!==0)return;start.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture?.(e.pointerId);}} onPointerMove={e=>{e.stopPropagation();const s=start.current;if(!s||s.id!==e.pointerId)return;const dy=e.clientY-s.y;if(dy<0)e.currentTarget.style.transform=`translate(-50%,${Math.max(-90,dy)}px)`;}} onPointerUp={e=>{e.stopPropagation();const s=start.current;reset(e.currentTarget);if(s&&s.id===e.pointerId&&alertSwipeDismiss(e.clientX-s.x,e.clientY-s.y))onDismiss();}} onPointerCancel={e=>reset(e.currentTarget)} onClick={e=>e.stopPropagation()}><span className="toast-status-icon"><Icon name="check"/></span><span className="toast-copy">{message}</span></div>;
}
