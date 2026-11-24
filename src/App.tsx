import {StatusToast} from './StatusToast';
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import type { Habit } from './domain';
import { ActivityLibrary, Editor, Home, Manage } from './Activities';
import type { LibrarySession } from './Activities';
const Progress=lazy(()=>import('./Progress').then(module=>({default:module.Progress}))); 
const Settings=lazy(()=>import('./Settings').then(module=>({default:module.Settings}))); 
import { Welcome } from './Welcome';
import { useApp } from './store';
import { useBackSwipe, useSwipe } from './hooks';
import { Icon } from './ui';


type MainPage='home'|'progress'|'settings'|'manage';
type ReturnPage='home'|'manage';
type Route={name:MainPage}|{name:'add';returnTo:ReturnPage}|{name:'editor';returnTo:ReturnPage;fromLibrary:boolean;habit:Habit|null};
export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:Error,info:ErrorInfo){console.error('Evola render failed',error,info.componentStack);}
  render(){return this.state.failed?<main className="app"><section className="card"><h1>Evola needs to reload</h1><p>Your saved routine is still in this browser.</p><button className="btn" onClick={()=>location.reload()}>Reload app</button></section></main>:this.props.children;}
}
export function App(){
  const {notice,message,messageSerial}=useApp(),[route,setRoute]=useState<Route>({name:'home'}),[welcome,setWelcome]=useState<null|{replay:boolean}>(()=>{try{return localStorage.getItem('evola_setup_done_v1')?null:{replay:false};}catch{return null;}}),[library,setLibrary]=useState<LibrarySession>({category:'Wellbeing',selected:new Set()});
  const [progressVisited,setProgressVisited]=useState(false);
  const [settingsEntry,setSettingsEntry]=useState<'main'|'notifications'>('main');
  const [toast,setToast]=useState(''),[settingsCanSwipe,setSettingsCanSwipe]=useState(true);
  useEffect(()=>{if(!message||message==='Home page'||message==='Progress page')return;setToast(message);const timer=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(timer);},[message,messageSerial]);
  const previousWelcome=useRef(!!welcome),pageStage=useRef<HTMLDivElement>(null);

  const pageMotion=useRef<Animation|null>(null),pendingMotion=useRef(0),scrollPositions=useRef({home:0,progress:0,settings:0});


  useEffect(()=>{if(previousWelcome.current&&!welcome&&route.name==='settings')document.getElementById('settingsWelcome')?.focus({preventScroll:true});previousWelcome.current=!!welcome;},[welcome,route.name]);
  const navigate=(next:Route)=>{if(next.name==='progress')setProgressVisited(true);setSettingsEntry('main');const pages=['home','progress','settings'],currentMain=pages.includes(route.name),nextMain=pages.includes(next.name);if(currentMain)scrollPositions.current[route.name as 'home'|'progress'|'settings']=pageStage.current?.scrollTop??0;pendingMotion.current=currentMain&&nextMain&&next.name!==route.name?Math.sign(pages.indexOf(next.name)-pages.indexOf(route.name)):0;setRoute(next);if(!currentMain||!nextMain)window.scrollTo(0,0);};
  const swipeProgress=(dx:number,phase:'move'|'end'|'cancel'|'commit')=>{const el=pageStage.current;if(!el)return;pageMotion.current?.cancel();const allowed=route.name==='home'?dx<0:route.name==='settings'?dx>0:true;if(phase==='commit'&&allowed){el.classList.remove('is-page-swiping');return;}const previous=el.style.transform;el.classList.toggle('is-page-swiping',phase==='move');if(phase==='move'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.style.transform=`translate3d(${Math.max(-96,Math.min(96,dx*(allowed ? .5 : .08)))}px,0,0)`;}else{el.style.transform='';if(previous&&el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pageMotion.current=el.animate([{transform:previous},{transform:'translate3d(0,0,0)'}],{duration:140,easing:'cubic-bezier(.2,.8,.2,1)'});}};
  useLayoutEffect(()=>{const el=pageStage.current;if(!el)return;pageMotion.current?.cancel();el.style.transform='';el.classList.remove('is-page-swiping');el.scrollTop=route.name==='home'||route.name==='progress'||route.name==='settings'?scrollPositions.current[route.name]:0;const direction=pendingMotion.current;pendingMotion.current=0;if(direction&&el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pageMotion.current=el.animate([{transform:`translate3d(${direction*32}px,0,0)`,opacity:.96},{transform:'translate3d(0,0,0)',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.8,.2,1)'});},[route.name]);
  useEffect(()=>()=>{pageMotion.current?.cancel();},[]);
  useLayoutEffect(()=>{document.documentElement.dataset.screen=route.name==='editor'?'edit':route.name==='home'||route.name==='progress'?'list':route.name;},[route.name]);
  useEffect(()=>{if(route.name==='home'||route.name==='progress')document.title='Evola · Small steps. Better every day.';else document.title=(route.name==='settings'?'Settings':route.name==='manage'?'Manage activities':'Add / edit activity')+' · Evola';},[route.name]);
  useSwipe(!welcome&&(route.name==='home'||route.name==='progress'||(route.name==='settings'&&settingsCanSwipe)),d=>{const pages=['home','progress','settings'] as const,index=pages.indexOf(route.name as typeof pages[number]),next=pages[index+d];if(next)navigate({name:next});},'.page-stage',swipeProgress);
  useBackSwipe(!welcome&&['manage','add','editor'].includes(route.name),()=>{if(route.name==='manage')navigate({name:'settings'});else if(route.name==='add')navigate({name:route.returnTo});else if(route.name==='editor')navigate(route.fromLibrary?{name:'add',returnTo:route.returnTo}:{name:route.returnTo});},route.name==='add');
  const startAdd=(returnTo:ReturnPage)=>{setLibrary({category:'Wellbeing',selected:new Set()});navigate({name:'add',returnTo});};
  return <>{welcome&&<Welcome replay={welcome.replay} onClose={added=>{setWelcome(null);if(added||!welcome.replay)navigate({name:'home'});}}/>}<main className="app" inert={!!welcome}><div id="app-fixed-header" className="app-fixed-header"/><div className={'page-stage'+(route.name==='home'?' home-scroll-stage':'')} ref={pageStage}><div id="view" role="region" aria-label="Page content">{notice&&<div className="insight" role="status">{notice}</div>}{route.name==='home'&&<Home onSettings={()=>navigate({name:'settings'})} onEdit={habit=>navigate({name:'editor',habit,returnTo:'home',fromLibrary:false})} onAdd={()=>startAdd('home')}/>}{progressVisited&&<div hidden={route.name!=='progress'}><Suspense fallback={<p className="page-loading" role="status">Loading progress…</p>}><Progress active={route.name==='progress'} onSettings={()=>navigate({name:'settings'})}/></Suspense></div>}{route.name==='manage'&&<Manage backLabel="Back to Settings" onBack={()=>navigate({name:'settings'})} onAdd={()=>startAdd('manage')} onEdit={habit=>navigate({name:'editor',habit,returnTo:'manage',fromLibrary:false})}/>} {route.name==='add'&&<ActivityLibrary backLabel={route.returnTo==='manage'?'Back to Manage activities':'Back to Home'} session={library} onSession={setLibrary} onBack={()=>navigate({name:route.returnTo})} onOwn={()=>navigate({name:'editor',habit:null,returnTo:route.returnTo,fromLibrary:true})} onDone={()=>navigate({name:route.returnTo})}/>} {route.name==='editor'&&<Editor key={route.habit?.id??'new'} habit={route.habit} backLabel={route.fromLibrary?'Back to Add activity':route.returnTo==='manage'?'Back to Manage activities':'Back to Home'} onBack={()=>navigate(route.fromLibrary?{name:'add',returnTo:route.returnTo}:{name:route.returnTo})} onDone={()=>navigate({name:route.returnTo})}/>} {route.name==='settings'&&<Suspense fallback={<p className="page-loading" role="status">Loading settings…</p>}><Settings key={settingsEntry} initialPage={settingsEntry} onMainChange={setSettingsCanSwipe} onBack={()=>navigate({name:'home'})} onWelcome={()=>setWelcome({replay:true})}/></Suspense>}</div></div><nav className="app-navigation bottom-navigation liquid-navigation" aria-label="Main navigation"><div className="navinner" id="nav" style={{backdropFilter:"var(--liquid-backdrop, blur(22px) saturate(135%))",WebkitBackdropFilter:"var(--liquid-backdrop, blur(22px) saturate(135%))"}} data-active={route.name==='home'?'home':route.name==='progress'?'progress':'none'}><span className="liquid-tab-indicator" aria-hidden="true"/><button type="button" className={'nav '+(route.name==='home'?'active':'')} aria-label="Home" aria-current={route.name==='home'?'page':undefined} onClick={()=>navigate({name:'home'})}><Icon name="house"/><span className="nav-label">Home</span></button><button type="button" className={'nav '+(route.name==='progress'?'active':'')} aria-label="Progress" aria-current={route.name==='progress'?'page':undefined} onClick={()=>navigate({name:'progress'})}><Icon name="chart-spline"/><span className="nav-label">Progress</span></button></div></nav>{toast&&<StatusToast key={messageSerial} message={toast} onDismiss={()=>setToast('')}/>}<p id="app-status" className="sr-only" role="status">{message}</p></main></>;
}


