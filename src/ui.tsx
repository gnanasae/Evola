import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {createPortal} from 'react-dom';
import type { ReactNode } from 'react';
import { iconMarkup } from './catalog';

// Only bundled, trusted SVG assets enter this boundary. User text is always JSX.
export function Icon({name}:{name:string}){return <span className="svg-icon" aria-hidden="true" dangerouslySetInnerHTML={{__html:iconMarkup(name)}}/>;}
export function ConfirmDialog({title,children,confirmLabel,onCancel,onConfirm,destructive=true}:{title:string;children:ReactNode;confirmLabel:string;onCancel:()=>void;onConfirm:()=>void;destructive?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;dialog.current?.showModal();cancel.current?.focus({preventScroll:true});return()=>{dialog.current?.close();previous?.focus?.({preventScroll:true});};},[]);
 return <dialog ref={dialog} className="evola-confirm" aria-labelledby="confirm-title" aria-describedby="confirm-description" onCancel={e=>{e.preventDefault();onCancel();}}><h2 id="confirm-title">{title}</h2><div id="confirm-description">{children}</div><div className="evola-confirm-actions"><button ref={cancel} type="button" className="btn outline" onClick={onCancel}>Cancel</button><button type="button" className={destructive?"btn destructive-action":"btn"} onClick={onConfirm}>{confirmLabel}</button></div></dialog>;
}
export function FixedPageHeader({children,active=true}:{children:ReactNode;active?:boolean}){
 const [host,setHost]=useState<HTMLElement|null>(null);
 useLayoutEffect(()=>{setHost(document.getElementById('app-fixed-header'));},[]);
 if(!active)return null;
 return host?createPortal(children,host):<>{children}</>;
}
export function PageHeader({title,onBack,backLabel='Back to Home'}:{title:string;onBack:()=>void;backLabel?:string}){
  return <FixedPageHeader><header className="page-header"><button type="button" className="settings-back" onClick={onBack} aria-label={backLabel}><Icon name="chevron-left"/></button><h1>{title}</h1><span aria-hidden="true"/></header></FixedPageHeader>;
}
export function StatusBox({status}:{status:'completed'|'missed'|'pending'|'rest'}){const label={completed:'Completed',missed:'Missed',pending:'Pending',rest:'Not scheduled'}[status];return <span className={'status-box '+status} role="img" aria-label={label} title={label}>{status==='missed'&&<span aria-hidden="true">×</span>}</span>;}
export function Picker({label,value,options,onChange,iconPack=false,floating=false}:{label:string;value:string;options:{value:string;name:string;description?:string;image?:string;swatch?:string}[];onChange:(value:string)=>void;iconPack?:boolean;floating?:boolean}){
  const ref=useRef<HTMLDetailsElement>(null),current=options.find(o=>o.value===value)??options[0];
  useEffect(()=>{if(!floating)return;const dismiss=(event:PointerEvent)=>{if(event.target instanceof Node&&!ref.current?.contains(event.target)&&ref.current)ref.current.open=false;};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&ref.current?.open){ref.current.open=false;ref.current.querySelector('summary')?.focus();}};document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);};},[floating]);
  return <details ref={ref} className={'appearance-picker '+(iconPack?'app-icon-picker':'')+(floating?' floating-picker':'')}><summary><span>{label}</span><span className="appearance-current">{current.image&&<img src={current.image} alt="" width={26} height={26}/>} {current.name}</span><Icon name="chevron-down"/></summary><div className="appearance-options" role="group" aria-label={label==='App icon'?'App icon choices':label}>{options.map(o=><button key={o.value} type="button" aria-label={o.name} aria-pressed={value===o.value} onClick={()=>{onChange(o.value);if(ref.current){ref.current.open=false;ref.current.querySelector('summary')?.focus({preventScroll:true});}}}>{o.swatch&&<span className="theme-choice-swatch" style={{background:o.swatch}} aria-hidden="true"/>}{o.image&&<img src={o.image} alt="" width={48} height={48}/>}<span>{o.name}</span>{o.description&&<small>{o.description}</small>}</button>)}</div></details>;
}
export function Switch({label,checked,onChange,children,id,disabled=false}:{label:string;checked:boolean;onChange:(value:boolean)=>void;children?:ReactNode;id?:string;disabled?:boolean}){return <label className="setting-row"><span><span className="setting-label">{label}</span>{children&&<span className="muted preference-help">{children}</span>}</span><input id={id} type="checkbox" className="switch" role="switch" disabled={disabled} checked={checked} onChange={e=>onChange(e.target.checked)}/></label>;}

