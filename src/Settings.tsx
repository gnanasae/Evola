import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Settings as Preferences } from './domain';
import { normalizeState } from './domain';
import { appIcons } from './app-icons.js';
import { exportBackup, readBackup } from './backup.js';
import { themes } from './catalog';
import { useApp } from './store';
import { Icon, PageHeader, Picker, Switch } from './ui';

function Group({title,children}:{title:string;children:ReactNode}){return <section className="settings-group" aria-label={title}><h2>{title}</h2>{children}</section>;}
function Disclosure({title,value,children}:{title:string;value?:string;children:ReactNode}){return <details className="settings-disclosure"><summary><span>{title}</span>{value&&<span className="settings-value">{value}</span>}<Icon name="chevron-down"/></summary><div className="settings-disclosure-body">{children}</div></details>;}
export function Settings({onBack,onWelcome,onManage}:{onBack:()=>void;onWelcome:()=>void;onManage:()=>void}){
  const {data,update,announce}=useApp(),s=data.settings;
  const [reset,setReset]=useState(false),[backupMessage,setBackupMessage]=useState(''),file=useRef<HTMLInputElement>(null);
  const change=<K extends keyof Preferences>(key:K,value:Preferences[K])=>update(d=>({...d,settings:{...d.settings,[key]:value}}));
  return <section className="card settings-card settings-minimal"><PageHeader title="App Setting" onBack={onBack}/>
    <Group title="Appearance">
      <Picker label="Theme" value={s.theme} options={Object.entries(themes).map(([value,name])=>({value,name}))} onChange={value=>change('theme',value)}/>
      <Picker label="App icon" iconPack value={s.appIcon} options={Object.entries(appIcons).map(([value,icon])=>({value,name:icon.name,image:icon.path+'/icon-192.png'}))} onChange={value=>change('appIcon',value)}/>
      <Picker label="Icon style" value={s.iconStyle} options={[{value:'outline',name:'Clean outline'},{value:'duotone',name:'Soft duotone'}]} onChange={value=>change('iconStyle',value==='outline'?'outline':'duotone')}/>
      <Picker label="Completion" value={s.completionStyle} options={[{value:'strike',name:'Strike'},{value:'fill',name:'Fill & tick'}]} onChange={value=>change('completionStyle',value==='fill'?'fill':'strike')}/>
      {s.completionStyle==='strike'&&<><Picker label="Strike style" value={s.strikeStyle} options={[{value:'simple',name:'Simple'},{value:'adaptive',name:'Fire 2.0'}]} onChange={value=>change('strikeStyle',value==='adaptive'?'adaptive':'simple')}/>
      {s.strikeStyle==='adaptive'&&<Disclosure title="Fire effects" value={`${s.strikeWidth} px · Sparks ${s.strikeSparkles?'on':'off'}`}><div className="adaptive-options"><label htmlFor="strikeWidth" className="setting-row"><span>Line width</span><output>{s.strikeWidth} px</output></label><input id="strikeWidth" type="range" min={1} max={5} step={.5} value={s.strikeWidth} aria-label="Adaptive strike line width" onChange={e=>change('strikeWidth',Number(e.target.value))}/><Switch label="Sparks" checked={s.strikeSparkles} onChange={v=>change('strikeSparkles',v)}/><div className="strike-sample" aria-hidden="true"><span className="label">Activity completed</span></div></div></Disclosure>}</>}
    </Group>
    <Group title="Routine">
      <Picker label="Start of week" value={s.weekStart} options={[{value:'monday',name:'Monday'},{value:'sunday',name:'Sunday'}]} onChange={v=>change('weekStart',v==='sunday'?'sunday':'monday')}/>
      <Picker label="Time format" value={s.timeFormat} options={[{value:'12',name:'12-hour'},{value:'24',name:'24-hour'}]} onChange={v=>change('timeFormat',v==='24'?'24':'12')}/>
      <button type="button" className="settings-link" onClick={onManage}><span>Manage activities</span><span className="settings-value">{data.habits.length}</span><Icon name="chevron-down"/></button>
      <Disclosure title="Notifications" value="Not available yet"><p className="settings-note">These preferences are saved. Notifications are not sent yet.</p><Switch label="Daily reminders" checked={s.reminders} onChange={v=>change('reminders',v)}/><Switch label="Daily summary" checked={s.summary} onChange={v=>change('summary',v)}/></Disclosure>
    </Group>
    <Group title="Data & app">
      <Disclosure title="Backup" value="Import / Export"><p className="settings-note">Your routine is stored in this browser. Export a backup to keep a copy or move it to another device.</p><div className="settings-backup-actions"><button type="button" className="btn outline" onClick={()=>exportBackup(data)}>Export backup</button><button type="button" className="btn outline" onClick={()=>file.current?.click()}>Import backup</button></div>{backupMessage&&<p className="settings-note" role="status">{backupMessage}</p>}</Disclosure>
      <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Import activity backup" onChange={async e=>{const chosen=e.target.files?.[0];e.target.value='';if(!chosen)return;try{const next=normalizeState(await readBackup(chosen));if(!window.confirm('Replace the activities and progress in this browser with this backup?'))return;update(next);setBackupMessage('Backup imported.');announce('Backup imported.');}catch(error){setBackupMessage(error instanceof Error?error.message:'Backup could not be imported.');}}}/>
      <button type="button" id="settingsWelcome" className="settings-link" onClick={onWelcome}><span>View welcome</span><Icon name="chevron-down"/></button>
      <Disclosure title="About Evola"><p className="settings-note">Small steps. Better every day.</p><p className="settings-note">Build your routine and track consistency. Activities and history are stored on this device’s browser.</p></Disclosure>
      <button type="button" className="settings-link settings-reset" aria-expanded={reset} aria-controls="settings-reset-confirmation" onClick={()=>setReset(v=>!v)}><span>Reset progress</span><Icon name="chevron-down"/></button>
      {reset&&<div className="settings-reset-confirmation" id="settings-reset-confirmation"><p>This clears recorded completions. Your activities stay.</p><div className="settings-backup-actions"><button type="button" className="btn outline" onClick={()=>setReset(false)}>Cancel</button><button type="button" className="btn" onClick={()=>{update(d=>({...d,records:{}}));setReset(false);announce('Progress reset.');}}>Confirm reset</button></div></div>}
    </Group><p className="settings-storage-note">Saved on this device</p>
  </section>;
}
