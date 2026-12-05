import type {AppState} from './domain';
import {iso,scheduled,stats} from './domain';
export interface ReminderNotice {id:string;title:string;body:string}
export function summarizeNotices(items:ReminderNotice[]){
 if(!items.length)return '';
 if(items.length===1)return items[0].id.includes(':habit:')?`${items[0].title}: ${items[0].body}`:items[0].body;
 const titles=items.slice(0,3).map(item=>item.title).join(', ');
 return `${items.length} reminders: ${titles}${items.length>3?` and ${items.length-3} more`:''}.`;
}
export function dueNotices(data:AppState,now:Date):ReminderNotice[]{
 const key=iso(now),minutes=now.getHours()*60+now.getMinutes(),due=(time:string)=>{const [h,m]=time.split(':').map(Number),delta=minutes-h*60-m;return delta>=0&&delta<15;},items:ReminderNotice[]=[];
 const remaining=data.habits.filter(h=>scheduled(h,now)&&!data.records[key]?.[h.id]);
 if(data.settings.reminders&&remaining.length&&due(data.settings.reminderTime))items.push({id:key+':daily',title:'Daily reminder',body:`${remaining.length} ${remaining.length===1?'activity':'activities'} left today.`});
 if(data.settings.reminders)for(const h of remaining)if(h.reminder){const [hour,minute]=(h.time??'07:00').split(':').map(Number),delta=minutes-hour*60-minute,interval=h.reminderInterval??0;if(interval>0&&delta>=0){const slot=Math.floor(delta/interval);if(delta%interval<Math.min(2,interval))items.push({id:key+':habit:'+h.id+':'+slot,title:h.name,body:'Time for your activity.'});}else if(!interval&&due(h.time??'07:00'))items.push({id:key+':habit:'+h.id,title:h.name,body:'Time for your activity.'});}
 if(data.settings.summary&&due(data.settings.summaryTime)){const s=stats(data,now);if(s.total)items.push({id:key+':summary',title:'Daily recap',body:`${s.done} of ${s.total} completed.`});}
 return items;
}
export function notificationSupport(){return typeof window!=='undefined'&&window.isSecureContext&&'Notification' in window&&'serviceWorker' in navigator;}
export async function deviceNotification(title:string,body:string,options:{id?:string;icon?:string}={}){
 if(!notificationSupport()||Notification.permission!=='granted')throw Error('Device notifications are not enabled.');
 const registration=await navigator.serviceWorker.register('/notification-worker.js',{scope:'/'});
 // Wait for this registration to activate rather than an unrelated worker.
 if(!registration.active)await new Promise<void>((resolve,reject)=>{const worker=registration.installing??registration.waiting;if(!worker){reject(Error('Notification service is unavailable.'));return;}const cleanup=()=>{clearTimeout(timer);worker.removeEventListener('statechange',check);};const timer=setTimeout(()=>{cleanup();reject(Error('Notification service took too long. Try again.'));},10000);const check=()=>{if(worker.state==='activated'){cleanup();resolve();}else if(worker.state==='redundant'){cleanup();reject(Error('Notification service could not start.'));}};worker.addEventListener('statechange',check);check();});
 await registration.showNotification(title,{body,icon:options.icon??'/app-icons/sprout/icon-192.png',tag:'evola-'+(options.id??title),data:{url:'/'}});
}
