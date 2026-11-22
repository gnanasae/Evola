import {useLayoutEffect,useRef,useState} from 'react';
import type {BotanicalModel} from './botanical-models';
type Kind='rose'|'wild'|'lily'|'daisy'|'wheat';
export function botanicalLayout(model:BotanicalModel,width:number,size:number){
 const length=Math.max(24,width-8),scale=Math.max(.25,Math.min(1.5,size));
 const desired=model==='twinLilies'?2:['roseVine','lilyTrail','meadow'].includes(model)?3:1;
 // Use a fixed physical motif size. Fit fewer motifs instead of shrinking them.
 const margin=24*scale,gap=48*scale+12,available=Math.max(0,length-2*margin);
 const count=Math.min(desired,Math.max(1,Math.floor(available/gap)+1));
 const positions=Array.from({length:count},(_,i)=>count===1?length*.5:margin+i*available/(count-1));
 return {length,count,scale,positions,leaves:count===1?[.15,.85]:count===2?[.1,.5,.9]:[.08,.36,.68,.94]};
}
// Match each branch and leaf to the actual curved stem, rather than a flat baseline.
export function botanicalStemY(length:number,x:number){
 const split=length*.4,second=x>split,a=second?[split,-2]:[0,2],b=second?[length*.63,3]:[length*.15,5],c=second?[length*.77,-4]:[length*.22,-5],d=second?[length,-1]:[split,-2];
 const point=(axis:number,t:number)=>{const u=1-t;return u*u*u*a[axis]+3*u*u*t*b[axis]+3*u*t*t*c[axis]+t*t*t*d[axis]};
 let lo=0,hi=1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(point(0,mid)<x)lo=mid;else hi=mid;}return point(1,(lo+hi)/2);
}
export function botanicalJoin(kind:string,scale:number){const bottom=kind==='wild'||kind==='daisy'||kind==='rose'?4:kind==='wheat'?2:0;return {x:Math.sin(5.7*Math.PI/180)*bottom*scale,y:Math.cos(5.7*Math.PI/180)*bottom*scale};}
function Leaf(){return <path d="M0 0Q5.1 -9 17 -4Q11.05 4 0 0"/>}
function Bloom({kind}:{kind:Kind}){
 if(kind==='lily')return <path d="M0 0C7 -4 12 -15 9 -22C3 -18 -1 -9 0 0C-5 -7 -10 -14 -18 -15C-17 -6 -8 0 0 0C7 3 18 -1 22 -8C12 -10 4 -5 0 0M0 0C-7 4 -12 4 -16 1M0 0C5 7 11 8 15 6M0 0L6 -12M0 0L-9 -7"/>;
 if(kind==='wild'||kind==='daisy')return <>{Array.from({length:kind==='daisy'?8:5},(_,i)=><path key={i} transform={`rotate(${i*360/(kind==='daisy'?8:5)})`} d={kind==='daisy'?'M-2 -4C-9 -18 9 -18 2 -4':'M-3 -4C-16 -15 -5 -22 0 -15C6 -23 16 -12 3 -4'}/>)}<circle cx="0" cy="0" r="4"/></>;
 if(kind==='wheat')return <><path d="M0 2C-2 -9 1 -22 0 -32"/>{[0,1,2,3].map(i=><g key={i} transform={`translate(0 ${-i*6}) scale(.59)`}><g transform="rotate(130)"><Leaf/></g><g transform="rotate(-26)"><Leaf/></g></g>)}</>;
 return <path d="M0 4C-13 5 -20 -5 -15 -15C-11 -22 -6 -20 -3 -22C6 -24 19 -13 14 -3C11 4 5 5 0 4M-14 -13C-8 -19 3 -17 7 -10C12 -1 0 5 -6 -2C-14 -10 0 -17 5 -8C8 -2 -2 1 -3 -5C-4 -9 2 -10 2 -6M-12 -17C-7 -14 -10 -6 -5 -1M7 -17C5 -13 12 -11 13 -7M-10 2L-5 8L0 4L6 8L11 1"/>;
}
export function BotanicalStrike({model,size=.65,botanicalStyle='vine'}:{model:BotanicalModel;size?:number;botanicalStyle?:'bloom'|'vine'}){
 const ref=useRef<HTMLSpanElement>(null),[width,setWidth]=useState(180);
 useLayoutEffect(()=>{const el=ref.current;if(!el)return;const measure=()=>{const value=el.clientWidth;if(value>0)setWidth(value)};measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[]);
 const kind:Kind=model==='daisy'?'daisy':model==='wheat'?'wheat':['lily','twinLilies','lilyTrail'].includes(model)?'lily':['wildRose','meadow'].includes(model)?'wild':'rose';
 const {length,count,scale,positions,leaves}=botanicalLayout(model,width,size);
 return <span ref={ref} className="botanical-strike botanical-natural" aria-hidden="true"><svg className="botanical-art" viewBox={`0 0 ${width} 64`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" focusable="false"><g transform="translate(4 32)">
  <path className="botanical-vine" d={`M0 2C${length*.15} 5 ${length*.22} -5 ${length*.4} -2C${length*.63} 3 ${length*.77} -4 ${length} -1`}/>
  {botanicalStyle==='vine'&&leaves.map(f=><g className="botanical-leaf" key={f} transform={`translate(${length*f} ${botanicalStemY(length,length*f)}) scale(${scale}) rotate(74)`}><Leaf/></g>)}
  {positions.map((x,i)=>{const bloomKind=model==='meadow'&&i===1?'daisy':kind,y=bloomKind==='daisy'||bloomKind==='wild'?-17*scale:-9,join=botanicalJoin(bloomKind,scale),rootY=botanicalStemY(length,x-8);return <g className="botanical-bloom" key={i} data-count={count}><path d={`M${x-8} ${rootY}C${x-2} ${rootY-2} ${x-5} ${y+join.y+3} ${x+join.x} ${y+join.y}`}/><g transform={`translate(${x} ${y}) rotate(-5.7) scale(${scale})`}><Bloom kind={bloomKind}/></g></g>})}
 </g></svg></span>;
}
