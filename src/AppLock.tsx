import {useEffect,useRef,useState} from 'react';

import type {ReactNode} from 'react';

const KEY='evola-local-lock-v1';

type Lock={salt:number[];hash:number[];kind?:'pin'};

function readLock():Lock|null {const text=localStorage.getItem(KEY);if(!text)return null;const v=JSON.parse(text);if(!Array.isArray(v.salt)||v.salt.length!==16||!Array.isArray(v.hash)||v.hash.length!==32)throw Error('Lock data is invalid.');return v;}

export async function derive(password:string,salt:Uint8Array){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:salt as Uint8Array<ArrayBuffer>,iterations:210000,hash:'SHA-256'},key,256));}

export async function verify(password:string,lock:Lock){const actual=await derive(password,new Uint8Array(lock.salt));return actual.reduce((v,b,i)=>v|(b^lock.hash[i]),0)===0;}

export function validPin(value:string){return /^\d{4}$/.test(value);}

function PinForm({mode,onSuccess,onCancel}:{mode:'unlock'|'setup'|'change'|'remove'|'migrate';onSuccess:()=>void;onCancel?:()=>void}){

 const [current,setCurrent]=useState(''),[pin,setPin]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const dialog=useRef<HTMLDialogElement>(null);

 useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close();},[]);

 const existing=mode==='unlock'||mode==='change'||mode==='remove',creating=mode==='setup'||mode==='change'||mode==='migrate';

 const submit=async(e:React.FormEvent)=>{e.preventDefault();setError('');if(creating&&(!validPin(pin)||pin!==confirm)){setError(!validPin(pin)?'Enter a 4-digit PIN.':'PINs do not match.');return;}setBusy(true);try{if(!crypto?.subtle)throw Error();if(existing){const lock=readLock();if(!lock||!await verify(current,lock)){setError('Incorrect PIN.');return;}if(mode==='remove')localStorage.removeItem(KEY);}if(creating){const salt=crypto.getRandomValues(new Uint8Array(16)),hash=await derive(pin,salt);localStorage.setItem(KEY,JSON.stringify({kind:'pin',salt:Array.from(salt),hash:Array.from(hash)}));}onSuccess();}catch{setError('Unable to access the lock on this device.');}finally{setBusy(false);}};

 const title=mode==='unlock'?'Unlock Evola':mode==='remove'?'Remove app PIN':mode==='change'?'Change app PIN':'Set app PIN';

 return <dialog ref={dialog} className="evola-confirm app-lock-dialog" aria-labelledby="lock-title" onCancel={e=>{e.preventDefault();onCancel?.();}}><form onSubmit={submit}><h2 id="lock-title">{title}</h2><p>{mode==='unlock'?'Enter your 4-digit PIN.':mode==='migrate'?'Your password was verified. Set a PIN for this device.':'Your PIN applies only to this browser on this device.'}</p>{existing&&<><label htmlFor="lock-current">{mode==='unlock'?'PIN':'Current PIN'}</label><input id="lock-current" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" autoFocus required value={current} onChange={e=>setCurrent(e.target.value.replace(/\D/g,'').slice(0,4))}/></>}{creating&&<><label htmlFor="lock-pin">{mode==='change'?'New PIN':'PIN'}</label><input id="lock-pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" autoFocus={!existing} required value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,4))}/><label htmlFor="lock-confirm">Confirm PIN</label><input id="lock-confirm" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" required value={confirm} onChange={e=>setConfirm(e.target.value.replace(/\D/g,'').slice(0,4))}/></>}{error&&<p role="alert">{error}</p>}<div className="evola-confirm-actions">{onCancel&&<button type="button" className="btn outline" onClick={onCancel}>Cancel</button>}<button className="btn" disabled={busy}>{busy?'Please wait…':mode==='unlock'?'Unlock':mode==='remove'?'Remove':'Save PIN'}</button></div></form></dialog>;

}

function LegacyUnlock({onSuccess}:{onSuccess:()=>void}){const [password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{ref.current?.showModal();return()=>ref.current?.close();},[]);return <dialog ref={ref} className="evola-confirm app-lock-dialog" aria-labelledby="legacy-lock-title" onCancel={e=>e.preventDefault()}><form onSubmit={async e=>{e.preventDefault();setBusy(true);try{const lock=readLock();if(lock&&await verify(password,lock))onSuccess();else setError('Incorrect password.');}catch{setError('Unable to access the lock on this device.');}finally{setBusy(false);}}}><h2 id="legacy-lock-title">Unlock Evola</h2><p>Enter your current password to set a PIN.</p><label htmlFor="legacy-password">Password</label><input id="legacy-password" type="password" autoComplete="current-password" autoFocus required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p role="alert">{error}</p>}<div className="evola-confirm-actions"><button className="btn" disabled={busy}>Continue</button></div></form></dialog>;}

export function AppLock({children}:{children:ReactNode}){const [stage,setStage]=useState<'unlocked'|'pin'|'legacy'|'migrate'>(()=>{try{const lock=readLock();return !lock?'unlocked':lock.kind==='pin'?'pin':'legacy';}catch{return 'legacy';}});return stage==='unlocked'?<>{children}</>:stage==='legacy'?<LegacyUnlock onSuccess={()=>setStage('migrate')}/>:<PinForm mode={stage==='migrate'?'migrate':'unlock'} onSuccess={()=>setStage('unlocked')}/>;}

function PinOptions({onChoose,onClose}:{onChoose:(mode:'change'|'remove')=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;dialog.current?.showModal();return()=>{dialog.current?.close();previous?.focus?.({preventScroll:true});};},[]);
 return <dialog ref={dialog} className="evola-confirm pin-options" aria-labelledby="pin-options-title" onCancel={e=>{e.preventDefault();onClose();}}><div className="pin-options-header"><h2 id="pin-options-title">App PIN</h2><span>On</span></div><p>Protect Evola on this device.</p><div className="pin-options-list"><button type="button" onClick={()=>onChoose('change')}>Change PIN <span aria-hidden="true">›</span></button><button type="button" onClick={()=>onChoose('remove')}>Turn off PIN <span aria-hidden="true">›</span></button></div><button type="button" className="pin-options-close" onClick={onClose}>Cancel</button></dialog>;
}
export function LockSettings(){const [enabled,setEnabled]=useState(()=>{try{return !!readLock();}catch{return true;}}),[mode,setMode]=useState<'options'|'setup'|'change'|'remove'|null>(null);return <><button type="button" className="settings-link" onClick={()=>setMode(enabled?'options':'setup')}><span className="settings-row-label">App PIN</span><span className="settings-link-value">{enabled?'On':'Off'}</span><span className="svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></span></button>{mode==='options'?<PinOptions onChoose={setMode} onClose={()=>setMode(null)}/>:mode&&<PinForm key={mode} mode={mode} onCancel={()=>setMode(null)} onSuccess={()=>{setEnabled(mode!=='remove');setMode(null);}}/>}</>;}
