import {useEffect,useRef,useState} from 'react';
type LeaveDetail={proceed:()=>void};
export function requestLeave(proceed:()=>void){const event=new CustomEvent<LeaveDetail>('evola:request-leave',{cancelable:true,detail:{proceed}});if(window.dispatchEvent(event))proceed();}
export function useLeaveGuard(dirty:boolean){
 const [pending,setPending]=useState<null|(()=>void)>(null),dirtyRef=useRef(dirty),bypassRef=useRef(false);dirtyRef.current=dirty;
 useEffect(()=>{const guard=(event:Event)=>{const e=event as CustomEvent<LeaveDetail>;if(!dirtyRef.current||bypassRef.current)return;e.preventDefault();setPending(()=>e.detail.proceed);};window.addEventListener('evola:request-leave',guard);return()=>window.removeEventListener('evola:request-leave',guard);},[]);
 return {confirming:!!pending,cancel:()=>setPending(null),discard:()=>{const action=pending;setPending(null);if(action){bypassRef.current=true;try{action();}finally{bypassRef.current=false;}}},bypass:(action:()=>void)=>{bypassRef.current=true;try{action();}finally{bypassRef.current=false;}}};
}
