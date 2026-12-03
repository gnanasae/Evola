import {useEffect, useRef, useState} from 'react';

type Props={value:string;format:'12'|'24';label:string;className:string;valueClassName:string;onChange:(value:string)=>void};
const pad=(value:number)=>String(value).padStart(2,'0');
export function pickerTimeValue(hour:number,minute:number,period:'AM'|'PM',format:'12'|'24'){const h=format==='24'?hour:hour%12+(period==='PM'?12:0);return `${pad(h)}:${pad(minute)}`;}
export function TimePickerRow({value,format,label,className,valueClassName,onChange}:Props){
 const [open,setOpen]=useState(false),[hour,setHour]=useState(0),[minute,setMinute]=useState(0),[period,setPeriod]=useState<'AM'|'PM'>('AM');
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const currentHour=Number(value.slice(0,2)),display=format==='24'?value:`${currentHour%12||12}:${value.slice(3)} ${currentHour<12?'AM':'PM'}`;
 const begin=()=>{const h=Number(value.slice(0,2));setHour(format==='24'?h:h%12||12);setMinute(Number(value.slice(3)));setPeriod(h<12?'AM':'PM');setOpen(true);};
 useEffect(()=>{if(!open)return;dialog.current?.showModal();return()=>{dialog.current?.close();trigger.current?.focus({preventScroll:true});};},[open]);
 const save=()=>{onChange(pickerTimeValue(hour,minute,period,format));setOpen(false);};
 return <><button ref={trigger} type="button" className={className} aria-label={`${label}, ${display}`} onClick={begin}><span>Time</span><span className={valueClassName}>{display}</span></button>{open&&<dialog ref={dialog} className="evola-confirm time-dialog" aria-labelledby="time-dialog-title" onCancel={e=>{e.preventDefault();setOpen(false);}}><h2 id="time-dialog-title">{label}</h2><div className="time-dialog-fields"><label>Hour<select aria-label="Hour" value={hour} onChange={e=>setHour(Number(e.target.value))}>{Array.from({length:format==='24'?24:12},(_,i)=>format==='24'?i:i+1).map(h=><option key={h} value={h}>{pad(h)}</option>)}</select></label><span aria-hidden="true">:</span><label>Minute<select aria-label="Minute" value={minute} onChange={e=>setMinute(Number(e.target.value))}>{Array.from({length:60},(_,i)=><option key={i} value={i}>{pad(i)}</option>)}</select></label>{format==='12'&&<label>Period<select aria-label="AM or PM" value={period} onChange={e=>setPeriod(e.target.value as 'AM'|'PM')}><option>AM</option><option>PM</option></select></label>}</div><div className="evola-confirm-actions"><button type="button" className="btn outline" onClick={()=>setOpen(false)}>Cancel</button><button type="button" className="btn" onClick={save}>Done</button></div></dialog>}</>;
}
