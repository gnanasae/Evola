import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { AppState } from './domain';
import { iso, loadState, normalizeState } from './domain';
import { appIcons } from './app-icons.js';
import { themes } from './catalog';
import { useToday } from './hooks';
import { validateState } from './backup.js';
import {dueNotices,deviceNotification,notificationSupport,summarizeNotices} from './notifications';
import {fontChoices,fontScales} from './typography';

interface AppStore {data:AppState;update:Dispatch<SetStateAction<AppState>>;today:Date;dayKey:string;notice:string;message:string;messageSerial:number;announce:(text:string)=>void}
const Context=createContext<AppStore|null>(null);
export function useApp(){const value=useContext(Context);if(!value)throw Error('Missing Evola provider');return value;}
export function AppProvider({children}:{children:ReactNode}){
  const [loaded]=useState(()=>{const result=loadState({getItem:key=>localStorage.getItem(key)});try{const requested=new URLSearchParams(location.search).get('appIcon');if(requested&&Object.hasOwn(appIcons,requested))result.data.settings.appIcon=requested;}catch{/* Ignore invalid install URL. */}return result;});
  const [data,update]=useState(loaded.data),[notice,setNotice]=useState(loaded.notice),[notification,setNotification]=useState({text:'',serial:0});
  const announce=(text:string)=>setNotification(n=>({text,serial:n.serial+1}));
  const first=useRef(true),today=useToday();
  useEffect(()=>{if(first.current){first.current=false;return;}try{const text=JSON.stringify(data);if(localStorage.getItem('evola_v1')!==text)localStorage.setItem('evola_v1',text);}catch{setNotice('Changes could not be saved in this browser. Export a backup before closing.');}},[data]);
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key!=='evola_v1'||!e.newValue)return;try{const parsed:unknown=JSON.parse(e.newValue);if(validateState(parsed))update(normalizeState(parsed));}catch{/* Leave the current routine intact. */}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
  useEffect(()=>{
    const sent=new Set<string>();
    const check=()=>{if(document.visibilityState==='hidden')return;let delivered:string[]=[];try{delivered=JSON.parse(localStorage.getItem('evola-reminder-delivered')??'[]');if(!Array.isArray(delivered))delivered=[];}catch{delivered=[];}
      const items=dueNotices(data,new Date()).filter(item=>!delivered.includes(item.id)&&!sent.has(item.id));if(!items.length)return;items.forEach(i=>sent.add(i.id));
      try{localStorage.setItem('evola-reminder-delivered',JSON.stringify([...delivered.filter(id=>id.startsWith(iso(new Date()))),...items.map(i=>i.id)]));}catch{/* In-memory delivery tracking remains available. */}
      announce(summarizeNotices(items));
      if(notificationSupport()&&Notification.permission==='granted'){const icon=(appIcons[data.settings.appIcon]??appIcons.sprout).path+'/icon-192.png';for(const item of items)void deviceNotification(item.title,item.body,{id:item.id,icon}).catch(()=>{});}
    };check();const timer=setInterval(check,30000);window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);return()=>{clearInterval(timer);window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);};
  },[data]);
  useLayoutEffect(()=>{
    const root=document.documentElement,s=data.settings;
    root.dataset.colorMode=s.colorMode;root.dataset.highlightStyle=s.highlightStyle;root.dataset.cardShape=s.cardShape;root.dataset.cardStyle=s.cardStyle;root.dataset.theme=Object.hasOwn(themes,s.theme)?s.theme:'mint';root.dataset.iconStyle=s.iconStyle;root.dataset.completionStyle=s.completionStyle;root.dataset.strikeStyle=s.strikeStyle;root.dataset.strikeSparkles=String(s.strikeSparkles);root.dataset.appIcon=s.appIcon;
    root.style.setProperty('--strike-width',s.strikeWidth+'px');
    root.dataset.fontStyle=s.fontStyle;root.dataset.fontSize=s.fontSize;
    root.style.setProperty('--font-scale',String(fontScales[s.fontSize]));
    root.style.setProperty('--app-font',fontChoices.find(f=>f.value===s.fontStyle)!.font);
    root.style.setProperty('--flower-width',s.flowerWidth+'px');
    root.style.setProperty('--flower-size',String(s.flowerSize));
    const icon=appIcons[s.appIcon]??appIcons.sprout;
    const revision='?appIcon='+encodeURIComponent(s.appIcon);
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"],link[rel="shortcut icon"]').forEach(link=>{link.href=icon.path+'/icon-32.png'+revision;link.type='image/png';});
    const apple=document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');if(apple)apple.href=icon.path+'/icon-180.png'+revision;
    const manifest=document.querySelector<HTMLLinkElement>('link[rel="manifest"]');if(manifest)manifest.href='manifests/'+s.appIcon+'.webmanifest'+revision;
    const color=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');if(color)color.content=root.dataset.challengeMode==='true'?'#181818':getComputedStyle(root).getPropertyValue('--theme-page').trim();
  },[data.settings]);
  return <Context.Provider value={{data,update,today,dayKey:iso(today),notice,message:notification.text,messageSerial:notification.serial,announce}}>{children}</Context.Provider>;
}
