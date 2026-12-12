import {useEffect,useRef,useState} from 'react';

import type {ReactNode} from 'react';

const KEY='evola-local-lock-v1';

type Lock={salt:number[];hash:number[];kind?:'pin';enabled?:boolean};

function readLock():Lock|null {const text=localStorage.getItem(KEY);if(!text)return null;const v=JSON.parse(text);if(!Array.isArray(v.salt)||v.salt.length!==16||!Array.isArray(v.hash)||v.hash.length!==32)throw Error('Lock data is invalid.');return v;}

export async function derive(password:string,salt:Uint8Array){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:salt as Uint8Array<ArrayBuffer>,iterations:210000,hash:'SHA-256'},key,256));}

export async function verify(password:string,lock:Lock){const actual=await derive(password,new Uint8Array(lock.salt));return actual.reduce((v,b,i)=>v|(b^lock.hash[i]),0)===0;}

export function validPin(value:string){return /^\d{4}$/.test(value);}

function PinForm({mode,onSuccess,onCancel}:{mode:'unlock'|'setup'|'change'|'remove'|'enable'|'migrate';onSuccess:()=>void;onCancel?:()=>void}){
 const [current,setCurrent]=useState(''),[pin,setPin]=useState(''),[confirm,setConfirm]=useState('');
 const [error,setError]=useState<{field:'current'|'pin'|'confirm'|'form';message:string}|null>(null),[busy,setBusy]=useState(false),[caret,setCaret]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),currentInput=useRef<HTMLInputElement>(null),pinInput=useRef<HTMLInputElement>(null),confirmInput=useRef<HTMLInputElement>(null),working=useRef(false);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;dialog.current?.showModal();if(mode==='unlock')currentInput.current?.focus({preventScroll:true});else heading.current?.focus({preventScroll:true});return()=>{dialog.current?.close();if(mode!=='unlock'&&mode!=='migrate'&&previous?.isConnected)previous.focus({preventScroll:true});};},[]);
 const existing=mode==='unlock'||mode==='change'||mode==='remove'||mode==='enable',creating=mode==='setup'||mode==='change'||mode==='migrate';
 const fail=(field:'current'|'pin'|'confirm'|'form',message:string)=>setError({field,message});
 useEffect(()=>{if(!error||busy)return;const input=error.field==='current'?currentInput:error.field==='pin'?pinInput:error.field==='confirm'?confirmInput:null;input?.current?.focus({preventScroll:true});},[error,busy]);
 const submit=async(e:React.FormEvent)=>{
  e.preventDefault();if(working.current)return;setError(null);
  if(existing&&!validPin(current)){fail('current',mode==='unlock'?'Enter your 4-digit PIN.':'Enter your current 4-digit PIN.');return;}
  if(creating&&!validPin(pin)){fail('pin','Enter a 4-digit PIN.');return;}
  if(creating&&pin!==confirm){fail('confirm','PINs do not match.');return;}
  working.current=true;setBusy(true);
  try{
   if(!crypto?.subtle)throw Error();
   if(existing){const lock=readLock();if(!lock||!await verify(current,lock)){setCurrent('');setCaret(0);fail('current','Incorrect PIN. Try again.');return;}if(mode==='remove'||mode==='enable'){if(lock.kind!=='pin'||(mode==='enable'&&lock.enabled!==false)||(mode==='remove'&&lock.enabled===false))throw Error();localStorage.setItem(KEY,JSON.stringify({...lock,enabled:mode==='enable'}));}}
   if(creating){const salt=crypto.getRandomValues(new Uint8Array(16)),hash=await derive(pin,salt);localStorage.setItem(KEY,JSON.stringify({kind:'pin',salt:Array.from(salt),hash:Array.from(hash)}));}
   onSuccess();
  }catch{fail('form','Unable to access the lock on this device. Try again.');}
  finally{working.current=false;setBusy(false);}
 };
 const title=mode==='unlock'?'Unlock Evola':mode==='remove'?'Turn off PIN':mode==='enable'?'Turn on PIN':mode==='change'?'Change PIN':'Set app PIN';
 const inputProps=(field:'current'|'pin'|'confirm')=>({type:'password' as const,inputMode:'numeric' as const,pattern:'[0-9]{4}',maxLength:4,autoComplete:'off',required:true,disabled:busy,'aria-invalid':error?.field===field||undefined,'aria-describedby':error?.field===field?'lock-error':undefined});
 const digits=(value:string)=>value.replace(/\D/g,'').slice(0,4);
 const cancel=()=>{if(!working.current)onCancel?.();};
 if(mode==='unlock')return <dialog ref={dialog} className="evola-unlock-screen" aria-labelledby="lock-title" aria-describedby="lock-description" onCancel={e=>e.preventDefault()}><form className="unlock-content" onSubmit={submit} aria-busy={busy}>
  <h1 id="lock-title" ref={heading} tabIndex={-1}>Unlock Evola</h1><p id="lock-description">Enter your 4-digit PIN</p>
  <label className="unlock-entry" htmlFor="lock-current"><span className="unlock-dots" aria-hidden="true">{[0,1,2,3].map(i=><span key={i} className={i<current.length?'filled'+(i===caret?' caret-before':''):i===caret?'next':''}/>)}<span className={'unlock-end-caret'+(caret===4?' active':'')}/></span><input {...inputProps('current')} ref={currentInput} id="lock-current" aria-label="PIN" value={current} onChange={e=>{const input=e.target,value=input.value,next=digits(value),at=input.selectionStart,position=typeof at==='number'?digits(value.slice(0,at)).length:next.length;if(value!==next){input.value=next;input.setSelectionRange?.(position,position);}setCurrent(next);setCaret(position);setError(null);}} onSelect={e=>{const input=e.currentTarget;setCaret(input.selectionDirection==='backward'?(input.selectionStart??input.value.length):(input.selectionEnd??input.value.length));}}/></label>
  {error&&<p id="lock-error" className="unlock-error" role="alert">{error.message}</p>}
  <button type="submit" className="unlock-submit" disabled={busy}>{busy?'Please wait…':'Unlock'}</button>
 </form></dialog>;
 return <dialog ref={dialog} className="evola-confirm app-lock-dialog" aria-labelledby="lock-title" aria-describedby="lock-description" onCancel={e=>{e.preventDefault();cancel();}}><form onSubmit={submit} aria-busy={busy}>
  <header className="lock-header"><h2 id="lock-title" ref={heading} tabIndex={-1}>{title}</h2><p id="lock-description">{mode==='migrate'?'Your password was verified. Set a PIN for this device.':mode==='remove'?'Enter your PIN to turn off app lock. You can use it again later.':mode==='enable'?'Enter your existing PIN to turn app lock on.':mode==='change'?'Enter your current PIN and choose a new one.':'Your PIN applies only to this browser on this device.'}</p></header>
  <div className="lock-fields">
   {existing&&<div className="lock-field"><label htmlFor="lock-current">Current PIN</label><input {...inputProps('current')} ref={currentInput} id="lock-current" value={current} onChange={e=>{setCurrent(digits(e.target.value));setError(null);}}/></div>}
   {creating&&<><div className="lock-field"><label htmlFor="lock-pin">{mode==='change'?'New PIN':'PIN'}</label><input {...inputProps('pin')} ref={pinInput} id="lock-pin" value={pin} onChange={e=>{setPin(digits(e.target.value));setError(null);}}/></div><div className="lock-field"><label htmlFor="lock-confirm">Confirm PIN</label><input {...inputProps('confirm')} ref={confirmInput} id="lock-confirm" value={confirm} onChange={e=>{setConfirm(digits(e.target.value));setError(null);}}/></div></>}
  </div>
  {error&&<p id="lock-error" className="lock-error" role="alert">{error.message}</p>}
  <div className="evola-confirm-actions lock-actions">{onCancel&&<button type="button" className="btn outline" disabled={busy} onClick={cancel}>Cancel</button>}<button type="submit" className="btn" disabled={busy}>{busy?'Please wait…':mode==='remove'?'Turn off':mode==='enable'?'Turn on':'Save PIN'}</button></div>
 </form></dialog>;
}

function LegacyUnlock({onSuccess}:{onSuccess:()=>void}){
 const [password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const ref=useRef<HTMLDialogElement>(null),passwordInput=useRef<HTMLInputElement>(null),working=useRef(false);
 useEffect(()=>{ref.current?.showModal();return()=>ref.current?.close();},[]);
 useEffect(()=>{if(error&&!busy)passwordInput.current?.focus({preventScroll:true});},[error,busy]);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(working.current)return;working.current=true;setError('');setBusy(true);try{const lock=readLock();if(lock&&await verify(password,lock))onSuccess();else setError('Incorrect password. Try again.');}catch{setError('Unable to access the lock on this device. Try again.');}finally{working.current=false;setBusy(false);}};
 return <dialog ref={ref} className="evola-confirm app-lock-dialog" aria-labelledby="legacy-lock-title" aria-describedby="legacy-lock-description" onCancel={e=>e.preventDefault()}><form onSubmit={submit} aria-busy={busy}>
  <header className="lock-header"><h2 id="legacy-lock-title">Unlock Evola</h2><p id="legacy-lock-description">Enter your current password to set a PIN.</p></header>
  <div className="lock-fields"><div className="lock-field"><label htmlFor="legacy-password">Password</label><input ref={passwordInput} id="legacy-password" type="password" autoComplete="current-password" autoFocus required disabled={busy} value={password} aria-invalid={error?true:undefined} aria-describedby={error?'legacy-lock-error':undefined} onChange={e=>{setPassword(e.target.value);setError('');}}/></div></div>
  {error&&<p id="legacy-lock-error" className="lock-error" role="alert">{error}</p>}
  <div className="evola-confirm-actions lock-actions"><button type="submit" className="btn" disabled={busy}>{busy?'Please wait…':'Continue'}</button></div>
 </form></dialog>;
}

function lockStage(): 'unlocked'|'pin'|'legacy'{try{const lock=readLock();return !lock||(lock.kind==='pin'&&lock.enabled===false)?'unlocked':lock.kind==='pin'?'pin':'legacy';}catch{return 'legacy';}}
export function AppLock({children}:{children:ReactNode}){
 const [stage,setStage]=useState<'unlocked'|'pin'|'legacy'|'migrate'>(lockStage),stageRef=useRef(stage),hasOpened=useRef(stage==='unlocked');
 stageRef.current=stage;if(stage==='unlocked')hasOpened.current=true;
 useEffect(()=>{
  const lockOnLeave=()=>{if(stageRef.current!=='unlocked')return;const next=lockStage();if(next!=='unlocked')setStage(next);};
  const visibility=()=>{if(document.visibilityState==='hidden')lockOnLeave();};
  const pageShow=(event:PageTransitionEvent)=>{if(event.persisted)lockOnLeave();};
  document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',lockOnLeave);window.addEventListener('pageshow',pageShow);
  return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',lockOnLeave);window.removeEventListener('pageshow',pageShow);};
 },[]);
 return <>{hasOpened.current&&<div hidden={stage!=='unlocked'} inert={stage!=='unlocked'} style={stage==='unlocked'?{display:'contents'}:undefined}>{children}</div>}{stage==='legacy'?<LegacyUnlock onSuccess={()=>setStage('migrate')}/>:stage==='pin'||stage==='migrate'?<PinForm mode={stage==='migrate'?'migrate':'unlock'} onSuccess={()=>setStage('unlocked')}/>:null}</>;
}

function PinOptions({onChoose,onClose}:{onChoose:(mode:'change'|'remove')=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),transitioning=useRef(false);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;dialog.current?.showModal();heading.current?.focus({preventScroll:true});return()=>{dialog.current?.close();if(!transitioning.current&&previous?.isConnected)previous.focus({preventScroll:true});};},[]);
 const choose=(mode:'change'|'remove')=>{transitioning.current=true;onChoose(mode);};
 return <dialog ref={dialog} className="evola-confirm pin-options" aria-labelledby="pin-options-title" onCancel={e=>{e.preventDefault();onClose();}}><div className="pin-options-header"><h2 id="pin-options-title" ref={heading} tabIndex={-1}>App PIN</h2><span>On</span></div><p>Protect Evola on this device.</p><div className="pin-options-list"><button type="button" onClick={()=>choose('change')}>Change PIN <span aria-hidden="true">›</span></button><button type="button" onClick={()=>choose('remove')}>Turn off PIN <span aria-hidden="true">›</span></button></div><button type="button" className="pin-options-close" onClick={onClose}>Cancel</button></dialog>;
}
export function LockSettings(){const [enabled,setEnabled]=useState(()=>{try{const lock=readLock();return !!lock&&!(lock.kind==='pin'&&lock.enabled===false);}catch{return true;}}),[mode,setMode]=useState<'options'|'setup'|'change'|'remove'|'enable'|null>(null);const trigger=useRef<HTMLButtonElement>(null),opened=useRef(false);useEffect(()=>{if(!mode&&opened.current){trigger.current?.focus({preventScroll:true});opened.current=false;}},[mode]);return <><button ref={trigger} type="button" className="settings-link" onClick={()=>{opened.current=true;if(enabled){setMode('options');return;}try{const lock=readLock();setMode(lock?.kind==='pin'&&lock.enabled===false?'enable':'setup');}catch{setMode('setup');}}}><span className="settings-row-label">App PIN</span><span className="settings-link-value">{enabled?'On':'Off'}</span><span className="svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></span></button>{mode==='options'?<PinOptions onChoose={setMode} onClose={()=>setMode(null)}/>:mode&&<PinForm key={mode} mode={mode} onCancel={()=>setMode(null)} onSuccess={()=>{setEnabled(mode!=='remove');setMode(null);}}/>}</>;}
