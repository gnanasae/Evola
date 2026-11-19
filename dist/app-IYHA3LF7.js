var Q=t=>{if(typeof t!="string"||!/^\d{4}-\d{2}-\d{2}$/.test(t))return!1;let e=new Date(`${t}T12:00:00Z`);return Number.isFinite(e.getTime())&&e.getUTCFullYear()===Number(t.slice(0,4))&&e.getUTCMonth()+1===Number(t.slice(5,7))&&e.getUTCDate()===Number(t.slice(8,10))},W=t=>t!==null&&typeof t=="object"&&!Array.isArray(t),_e=t=>Array.isArray(t)&&t.length===7&&t.every(e=>[0,1,!1,!0].includes(e)),Ue=t=>t===void 0||Array.isArray(t)&&t.every(Q),Me=t=>W(t)&&_e(t.days)&&typeof t.paused=="boolean"&&Ue(t.skips);function ve(t){return W(t)&&W(t.records)&&W(t.settings)&&Array.isArray(t.habits)&&t.habits.every(e=>Me(e)&&Number.isSafeInteger(e.id)&&e.id>0&&typeof e.name=="string"&&e.name.trim().length>0&&typeof e.icon=="string"&&(e.created===void 0||Q(e.created))&&(e.time===void 0||/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time))&&(e.reminder===void 0||typeof e.reminder=="boolean")&&(e.scheduleHistory===void 0||Array.isArray(e.scheduleHistory)&&e.scheduleHistory.every(n=>Me(n)&&Q(n.effective))))&&new Set(t.habits.map(e=>e.id)).size===t.habits.length&&Object.entries(t.records).every(([e,n])=>Q(e)&&W(n)&&Object.entries(n).every(([a,s])=>/^[1-9]\d*$/.test(a)&&Number.isSafeInteger(Number(a))&&typeof s=="boolean"))}async function Se(t){if(t.size>2e7)throw new Error("This backup is too large.");let e;try{e=JSON.parse(await t.text())}catch{throw new Error("Choose a valid Evola JSON backup.")}let n=e?.format==="evola"&&e.version===1?e.data:e;if(!ve(n))throw new Error("This file does not contain a supported Evola backup.");return n}function Ce(t){let e=new Blob([JSON.stringify({format:"evola",version:1,data:t},null,2)],{type:"application/json"}),n=URL.createObjectURL(e),a=document.createElement("a");a.href=n,a.download="evola-backup.json",a.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}var v=t=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("-"),Le=()=>{let t=new Date;return t.setHours(12,0,0,0),t},u=Le(),d=v(u),me={reminders:!0,summary:!1,weekStart:"monday",timeFormat:"12",strikeStyle:"simple",iconStyle:"duotone",strikeWidth:2,strikeSparkles:!1},Je=[["Drink water · 3L","💧"],["Morning walk","🚶"],["Read 10 pages","📖"],["Meditation","🧘"],["Face wash","✨"],["Workout","💪"],["Healthy breakfast","🍎"],["Journal","📝"]],Be=()=>({habits:Je.map((t,e)=>({id:e+1,name:t[0],icon:t[1],days:[1,1,1,1,1,1,1],paused:!1,created:d})),records:{},settings:{...me},skips:{}});function ye(t){t.settings={...me,...t.settings};for(let e of["reminders","summary"])typeof t.settings[e]!="boolean"&&(t.settings[e]=me[e]);return["monday","sunday"].includes(t.settings.weekStart)||(t.settings.weekStart="monday"),["12","24"].includes(t.settings.timeFormat)||(t.settings.timeFormat="12"),["outline","duotone"].includes(t.settings.iconStyle)||(t.settings.iconStyle="duotone"),["simple","adaptive"].includes(t.settings.strikeStyle)||(t.settings.strikeStyle="simple"),t.settings.strikeWidth=Math.max(1,Math.min(5,Number(t.settings.strikeWidth)||2)),t.settings.strikeSparkles=t.settings.strikeSparkles===!0,t}var l,se="";try{let t=localStorage.getItem("evola_v1"),e=t===null?Be():JSON.parse(t);if(!ve(e))throw new Error("Invalid saved routine");l=ye(e)}catch{l=Be(),se="Saved activities could not be loaded. Import your Evola backup from Settings to recover them."}var ke=t=>(t.getDay()+(l.settings.weekStart==="sunday"?0:6))%7,N=t=>{let e=new Date(t.getFullYear(),t.getMonth(),t.getDate());return e.setDate(e.getDate()-ke(e)),e},Ze=()=>l.settings.weekStart==="sunday"?["S","M","T","W","T","F","S"]:["M","T","W","T","F","S","S"],je=t=>Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()),F=N(u),C="list",i=null,ee=null,H=!1,E=new Date(u.getFullYear(),u.getMonth(),1),U=!1,te=0,ne=!1,ie=!1,z=!1,M="Home",Ke="all",w=!1;var k="week",x=0,q=0,h=d,S=!0,ae=!1,oe=!1,A=t=>{t?I.delete(t):I.clear();try{localStorage.setItem("evola_v1",JSON.stringify(l))}catch(e){console.warn("Evola could not save locally",e)}},y=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),L=t=>new Date(t+"T12:00:00"),Fe=t=>(t.getDay()+6)%7,Xe=(t,e)=>{let n;for(let a of t.scheduleHistory??[])a.effective<=e&&(!n||n.effective<=a.effective)&&(n=a);return n??t},He=(t,e,n)=>{if(t.created&&e<t.created)return!1;let a=Xe(t,e);return!a.paused&&!!(a.days||t.days)[n]&&!a.skips?.includes(e)},ce=(t,e)=>He(t,v(e),Fe(e)),we=()=>l.habits.filter(t=>ce(t,u)),V=(t,e)=>l.records[e]?.[t.id]===!0,Qe=(t,e,n)=>{e>d||(l.records[e]??={},l.records[e][t]=n,A(e),c())},et=t=>l.habits.filter(e=>ce(e,t)),I=new Map;function O(t){let e=v(t),n=I.get(e);if(n)return n;let a=Fe(t),s=l.records[e],r=0,m=0;for(let o of l.habits)He(o,e,a)&&(r++,s?.[o.id]===!0&&m++);let p={total:r,done:m,rate:r?Math.round(m/r*100):0};return I.size>=4096&&I.delete(I.keys().next().value),I.set(e,p),p}var tt=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"}),nt=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),at=new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric"}),st=new Intl.DateTimeFormat("en-GB",{weekday:"short"}),it=new Intl.DateTimeFormat("en-GB",{month:"short"}),re=t=>tt.format(t),G=t=>nt.format(t),Y=(t,e)=>{let n=new Date(t);return n.setDate(n.getDate()+e),n},ot=[["Home","house"],["Progress","chart-no-axes-column"]],De;function rt(){De!==M&&(De=M,document.getElementById("nav").innerHTML=ot.map(([t,e])=>`<button class="nav ${t===M?"active":""}" data-page="${t}"${t===M?' aria-current="page"':""}><span class="ico" aria-hidden="true">${$(e)}</span>${t}</button>`).join(""))}var Ne=!1,_=null;document.addEventListener("toggle",t=>{t.target.id==="completedTasks"&&(Ne=t.target.open)},!0);var lt={"💧":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-droplet"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
</svg>
`,"🚶":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-footprints"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
  <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
  <path d="M16 17h4" />
  <path d="M4 13h4" />
</svg>
`,"📖":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-book-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
</svg>
`,"🧘":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-wind"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
  <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
  <path d="M9.8 4.4A2 2 0 1 1 11 8H2" />
</svg>
`,"🪷":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-brain"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 18V5" />
  <path d="M15 13a4.17 4.17 0 01-3-4 4.17 4.17 0 01-3 4" />
  <path d="M17.707 6.294A3 3 0 1012 5a3 3 0 10-5.707 1.294" />
  <path d="M17.996 5.125a4 4 0 012.526 5.77" />
  <path d="M18 18a4 4 0 002-7.465" />
  <path d="M19.967 17.482a4 4 0 11-7.967.517 4 4 0 11-7.967-.517" />
  <path d="M6 18a4 4 0 01-2-7.465" />
  <path d="M6.004 5.125a4 4 0 00-2.526 5.77" />
</svg>
`,"✨":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-sparkles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
  <path d="M20 2v4" />
  <path d="M22 4h-4" />
  <circle cx="4" cy="20" r="2" />
</svg>
`,"🫧":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-bubbles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M7.001 15.085A1.5 1.5 0 0 1 9 16.5" />
  <circle cx="18.5" cy="8.5" r="3.5" />
  <circle cx="7.5" cy="16.5" r="5.5" />
  <circle cx="7.5" cy="4.5" r="2.5" />
</svg>
`,"💪":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-dumbbell"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z" />
  <path d="m2.5 21.5 1.4-1.4" />
  <path d="m20.1 3.9 1.4-1.4" />
  <path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z" />
  <path d="m9.6 14.4 4.8-4.8" />
</svg>
`,"🏋️":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-dumbbell"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z" />
  <path d="m2.5 21.5 1.4-1.4" />
  <path d="m20.1 3.9 1.4-1.4" />
  <path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z" />
  <path d="m9.6 14.4 4.8-4.8" />
</svg>
`,"🍎":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-apple"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 6.528V3a1 1 0 0 1 1-1h0" />
  <path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21" />
</svg>
`,"🍳":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-cooking-pot"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 12h20" />
  <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
  <path d="m4 8 16-4" />
  <path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" />
</svg>
`,"📝":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-notebook-pen"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
  <path d="M2 6h4" />
  <path d="M2 10h4" />
  <path d="M2 14h4" />
  <path d="M2 18h4" />
  <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
</svg>
`,"✍️":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-notebook-pen"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
  <path d="M2 6h4" />
  <path d="M2 10h4" />
  <path d="M2 14h4" />
  <path d="M2 18h4" />
  <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
</svg>
`,"🏃":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-activity"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
</svg>
`,"🚴":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-bike"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="18.5" cy="17.5" r="3.5" />
  <circle cx="5.5" cy="17.5" r="3.5" />
  <circle cx="15" cy="5" r="1" />
  <path d="M12 17.5V14l-3-3 4-3 2 3h2" />
</svg>
`,"🏊":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-waves"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 12q2.5 2 5 0t5 0 5 0 5 0" />
  <path d="M2 19q2.5 2 5 0t5 0 5 0 5 0" />
  <path d="M2 5q2.5 2 5 0t5 0 5 0 5 0" />
</svg>
`,"📚":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-graduation-cap"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
  <path d="M22 10v6" />
  <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
</svg>
`,"😴":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-moon"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
</svg>
`,"🌅":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-sunrise"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 2v8" />
  <path d="m4.93 10.93 1.41 1.41" />
  <path d="M2 18h2" />
  <path d="M20 18h2" />
  <path d="m19.07 10.93-1.41 1.41" />
  <path d="M22 22H2" />
  <path d="m8 6 4-4 4 4" />
  <path d="M16 18a4 4 0 0 0-8 0" />
</svg>
`,"🧹":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-brush-cleaning"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 22-1-4" />
  <path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1" />
  <path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z" />
  <path d="m8 22 1-4" />
</svg>
`,"💻":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-code"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 18 6-6-6-6" />
  <path d="m8 6-6 6 6 6" />
</svg>
`,"🎵":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-music"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" />
  <circle cx="18" cy="16" r="3" />
  <circle cx="6" cy="19" r="3" />
</svg>
`,"🌱":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-sprout"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
  <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
  <path d="M5 21h14" />
</svg>
`,"🐾":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-paw-print"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="11" cy="4" r="2" />
  <circle cx="18" cy="8" r="2" />
  <circle cx="20" cy="16" r="2" />
  <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
</svg>
`,"🛒":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-shopping-cart"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" />
  <path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" />
  <circle cx="18" cy="20" r="2" />
  <circle cx="8" cy="20" r="2" />
</svg>
`,"💼":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-briefcase"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  <rect width="20" height="14" x="2" y="6" rx="2" />
</svg>
`,"💰":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-wallet"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
  <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
</svg>
`,"💊":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-pill"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
  <path d="m8.5 8.5 7 7" />
</svg>
`,"📞":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-phone"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
</svg>
`,"☕":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-coffee"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 2v2" />
  <path d="M14 2v2" />
  <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
  <path d="M6 2v2" />
</svg>
`,"🥗":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-salad"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M19.496 12a2.5 2.5 0 00.399-2.214A2 2 0 0020.32 6.5 2 2 0 0019 3a2 2 0 00-1.5.68 2 2 0 00-3.287.424 2.5 2.5 0 00-3.189 2.06A3 3 0 0012 12l4-4" />
  <path d="M4 12a1 1 0 00-.99 1.133A9 9 0 0012 21a9 9 0 008.99-7.867A1 1 0 0020 12z" />
  <path d="M7 21h10" />
  <path d="M9.85 6.907A3.5 3.5 0 005.05 12" />
</svg>
`,"🥕":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-carrot"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3" />
  <path d="M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7" />
  <path d="m8 15-2.58-2.58" />
</svg>
`,"💌":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-mail"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
  <rect x="2" y="4" width="20" height="16" rx="2" />
</svg>
`,"🎨":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-palette"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
`,"📷":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-camera"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" />
  <circle cx="12" cy="13" r="3" />
</svg>
`,"🎮":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-gamepad-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <line x1="6" x2="10" y1="11" y2="11" />
  <line x1="8" x2="8" y1="9" y2="13" />
  <line x1="15" x2="15.01" y1="12" y2="12" />
  <line x1="18" x2="18.01" y1="10" y2="10" />
  <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
</svg>
`,"🧩":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-puzzle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />
</svg>
`,"🎯":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-target"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <circle cx="12" cy="12" r="6" />
  <circle cx="12" cy="12" r="2" />
</svg>
`,"🦷":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-smile"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 10V9" />
  <path d="M16.472 15a6 6 0 01-8.943 0" />
  <path d="M9 10V9" />
  <circle cx="12" cy="12" r="10" />
</svg>
`,"❤️":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-heart"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
</svg>
`,"🩺":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-stethoscope"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 2v2" />
  <path d="M5 2v2" />
  <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
  <path d="M8 15a6 6 0 0 0 12 0v-3" />
  <circle cx="20" cy="10" r="2" />
</svg>
`,"🏠":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-house"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>
`,"🧺":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-washing-machine"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 6h3" />
  <path d="M17 6h.01" />
  <rect width="18" height="20" x="3" y="2" rx="2" />
  <circle cx="12" cy="13" r="5" />
  <path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5" />
</svg>
`,"🚌":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-bus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 6v6" />
  <path d="M15 6v6" />
  <path d="M2 12h19.6" />
  <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" />
  <circle cx="7" cy="18" r="2" />
  <path d="M9 18h5" />
  <circle cx="16" cy="18" r="2" />
</svg>
`,"🌐":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-languages"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m5 8 6 6" />
  <path d="m4 14 6-6 2-3" />
  <path d="M2 5h12" />
  <path d="M7 2h1" />
  <path d="m22 22-5-10-5 10" />
  <path d="M14 18h6" />
</svg>
`,"📐":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-ruler"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
  <path d="m14.5 12.5 2-2" />
  <path d="m11.5 9.5 2-2" />
  <path d="m8.5 6.5 2-2" />
  <path d="m17.5 15.5 2-2" />
</svg>
`,"🕒":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-clock"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 6v6l4 2" />
</svg>
`,"🤝":`<svg aria-hidden="true" focusable="false" class="activity-svg"
  class="lucide lucide-handshake"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m11 17 2 2a1 1 0 1 0 3-3" />
  <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
  <path d="m21 3 1 11h-2" />
  <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
  <path d="M3 4h8" />
</svg>
`,house:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-house"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>
`,"chart-no-axes-column":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-chart-no-axes-column"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 21v-6" />
  <path d="M12 21V3" />
  <path d="M19 21V9" />
</svg>
`,"settings-2":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-settings-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 17H5" />
  <path d="M19 7h-9" />
  <circle cx="17" cy="17" r="3" />
  <circle cx="7" cy="7" r="3" />
</svg>
`,"grip-vertical":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-grip-vertical"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="9" cy="12" r="1" />
  <circle cx="9" cy="5" r="1" />
  <circle cx="9" cy="19" r="1" />
  <circle cx="15" cy="12" r="1" />
  <circle cx="15" cy="5" r="1" />
  <circle cx="15" cy="19" r="1" />
</svg>
`,ellipsis:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-ellipsis"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="1" />
  <circle cx="19" cy="12" r="1" />
  <circle cx="5" cy="12" r="1" />
</svg>
`,bell:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-bell"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10.268 21a2 2 0 0 0 3.464 0" />
  <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
</svg>
`,"calendar-days":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-calendar-days"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
  <path d="M8 13h.01" />
  <path d="M12 13h.01" />
  <path d="M16 13h.01" />
  <path d="M8 17h.01" />
  <path d="M12 17h.01" />
  <path d="M16 17h.01" />
</svg>
`,clock:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-clock"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 6v6l4 2" />
</svg>
`,"rotate-ccw":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-rotate-ccw"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
</svg>
`,info:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-info"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 16v-4" />
  <path d="M12 8h.01" />
</svg>
`,"chevron-down":`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-chevron-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m6 9 6 6 6-6" />
</svg>
`,plus:`<svg aria-hidden="true" focusable="false" class="activity-svg ui-svg"
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
`},dt=[["💧","Water"],["🚶","Walk"],["📖","Read"],["🧘","Yoga"],["🪷","Meditation"],["✨","General"],["🫧","Skincare"],["💪","Workout"],["🏋️","Gym"],["🍎","Fruit"],["🍳","Meal"],["📝","Journal"],["✍️","Write"],["🏃","Run"],["🚴","Cycle"],["🏊","Swim"],["📚","Study"],["😴","Sleep"],["🌅","Wake up"],["🧹","Clean"],["💻","Code"],["🎵","Music"],["🌱","Garden"],["🐾","Pet"],["🛒","Shopping"],["💼","Work"],["💰","Budget"],["💊","Medicine"],["📞","Call"],["☕","Coffee"],["🥗","Salad"],["🥕","Vegetables"],["💌","Email"],["🎨","Art"],["📷","Photography"],["🎮","Gaming"],["🧩","Puzzles"],["🎯","Goals"],["🦷","Dental care"],["❤️","Health"],["🩺","Checkup"],["🏠","Home"],["🧺","Laundry"],["🚌","Travel"],["🌐","Language"],["📐","Practice"],["🕒","Time"],["🤝","Help"]];function $(t){return lt[t]||y(t)}function ct(){if(C==="edit")return pt();if(C==="schedule")return ut();let t=O(u),e=w?l.habits:we().filter(s=>!V(s,d)),n=w?[]:we().filter(s=>V(s,d)),a=w?"Drag to reorder · Tap to edit.":"Tap an activity to complete it. Tap again to undo.";return`<section class="card today-card ${w?"is-managing":""}">
    <div class="head today-head">
      <div><h1 class="title today-title">${w?"Manage activities":"Today"}</h1><div class="muted">${w?l.habits.length+" activities":G(u)}</div></div>
      <div class="home-activity-actions">
        <button class="btn outline tiny" data-action="manage" aria-pressed="${w}">${w?"Done":"Manage"}</button>
        <button class="btn tiny" data-action="add" aria-label="Add activity">+ Add</button>
      </div>
    </div>
    ${w?"":`<div class="home-summary"><div class="today-count">${t.done} of ${t.total} complete</div><span class="home-rate">${t.rate}%</span></div>
    <div class="progress today-track" role="progressbar" aria-label="Today's activities completed" aria-valuenow="${t.rate}"><div style="width:${t.rate}%"></div></div>
    `}<div class="home-section-line"><h2>${w?"Your routine":"Up next"}</h2><span class="muted">${w?e.length:t.total-t.done}${w?" activities":" left"}</span></div><p class="muted home-hint">${a}</p>
    <div class="today-list">${e.map(s=>{let r=!w&&V(s,d),m=`<span class="activity-icon" aria-hidden="true">${$(s.icon)}</span>
        <span class="label">${y(s.name)}${w?`<small class="manage-frequency">${s.paused?"Paused · ":""}${s.days.every(Boolean)?"Daily":s.days.join("")==="1111100"?"Weekdays":s.days.map((p,o)=>p?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][o]:null).filter(Boolean).join(", ")}</small>`:""}</span>`;return`<div class="activity sortable-row home-activity ${r?"done":""}" data-sort-id="${s.id}">
        ${w?`<span class="drag-handle" role="button" aria-label="Move ${y(s.name)} with the up or down arrow keys" tabindex="0">${$("grip-vertical")}</span><button type="button" class="home-checkin home-manage-name" data-edit="${s.id}" aria-label="Edit ${y(s.name)}">${m}</button>`:`<button type="button" class="home-checkin activity-toggle ${r?"is-complete":""}" data-home-complete="${s.id}" aria-pressed="${r}" aria-label="${r?"Undo completion of":"Complete"} ${y(s.name)}">${m}</button>`}
        ${w?`
          <button class="home-edit" data-edit="${s.id}" aria-label="Edit ${y(s.name)}">${$("ellipsis")}</button>`:""}
      </div>`}).join("")||`<div class="home-empty"><strong>${t.total?"All done for today":"Start your routine"}</strong><span>${t.total?"Your completed activities are saved below.":"Add an activity to get started."}</span></div>`}</div>
  ${w&&_?'<div class="manage-undo"><span class="muted">Activity moved</span><button class="btn outline tiny" data-action="undo-move">Undo move</button></div>':""}</section>${!w&&n.length?`<details id="completedTasks" class="card completed-card" ${Ne?"open":""}><summary><span class="title">Completed</span><span class="completed-count muted">${n.length}</span><span class="completed-chevron" aria-hidden="true"></span></summary><p class="muted completed-hint">Tap anywhere on a row to undo.</p><div class="today-list">${n.map(s=>`<div class="activity home-activity done"><button type="button" class="home-checkin activity-toggle is-complete" data-home-complete="${s.id}" aria-pressed="true" aria-label="Undo completion of ${y(s.name)}"><span class="activity-icon">${$(s.icon)}</span><span class="label">${y(s.name)}</span><span class="completed-undo" aria-hidden="true">Undo</span></button></div>`).join("")}</div></details>`:""}`}function ut(){let t=E.getFullYear(),e=E.getMonth(),n=(new Date(t,e,1).getDay()+6)%7,a=new Date(t,e+1,0).getDate(),s=i.days.filter(Boolean).length,r=i.skips||[],m=s===7?"daily":i.days.every((p,o)=>p===(o<5?1:0))?"weekdays":"custom";return`<div class="subhead"><button class="backbtn" data-action="back-edit" aria-label="Back to edit">←</button><h2>Activity Schedule</h2></div><section class="card editcard"><div class="muted">Choose when to track this activity</div><h3 class="sectitle">Repeat</h3><div class="seg">${[["daily","Daily"],["weekdays","Weekdays"],["custom","Custom"]].map(([p,o])=>`<button data-repeat="${p}" class="${P===p?"active":""}">${o}</button>`).join("")}</div><div class="head topspace"><h3 class="sectitle">Active days</h3><span class="muted">${s} days / week</span></div><div class="daysrow">${["M","T","W","T","F","S","S"].map((p,o)=>`<button data-day="${o}" class="daypill ${i.days[o]?"on":""}" aria-pressed="${!!i.days[o]}">${p}</button>`).join("")}</div><div class="divider"></div><button class="setting-link" data-action="calendar-toggle"><span class="setting-icon">▦</span><span class="grow"><b>Skip specific dates</b><small>${r.length} dates excluded</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${U?"rotate(180deg)":"none"}"><path d="m6 9 6 6 6-6"/></svg></button>${U?`<div class="exception-calendar"><div class="calendar-head"><button class="btn ghost" data-action="schedule-prev" aria-label="Previous month">‹</button><b>${E.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</b><button class="btn ghost" data-action="schedule-next" aria-label="Next month">›</button>${t!==u.getFullYear()||e!==u.getMonth()?'<button class="btn outline tiny" data-action="schedule-today">Today</button>':""}</div>${ie?`<input type="month" class="track-calendar-input" id="historyMonthPicker" value="${t}-${String(e+1).padStart(2,"0")}" max="${d.slice(0,7)}">`:""}<div class="cal">${["M","T","W","T","F","S","S"].map(p=>`<span class="dow">${p}</span>`).join("")}${Array.from({length:n},()=>"<span></span>").join("")}${Array.from({length:a},(p,o)=>{let f=v(new Date(t,e,o+1));return`<button class="exception-day ${r.includes(f)?"skipped":""}" data-skip="${f}" aria-pressed="${r.includes(f)}">${o+1}</button>`}).join("")}</div><p class="note">Tap a date to skip it. Tap again to restore.</p></div>`:""}<button class="btn fullbtn" data-action="save-schedule" ${s?"":"disabled"}>Save schedule</button></section>`}function pt(){let t=H?"Add Activity":"Edit Activity",e=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],n=[...i.skips??[]].sort();return`<section class="card editcard activity-editor">
    <header class="activity-editor-header">
      <button type="button" class="backbtn" data-action="back-list" aria-label="Back to Home">←</button>
      <h1>${t}</h1>
    </header>
    <label class="editor-label" for="editName">Activity name</label>
    <div class="editor-name">
      <span id="suggestedIcon" aria-hidden="true">${$(i.iconManual?i.icon:H?de(i.name):i.icon)}</span>
      <input id="editName" class="field" maxlength="80" value="${y(i.name)}" placeholder="Activity name">
    </div>
    <details class="activity-icon-picker"><summary>Change icon</summary><button type="button" class="btn outline tiny" data-action="auto-icon">Suggest from activity name</button><div class="activity-icon-grid">${dt.map(([a,s])=>`<button type="button" data-pick-icon="${y(a)}" aria-label="Choose ${s} icon" aria-pressed="${i.icon===a}">${$(a)}<small>${s}</small></button>`).join("")}</div></details><fieldset class="editor-repeat">
      <legend>Repeat on</legend>
      <div class="editor-days">${e.map((a,s)=>`<label class="editor-day">
        <input type="checkbox" class="sr-only" data-editor-day aria-label="${a}" ${i.days[s]?"checked":""}>
        <span aria-hidden="true">${a.slice(0,2)}</span>
      </label>`).join("")}</div>
    </fieldset>
    <details id="editSkippedDates" class="editor-skips">
      <summary><span>Skipped dates</span><span class="muted">${n.length||"None"}</span></summary>
      <label for="editSkipDate" class="editor-label">Choose a date to skip</label>
      <div class="editor-skip-entry">
        <input id="editSkipDate" class="field" type="date" min="${d}">
        <button type="button" class="btn outline tiny" data-action="add-skip-date" aria-label="Add skipped date">Add</button>
      </div>
      ${n.length?`<ul class="editor-skip-list">${n.map(a=>`<li>
        <span>${re(L(a))}</span>
        <button type="button" class="btn ghost tiny" data-skip="${y(a)}" aria-label="Remove ${re(L(a))}">Remove</button>
      </li>`).join("")}</ul>`:""}
    </details>
    <div class="editor-options">
      <label class="setting-row"><b>Reminder</b><input type="checkbox" class="switch" role="switch" id="editReminder" ${i.reminder?"checked":""}></label>
      <label class="setting-row editor-time" ${i.reminder?"":"hidden"}><span>Reminder time <small id="reminderTimeLabel" class="muted">${Ge(i.time||"07:00")}</small></span><input type="time" id="editTime" class="field timefield" value="${y(i.time||"07:00")}" ${i.reminder?"":"disabled"}></label>
      <p class="muted small">Reminder times are saved here. This version does not send notifications.</p>
      <label class="setting-row"><b>Pause activity</b><input type="checkbox" class="switch" role="switch" id="editPaused" ${i.paused?"checked":""}></label>
    </div>
    <p id="editError" class="editor-error" role="alert" hidden></p>
    <button class="btn fullbtn" data-action="save-edit">${H?"Add activity":"Save changes"}</button>
    ${H?"":'<button class="deletebtn" data-action="ask-delete">Delete activity</button>'}
    ${le?`<div class="insight">Delete this activity and its history?
      <div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-delete">Cancel</button><button class="btn tiny" data-action="delete-edit">Delete</button></div>
    </div>`:""}
  </section>`}function ue(t=x){let e,n;return k==="week"?(e=Y(N(u),t*7),n=Y(e,6)):k==="month"?(e=new Date(u.getFullYear(),u.getMonth()+t,1),n=new Date(e.getFullYear(),e.getMonth()+1,0)):(e=new Date(u.getFullYear()+t,0,1),n=new Date(u.getFullYear()+t,11,31)),{start:e,end:n,valid:e<=u}}function ht(t){let e=ue(t);if(!e.valid)return{rate:null,done:0,total:0};let n=0,a=0;for(let s=new Date(e.start);s<=e.end&&s<=u;s=Y(s,1)){let r=O(s);n+=r.total,a+=r.done}return{rate:n?Math.round(a/n*100):null,done:a,total:n}}function vt(t){if(t>u)return"future";let e=O(t);return e.total?e.done===e.total?"completed":e.done>0?"partial":v(t)===d?"today":"missed":"rest"}function Ye(t,e){if(!ce(t,e))return"rest";let n=v(e);return V(t,n)?"completed":n<d?"missed":"pending"}var Pe={completed:{label:"Completed",symbol:"✓"},missed:{label:"Missed",symbol:"×"},pending:{label:"Pending",symbol:""},partial:{label:"Partially completed",symbol:"◐"},rest:{label:"Not scheduled",symbol:"–"}};function be(t){let{label:e,symbol:n}=Pe[t];return`<span class="status-box ${t}" role="img" aria-label="${e}" title="${e}"></span>`}function gt(){return`<div class="status-guide" aria-label="Status guide">${Object.entries(Pe).map(([t,{label:e}])=>`<span class="guide-entry">${be(t)}<span>${e}</span></span>`).join("")}</div>`}function mt(){return`<details class="global-status-guide"><summary>Status Guide <svg class="manage-chevron guide-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${gt()}</details>`}function wt(t){let e=ue();return`<div class="global-nav-head"><b class="title">${t}</b><div class="global-view-switch" role="group" aria-label="Progress and calendar period">${["week","month","year"].map(n=>`<button class="${k===n?"active":""}" data-period="${n}" aria-label="${n}" aria-pressed="${k===n}">${n[0].toUpperCase()+n.slice(1)}</button>`).join("")}</div></div><div class="global-date-nav"><button class="global-arrow" data-action="prev-period" aria-label="Previous ${k}">‹</button><button class="global-date-label" data-action="period-picker" aria-label="Choose period">${k==="year"?e.start.getFullYear():k==="month"?e.start.toLocaleDateString("en-GB",{month:"long",year:"numeric"}):`${re(e.start)} – ${re(e.end)}`}</button><button class="global-arrow" data-action="next-period" aria-label="Next ${k}" ${x>=0?"disabled":""}>›</button></div>${x!==0?'<div class="global-today-wrap"><button type="button" class="global-today" data-action="period-today">Today</button></div>':""}${z?`<input type="date" class="track-calendar-input" id="periodDatePicker" aria-label="Choose date" value="${h||v(e.start)}" max="${d}">`:""}`}function Ae(t){let e=x+t;if(t>0&&e>0||e===x)return;let{start:n}=ue(e),a=ke(h?L(h):u);h=e===0?d:v(k==="week"?Y(n,a):n),S=!0,x=e}function ft(t){let e=Array.from({length:7},(a,s)=>Y(t,s)),n=l.habits.filter(a=>e.some(s=>ce(a,s)));return`<div class="weekly-detail"><div class="weekly-names"><div class="weekly-label">Activity</div>${n.map(a=>`<div class="weekly-name"><span>${$(a.icon)}</span><span title="${y(a.name)}">${y(a.name)}</span></div>`).join("")}</div><div class="weekly-scroll" id="weeklyDetailScroll"><div class="weekly-days"><div class="weekly-row">${e.map(a=>`<button class="weekly-day ${v(a)===d?"today":""} ${v(a)===h?"selected":""}" data-date-select="${v(a)}" aria-label="${G(a)}" aria-pressed="${v(a)===h}"${v(a)===d?' aria-current="date"':""}><span>${a.toLocaleDateString("en-GB",{weekday:"short"}).slice(0,1)}</span><b>${a.getDate()}</b></button>`).join("")}</div>${n.map(a=>`<div class="weekly-row">${e.map(s=>`<div class="weekly-cell ${v(s)===d?"today":""} ${v(s)===h?"selected":""}">${be(Ye(a,s))}</div>`).join("")}</div>`).join("")}</div></div></div>${n.length?"":'<p class="muted">No activities scheduled this week.</p>'}`}function Ee(t){let e=ht(x);if(t==="score")return`<div class="activity-progress-card">${wt("Progress")}
     <div class="simple-progress-score"><strong>${e.rate==null?"—":e.rate+"%"}</strong><span>${e.done} of ${e.total} completed${x===0?" so far":""}</span></div>
     <div class="progress period-completion" role="progressbar" aria-label="Period completion" aria-valuenow="${e.rate??0}" aria-valuetext="${e.done} of ${e.total} completed"><div style="width:${e.rate??0}%"></div></div>
   </div>`;let n=ue(),a=o=>{let f=v(o),g=vt(o),b=O(o),B=g==="future"?"Future date":b.total?`${b.done} of ${b.total} completed`:"Not scheduled";return`<button class="date ${g} ${h===f?"selected":""}" data-date-select="${f}" aria-label="${G(o)}, ${B}" aria-pressed="${h===f}"><span>${o.getDate()}</span><span class="date-progress" aria-hidden="true"><i style="width:${g==="missed"?100:g==="future"?0:b.rate}%"></i></span></button>`},s="";if(k==="week"&&(s=`<div class="cal weekly-timeline" role="group" aria-label="Daily completion">
     ${Array.from({length:7},(o,f)=>{let g=Y(n.start,f),b=v(g),B=b>d,K=b===h,D=B?null:O(g),X=B?"Future date":D.total?`${D.done} of ${D.total} completed`:"No activities scheduled";return`<button type="button" class="timeline-day${b===d?" timeline-today":""}" data-date-select="${b}"
         aria-label="${G(g)}, ${X}" aria-pressed="${K}"${b===d?' aria-current="date"':""}>
         <span class="timeline-weekday">${st.format(g)}</span><strong>${g.getDate()}</strong>
         <span class="timeline-track" aria-hidden="true"><span style="width:${D?.rate??0}%"></span></span>
       </button>`}).join("")}
   </div>`),k==="month"){let o=n.start,f=ke(o),g=new Date(o.getFullYear(),o.getMonth()+1,0).getDate();s=`<div class="cal">${Ze().map(b=>`<div class="dow">${b}</div>`).join("")}${Array.from({length:f},()=>"<span></span>").join("")}${Array.from({length:g},(b,B)=>a(new Date(o.getFullYear(),o.getMonth(),B+1))).join("")}</div>`}k==="year"&&(s=`<div class="year-grid" role="group" aria-label="Months of ${n.start.getFullYear()}">${Array.from({length:12},(o,f)=>{let g=new Date(n.start.getFullYear(),f,1),b=new Date(g.getFullYear(),f+1,0),B=0,K=0;for(let R=new Date(g);R<=b&&R<=u;R=Y(R,1)){let xe=O(R);B+=xe.total,K+=xe.done}let D=B?Math.round(K/B*100):null,X=h&&L(h).getFullYear()===g.getFullYear()&&L(h).getMonth()===f;return`<button type="button" class="year-month ${D===null?"no-data":D===100?"full":D>0?"some":"none"} ${X?"selected":""}" data-month-select="${f}" aria-label="View ${at.format(g)}${D===null?", no scheduled check-ins":`, ${D}% completed`}" aria-pressed="${!!X}"><span class="year-month-name">${it.format(g)}</span><span class="year-month-bar" aria-hidden="true"><i style="width:${D||0}%"></i></span></button>`}).join("")}</div>`);let r=h?L(h):null,p=r&&v(r)>=v(n.start)&&v(r)<=v(n.end)&&k!=="year"?`<div class="detail simple-date-detail">
   <button class="detailhead" data-action="expand" aria-expanded="${S}">
     <b class="small">${G(r)}</b><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${S?"rotate(180deg)":"none"}"><path d="m6 9 6 6 6-6"/></svg>
   </button>
   ${S?k==="week"?ft(n.start):et(r).map(o=>`<div class="detailrow"><span>${$(o.icon)} ${y(o.name)}</span>${be(Ye(o,r))}</div>`).join("")||'<p class="muted">No activities scheduled for this day.</p>':""}
 </div>`:"";return`<div class="activity-calendar-card">${s}${p}${mt()}</div>`}function yt(){return`<section class="card unified-progress-card">${Ee("score")}${Ee("calendar")}</section>`}function kt(){let t=l.settings;return`<section class="card"><div class="head"><div class="title">Settings</div><button class="btn outline tiny" data-page="Home">← Back</button></div><div class="muted topspace">Personalize your Evola experience</div><div class="divider"></div>${bt()}<div class="section">NOTIFICATIONS</div><label class="setting-row"><span><div class="setting-label">${$("bell")} Daily reminders</div><div class="muted">Activity reminder preference</div></span><input class="switch" type="checkbox" data-setting="reminders" ${t.reminders?"checked":""}></label><label class="setting-row"><span><div class="setting-label">${$("chart-no-axes-column")} Daily summary</div><div class="muted">Daily completion recap preference</div></span><input class="switch" type="checkbox" data-setting="summary" ${t.summary?"checked":""}></label><div class="divider"></div><div class="section">PREFERENCES</div><div class="setting-row"><span class="setting-label">${$("calendar-days")} Start of week</span><select class="field" data-setting="weekStart" aria-label="Start of week"><option value="monday" ${t.weekStart==="monday"?"selected":""}>Monday</option><option value="sunday" ${t.weekStart==="sunday"?"selected":""}>Sunday</option></select></div><div class="setting-row"><span class="setting-label">${$("clock")} Time format</span><select class="field" data-setting="timeFormat" aria-label="Time format"><option value="12" ${t.timeFormat==="12"?"selected":""}>12-hour</option><option value="24" ${t.timeFormat==="24"?"selected":""}>24-hour</option></select></div><div class="divider"></div><div class="section">DATA & APP</div><div class="setting-row"><div><div class="setting-label">Activity backup</div><div class="muted">Move your routine and history between browsers.</div></div><div class="btnrow"><button class="btn outline tiny" data-action="export-backup">Export</button><button class="btn outline tiny" data-action="import-backup">Import</button></div></div><input type="file" id="backup-file" accept=".json,application/json" hidden><p id="backup-message" class="small" role="status"></p><div class="setting-row"><span class="setting-label"><svg class="evola-sprout-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 52V29"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#DDF2E7"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9EBD7"/><path d="M23 52H39"/></svg> View welcome</span><button class="btn outline tiny" data-action="welcome">Open</button></div><div class="setting-row"><span class="setting-label">${$("rotate-ccw")} Reset progress</span><button class="btn outline tiny" data-action="reset">Reset</button></div>${ae?'<div class="insight">This permanently clears locally recorded activity completions, not your routine.<div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-reset">Cancel</button><button class="btn tiny" data-action="confirm-reset">Confirm reset</button></div></div>':""}<div class="setting-row"><span class="setting-label">${$("info")} About Evola</span><button class="btn outline tiny" data-action="about">${oe?"Hide":"View"}</button></div>${oe?'<div class="insight">Evola helps you build routines and track consistency. Data is stored in this browser only. Notification delivery requires a future hosted integration.</div>':""}</section>`}var pe={mint:"Mint",ocean:"Ocean",lavender:"Lavender",dusk:"Dusk · Dark",aurora:"Aurora",sorbet:"Sunset Sorbet",ink:"Midnight Ink",glacier:"Glacier",matcha:"Matcha",rose:"Rose Quartz",dune:"Golden Dune",orchid:"Orchid Night",lagoon:"Deep Lagoon",mono:"Graphite"};function Oe(){let t=l.settings.theme;return Object.hasOwn(pe,t)?t:"mint"}function ge(t,e,n,a){return`<details class="appearance-picker"><summary><span>${e}</span><span class="appearance-current">${y(a.find(s=>s[0]===n)?.[1]||a[0][1])}</span>${$("chevron-down")}</summary><div class="appearance-options" role="group" aria-label="${e}">${a.map(([s,r,m])=>`<button type="button" data-appearance="${t}" data-value="${s}" aria-pressed="${n===s}"><span>${y(r)}</span>${m?`<small>${y(m)}</small>`:""}</button>`).join("")}</div></details>`}function bt(){let t=l.settings;return`<div class="section">APPEARANCE</div>${ge("theme","Theme",Oe(),Object.entries(pe))}${ge("iconStyle","Icon style",t.iconStyle,[["outline","Clean outline","Crisp, minimal icons"],["duotone","Soft duotone","Soft tint with outline icons"]])}${ge("strikeStyle","Strike style",t.strikeStyle,[["simple","Simple","Clean, thin line"],["adaptive","Adaptive","Textured, theme-colored line"]])}${t.strikeStyle==="adaptive"?`<div class="adaptive-options"><label for="strikeWidth" class="setting-row"><span>Line width</span><output>${t.strikeWidth} px</output></label><input id="strikeWidth" type="range" min="1" max="5" step="0.5" value="${t.strikeWidth}" data-setting="strikeWidth" aria-label="Adaptive strike line width"><label class="setting-row"><span>Sparkles</span><input class="switch" type="checkbox" data-setting="strikeSparkles" ${t.strikeSparkles?"checked":""}></label><div class="strike-sample" aria-hidden="true"><span class="label">Activity completed</span></div></div>`:""}<div class="divider"></div>`}function Re(){let t=document.documentElement,e=Oe();if(t.dataset.iconStyle=l.settings.iconStyle==="outline"?"outline":"duotone",t.dataset.strikeSparkles=String(!!l.settings.strikeSparkles),t.style.setProperty?.("--strike-width",(l.settings.strikeWidth||2)+"px"),t.dataset.strikeStyle=l.settings.strikeStyle==="adaptive"?"adaptive":"simple",t.dataset.theme===e)return;t.dataset.theme=e;let n=document.querySelector('meta[name="theme-color"]');n&&(n.content=e==="mint"?"#f3f8f5":getComputedStyle(t).getPropertyValue("--theme-page").trim())}document.addEventListener("change",({target:t})=>{t.id!=="appTheme"||!Object.hasOwn(pe,t.value)||(l.settings.theme=t.value,Re(),A())});function c(t=!1){Re();let e=document.getElementById("editSkippedDates")?.open,n=document.getElementById("weeklyDetailScroll"),a=n?.querySelector(".weekly-day.selected")?.dataset.dateSelect,s=n?.scrollLeft??0,r=document.querySelector(".activity-calendar-card .global-status-guide")?.open;document.getElementById("topSettings").style.display=M==="Settings"?"none":"",rt(),document.getElementById("nav").style.display=M==="Home"&&C!=="list"?"none":"",document.getElementById("view").innerHTML=(se?`<div class="insight" role="status">${y(se)}</div>`:"")+(M==="Home"?ct():M==="Progress"?yt():kt());let m=document.getElementById("editSkippedDates");if(m&&e&&(m.open=!0),r){let B=document.querySelector(".activity-calendar-card .global-status-guide");B&&(B.open=!0)}let p=document.getElementById("weeklyDetailScroll");if(!p)return;p.scrollLeft=s;let o=p.querySelector(".weekly-day.selected");if(!o||!t&&a===o.dataset.dateSelect)return;let f=p.getBoundingClientRect(),g=o.getBoundingClientRect();if(g.left>=f.left&&g.right<=f.right)return;let b=window.matchMedia("(prefers-reduced-motion: reduce)").matches;p.scrollTo({left:p.scrollLeft+g.left-f.left-(p.clientWidth-g.width)/2,behavior:n&&!b?"smooth":"auto"})}document.addEventListener("click",t=>{let e=t.target.closest("button,[data-action],[data-date-select]");if(!e)return;if(e.dataset.appearance){let a=e.dataset.appearance,s=e.dataset.value;(a==="theme"?Object.hasOwn(pe,s):a==="iconStyle"?["outline","duotone"].includes(s):a==="strikeStyle"&&["simple","adaptive"].includes(s))&&(l.settings[a]=s,A(),c());return}if(e.dataset.homeComplete!==void 0){if(M!=="Home"||w||C!=="list")return;let a=Number(e.dataset.homeComplete),s=we().find(m=>m.id===a);if(!s)return;let r=!V(s,d);Qe(a,d,r),document.querySelector(`[data-home-complete="${a}"]`)?.focus({preventScroll:!0}),document.getElementById("app-status").textContent=`${s.name} ${r?"completed":"restored"}.`;return}if(e.dataset.page){M=e.dataset.page,C="list",c(),window.scrollTo(0,0);return}if(e.dataset.filter&&(Ke=e.dataset.filter,c()),e.dataset.period){k=e.dataset.period,x=0,h=d,S=!0,z=!1,c(),document.querySelector(`[data-period="${k}"]`)?.focus({preventScroll:!0});return}if(e.dataset.dateSelect){h=e.dataset.dateSelect,S=!0,c(!0);let a=e.classList.contains("weekly-day")?".weekly-days":".activity-calendar-card .cal";document.querySelector(`${a} [data-date-select="${h}"]`)?.focus({preventScroll:!0});return}if(e.dataset.monthSelect!==void 0){let a=Number(e.dataset.monthSelect),s=u.getFullYear()+x;k="month",x=(s-u.getFullYear())*12+a-u.getMonth(),h=x===0?d:v(new Date(s,a,1)),S=!0,c();return}if(e.dataset.pickIcon){j(),i.icon=e.dataset.pickIcon,i.iconManual=!0,c();return}if(e.dataset.edit!==void 0){Te(Number(e.dataset.edit));return}if(e.dataset.pause){let a=l.habits.find(s=>s.id===Number(e.dataset.pause));a.paused=!a.paused,A(),c()}if(e.dataset.repeat){j(),P=e.dataset.repeat,P==="daily"?i.days=[1,1,1,1,1,1,1]:P==="weekdays"?i.days=[1,1,1,1,1,0,0]:i.days.some(Boolean)||(i.days=[1,0,0,0,0,0,0]),c();return}if(e.dataset.day!==void 0){j();let a=Number(e.dataset.day);i.days[a]=i.days[a]?0:1,P="custom",c();return}if(e.dataset.skip){j();let a=e.dataset.skip;i.skips??=[],i.skips=i.skips.includes(a)?i.skips.filter(s=>s!==a):[...i.skips,a],c();return}let n=e.dataset.action;if(n){if(n==="undo-move"){if(_){let a=new Map(_.map((s,r)=>[s,r]));l.habits.sort((s,r)=>(a.get(s.id)??1e9)-(a.get(r.id)??1e9)),_=null,A(),c(),document.getElementById("app-status").textContent="Previous order restored."}return}if(n==="auto-icon"){j(),i.iconManual=!1,i.iconAuto=!0,i.icon=de(i.name),c();return}if(n==="track-prev"&&te--,n==="track-next"&&te++,n==="track-today"&&(te=0,ne=!1),n==="track-calendar"&&(ne=!ne),n==="manage"){w=!w,c(),document.querySelector("[data-action=manage]")?.focus({preventScroll:!0});return}if(n==="back-list"){C="list",M="Home",i=null,c(),window.scrollTo(0,0);return}if(n==="back-edit"){C="edit",c(),window.scrollTo(0,0);return}if(n==="open-schedule"){j(),C="schedule",c(),window.scrollTo(0,0);return}if(n==="save-schedule"){j(),C="edit",c(),window.scrollTo(0,0);return}if(n==="calendar-toggle"&&(j(),U=!U),n==="schedule-today"&&(E=new Date(u.getFullYear(),u.getMonth(),1)),n==="schedule-prev"&&(E=new Date(E.getFullYear(),E.getMonth()-1,1)),n==="schedule-next"&&(E=new Date(E.getFullYear(),E.getMonth()+1,1)),n==="add-skip-date"){let a=document.getElementById("editSkipDate");if(!a.value||a.value<d||!a.checkValidity()){a.focus();return}j(),i.skips.includes(a.value)||i.skips.push(a.value),c(),document.getElementById("editSkipDate")?.focus({preventScroll:!0});return}if(n==="save-edit"){if(j(),!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(i.time||"")){if(i.reminder){let a=document.getElementById("editError");a.hidden=!1,a.textContent="Choose a valid reminder time.",document.getElementById("editTime")?.focus();return}i.time="07:00"}if(!i.name.trim()||!i.days.some(Boolean)){let a=document.getElementById("editError");a&&(a.hidden=!1,a.textContent=i.name.trim()?"Choose at least one day.":"Enter an activity name."),document.querySelector(i.name.trim()?"[data-editor-day]":"#editName")?.focus();return}if(i.name=i.name.trim(),H){i.created=d,i.iconManual||(i.icon=de(i.name));let a=new Set(l.habits.map(s=>s.id));for(i.id=1;a.has(i.id);)i.id++;l.habits.push(i)}else{let a=l.habits.findIndex(s=>s.id===ee);if(a>=0){let s=l.habits[a];if(JSON.stringify([s.days,s.skips,s.paused])!==JSON.stringify([i.days,i.skips,i.paused])){let m=s.scheduleHistory||[{effective:s.created||"0001-01-01",days:s.days,skips:s.skips||[],paused:s.paused}];i.scheduleHistory=[...m.filter(p=>p.effective!==d),{effective:d,days:[...i.days],skips:[...i.skips||[]],paused:i.paused}]}l.habits[a]=i}}A(),C="list",M="Home",c(),window.scrollTo(0,0);return}if(n==="ask-delete"&&(j(),le=!0),n==="cancel-delete"&&(j(),le=!1),n==="delete-edit"){l.habits=l.habits.filter(a=>a.id!==ee);for(let a of Object.values(l.records))delete a[ee];A(),C="list",M="Home",c(),window.scrollTo(0,0);return}if(n==="add"){Te(null);return}if(n==="calendar-picker"&&(ie=!ie),n==="period-picker"&&(z=!z),n==="calendar-today"&&(q=0,h=d,S=!1),n==="prev-month"&&(q--,h="",S=!1),n==="next-month"&&q<0&&(q++,h="",S=!1),n==="period-today"&&(x=0,h=d,S=!0),n==="prev-period"&&Ae(-1),n==="next-period"&&Ae(1),n==="expand"&&(S=!S),n==="reset"&&(ae=!0),n==="cancel-reset"&&(ae=!1),n==="confirm-reset"&&(l.records={},ae=!1,A()),n==="about"&&(oe=!oe),n==="export-backup"){Ce(l);return}if(n==="import-backup"){document.getElementById("backup-file").click();return}if(n==="welcome"){fe(!0);return}c()}});document.addEventListener("input",t=>{if(t.target.id==="strikeWidth"){let e=Math.max(1,Math.min(5,Number(t.target.value)||2));l.settings.strikeWidth=e,document.documentElement.style.setProperty("--strike-width",e+"px");let n=document.querySelector('label[for="strikeWidth"] output');n&&(n.textContent=e+" px");return}if(t.target.id==="editName"&&!i.iconManual&&(H||i.iconAuto)){i.icon=de(t.target.value);let e=document.getElementById("suggestedIcon");e&&(e.innerHTML=$(i.icon))}});document.addEventListener("change",t=>{let e=t.target;if(e.id==="backup-file"){xt(e.files[0]);return}if(e.id==="historyMonthPicker"&&e.value){let[n,a]=e.value.split("-").map(Number);q=(n-u.getFullYear())*12+a-1-u.getMonth(),h="",ie=!1,c();return}if(e.id==="periodDatePicker"&&e.value){if(e.value>d||!e.checkValidity())return;let n=L(e.value);x=k==="week"?Math.round((je(N(n))-je(F))/6048e5):k==="month"?(n.getFullYear()-u.getFullYear())*12+n.getMonth()-u.getMonth():n.getFullYear()-u.getFullYear(),h=v(n),S=!0,z=!1,c(!0);return}if(e.id==="trackDatePicker"&&e.value){let n=N(L(e.value));te=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(F.getFullYear(),F.getMonth(),F.getDate()))/6048e5),ne=!1,c();return}if(e.id==="editReminder"){i.reminder=e.checked;let n=document.getElementById("editTime");n.disabled=!e.checked,n.closest(".editor-time").hidden=!e.checked;return}e.dataset.setting&&(l.settings[e.dataset.setting]=e.type==="checkbox"?e.checked:e.value,ye(l),e.dataset.setting==="weekStart"&&(F=N(u),x=0,h=d),A(),c())});var P="daily",le=!1;function Te(t){ee=t,H=t===null;let e=l.habits.find(n=>n.id===t);i=e?JSON.parse(JSON.stringify(e)):{name:"",icon:"✨",days:[1,1,1,1,1,1,1],skips:[],paused:!1,created:d,reminder:!1,time:"07:00"},P=i.days.every(Boolean)?"daily":i.days.join("")==="1111100"?"weekdays":"custom",i.skips??=[],i.time??="07:00",i.reminder??=!1,le=!1,U=!1,C="edit",M="Home",c(),window.scrollTo(0,0)}function j(){if(!i)return;let t=document.querySelectorAll("[data-editor-day]");t.length&&(i.days=Array.from(t,r=>Number(r.checked)));let e=document.getElementById("editName"),n=document.getElementById("editReminder"),a=document.getElementById("editTime"),s=document.getElementById("editPaused");e&&(i.name=e.value),n&&(i.reminder=n.checked),a&&(i.time=a.value),s&&(i.paused=s.checked)}function We(t,e){if(t===e)return;let n=l.habits.findIndex(r=>r.id===t),a=l.habits.findIndex(r=>r.id===e);if(n<0||a<0)return;_=l.habits.map(r=>r.id);let[s]=l.habits.splice(n,1);l.habits.splice(a,0,s),A(),c()}var T=null;function $e(){T&&(T.row.parentElement.classList.remove("is-dropping"),T.row.classList.remove("dragging"),T.row.style.transform="",T.row.style.zIndex="",T.row.style.position="",document.querySelectorAll(".drop-target").forEach(t=>t.classList.remove("drop-target")),document.querySelectorAll(".sortable-row").forEach(t=>t.style.transform=""),T=null)}document.addEventListener("contextmenu",t=>{t.target instanceof Element&&t.target.closest(".drag-handle")&&t.preventDefault()});document.addEventListener("selectstart",t=>{t.target instanceof Element&&t.target.closest(".drag-handle,.sortable-row.dragging")&&t.preventDefault()});document.addEventListener("pointerdown",t=>{let e=t.target.closest(".drag-handle");if(!e||t.button!==0)return;let n=e.closest(".sortable-row");if(n){t.preventDefault(),T={id:Number(n.dataset.sortId),pointer:t.pointerId,x:t.clientX,y:t.clientY,active:!1,handle:e,row:n,target:null,scrollY:window.scrollY||0,listTop:n.parentElement.getBoundingClientRect?.().top||0,geometry:n.parentElement.querySelectorAll?[...n.parentElement.querySelectorAll(".sortable-row")].filter(a=>typeof a.getBoundingClientRect=="function").map(a=>({row:a,top:a.getBoundingClientRect().top,bottom:a.getBoundingClientRect().bottom,left:a.getBoundingClientRect().left,right:a.getBoundingClientRect().right})):[]};try{e.setPointerCapture(t.pointerId)}catch{}}});document.addEventListener("pointermove",t=>{let e=T;if(!e||t.pointerId!==e.pointer)return;let n=t.clientY-e.y+(window.scrollY||0)-e.scrollY;if(!e.active&&Math.hypot(t.clientX-e.x,n)>5&&(e.active=!0,e.row.classList.add("dragging"),e.row.style.position="relative",e.row.style.zIndex="10"),!e.active)return;t.preventDefault(),e.row.style.transform=`translateY(${n}px) scale(1)`;let a=t.clientY+(window.scrollY||0)-e.scrollY,s=e.geometry.length?e.geometry.find(o=>a>=o.top&&a<o.bottom&&t.clientX>=o.left&&t.clientX<=o.right)?.row:document.elementFromPoint(t.clientX,t.clientY)?.closest(".sortable-row");document.querySelectorAll(".drop-target").forEach(o=>o.classList.remove("drop-target")),s&&s!==e.row&&s.parentElement===e.row.parentElement?(s.classList.add("drop-target"),e.target=Number(s.dataset.sortId)):e.target=null;let r=e.row.parentElement,m=e.geometry.findIndex(o=>o.row===e.row),p=e.geometry.findIndex(o=>Number(o.row.dataset.sortId)===e.target);if(p>=0&&m>=0){let o=p>m?e.geometry[p].bottom:e.geometry[p].top;r.style.setProperty?.("--drop-y",o-e.listTop+"px"),r.classList.add("is-dropping")}else r.classList.remove("is-dropping");t.clientY<90?window.scrollBy(0,-12):t.clientY>innerHeight-105&&window.scrollBy(0,12)},{passive:!1});document.addEventListener("pointerup",t=>{let e=T;if(!e||t.pointerId!==e.pointer)return;let n=e.target,a=e.active,s=e.id;$e(),a&&n!==null&&We(s,n)});document.addEventListener("pointercancel",$e);document.addEventListener("visibilitychange",()=>{document.hidden&&$e()});function de(t){let e=String(t||"").toLowerCase().trim();return[[/\btea\b|coffee|caffeine/,"☕"],[/salad/,"🥗"],[/vegetable|carrot/,"🥕"],[/email|inbox/,"💌"],[/paint|draw|sketch|artwork/,"🎨"],[/photo|camera/,"📷"],[/game|gaming/,"🎮"],[/puzzle|chess|sudoku/,"🧩"],[/goal|target|plan/,"🎯"],[/dentist|dental/,"🦷"],[/doctor|checkup/,"🩺"],[/laundry|washing clothes/,"🧺"],[/travel|commut|bus|train/,"🚌"],[/language|spanish|french|english|hindi/,"🌐"],[/volunteer|help|donat/,"🤝"],[/fruit|apple|banana/,"🍎"],[/wash|face|shower|bath|skincare|brush|teeth|floss|hygiene/,"🫧"],[/yoga|stretch|pilates/,"🧘"],[/meditat|mindful|breath|pray/,"🪷"],[/run|jog|sprint/,"🏃"],[/gym|workout|exercise|weight|fitness|lift/,"🏋️"],[/walk|steps|hike/,"🚶"],[/cycl|bike|bicycle/,"🚴"],[/swim/,"🏊"],[/read|book|novel/,"📖"],[/study|learn|course|homework/,"📚"],[/water|hydrat|drink/,"💧"],[/sleep|bed|rest|nap/,"😴"],[/wake|morning|sunrise/,"🌅"],[/cook|meal|breakfast|lunch|dinner|food/,"🍳"],[/clean|tidy|laundry|organize/,"🧹"],[/code|program|develop|computer/,"💻"],[/journal|write|diary/,"✍️"],[/music|sing|guitar|piano/,"🎵"],[/garden|plant|flower/,"🌱"],[/pet|dog|cat/,"🐾"],[/shop|grocery/,"🛒"],[/work|office|email/,"💼"],[/save|budget|money|finance/,"💰"],[/medicine|vitamin|pill/,"💊"],[/call|family|friend/,"📞"]].find(([a])=>a.test(e))?.[1]||"✨"}var qe=[{name:"Drink water",icon:"💧"},{name:"Morning walk",icon:"🚶"},{name:"Read 10 pages",icon:"📖"},{name:"Meditation",icon:"🧘"}],he=document.getElementById("welcome"),ze=!1,J=new Set;function Ve(t=!1){document.getElementById("welcomeContent").innerHTML=t?`
    <h1 id="welcomeHeading" tabindex="-1">Choose your activities</h1>
    <p>Pick a few to start. You can add more anytime.</p>
    <div class="welcome-choices">${qe.map(({name:e,icon:n},a)=>`
      <label class="welcome-choice">
        <span aria-hidden="true">${n}</span><span>${e}</span>
        <input type="checkbox" data-starter="${a}" ${J.has(a)?"checked":""}>
      </label>`).join("")}</div>
    <button class="btn welcome-primary" type="button" data-welcome="finish">Go to Home</button>
    <button class="welcome-secondary" type="button" data-welcome="back">Back</button>`:`
    <h1 id="welcomeHeading" tabindex="-1">Welcome to Evola</h1>
    <p>Tap to complete your daily activities and see your progress over time.</p>
    <button class="btn welcome-primary" type="button" data-welcome="choose">Get started</button>
    <button class="welcome-secondary" type="button" data-welcome="skip">Skip setup</button>`,document.getElementById("welcomeHeading")?.focus({preventScroll:!0})}function fe(t=!1,e=!1){ze=t,J=new Set([0,1]),he.hidden=!1,document.body.classList.add("welcome-open"),document.querySelector("main").inert=!0,document.querySelector("nav.bottom").inert=!0,Ve(e)}function $t(t){if(he.hidden=!0,document.body.classList.remove("welcome-open"),document.querySelector("main").inert=!1,document.querySelector("nav.bottom").inert=!1,ze){document.querySelector('[data-action="welcome"]')?.focus();return}let e=!1;try{e=localStorage.getItem("evola_v1")!==null}catch{}e||(l.habits=t?qe.flatMap((n,a)=>J.has(a)?[{...n,id:a+1,days:[1,1,1,1,1,1,1],paused:!1,created:d,reminder:!1,time:"07:00",skips:[]}]:[]):[],A());try{localStorage.setItem("evola_welcome_seen_v1","yes"),localStorage.setItem("evola_setup_done_v1","yes")}catch{}M="Home",C="list",c(),window.scrollTo(0,0),document.querySelector('[data-action="add"]')?.focus({preventScroll:!0})}he.addEventListener("change",t=>{let e=t.target.closest("[data-starter]");if(!e)return;let n=Number(e.dataset.starter);e.checked?J.add(n):J.delete(n)});he.addEventListener("click",t=>{let e=t.target.closest("[data-welcome]")?.dataset.welcome;(e==="choose"||e==="back")&&Ve(e==="choose"),(e==="finish"||e==="skip")&&$t(e==="finish")});function Ge(t){let[e,n]=t.split(":").map(Number);return l.settings.timeFormat==="24"?t:`${e%12||12}:${String(n).padStart(2,"0")} ${e<12?"AM":"PM"}`}document.addEventListener("input",({target:t})=>{t.id==="editTime"&&t.value&&(document.getElementById("reminderTimeLabel").textContent=Ge(t.value))});var Ie;function Z(){let t=Le(),e=v(t);if(e!==d){let s=d;u=t,d=e,F=N(u),I.clear(),h===s&&x===0&&(h=d),C==="list"&&c()}clearTimeout(Ie);let n=new Date,a=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);Ie=setTimeout(Z,Math.max(1e3,a-n+100))}window.addEventListener("focus",Z);window.addEventListener("pageshow",Z);document.addEventListener("visibilitychange",()=>{document.hidden||Z()});Z();document.getElementById("topSettings").addEventListener("click",()=>{M="Settings",c(),window.scrollTo(0,0)});c();try{localStorage.getItem("evola_setup_done_v1")!=="yes"&&fe(!1,localStorage.getItem("evola_welcome_seen_v1")==="yes")}catch{fe()}async function xt(t){if(!t)return;let e=document.getElementById("backup-message");try{let n=await Se(t);if(document.getElementById("backup-file").value="",!window.confirm("Replace this browser’s activities and history with the backup?"))return;localStorage.setItem("evola_v1",JSON.stringify(n)),l=ye(n),F=N(u),x=0,h=d,se="",I.clear(),c(),document.getElementById("backup-message").textContent="Backup restored."}catch(n){e.textContent=n.message}}document.addEventListener("keydown",t=>{if(!t.target.closest(".drag-handle")||!["ArrowUp","ArrowDown"].includes(t.key))return;let e=t.target.closest("[data-sort-id]"),n=[...e.parentElement.querySelectorAll("[data-sort-id]")],a=n[n.indexOf(e)+(t.key==="ArrowUp"?-1:1)];if(t.preventDefault(),!a)return;let s=Number(e.dataset.sortId);We(s,Number(a.dataset.sortId)),document.querySelector(`[data-sort-id="${s}"] .drag-handle`)?.focus(),document.getElementById("app-status").textContent="Activity moved."});
