var te=e=>{if(typeof e!="string"||!/^\d{4}-\d{2}-\d{2}$/.test(e))return!1;let t=new Date(`${e}T12:00:00Z`);return Number.isFinite(t.getTime())&&t.getUTCFullYear()===Number(e.slice(0,4))&&t.getUTCMonth()+1===Number(e.slice(5,7))&&t.getUTCDate()===Number(e.slice(8,10))},G=e=>e!==null&&typeof e=="object"&&!Array.isArray(e),Qe=e=>Array.isArray(e)&&e.length===7&&e.every(t=>[0,1,!1,!0].includes(t)),et=e=>e===void 0||Array.isArray(e)&&e.every(te),Ae=e=>G(e)&&Qe(e.days)&&typeof e.paused=="boolean"&&et(e.skips);function ye(e){return G(e)&&G(e.records)&&G(e.settings)&&Array.isArray(e.habits)&&e.habits.every(t=>Ae(t)&&Number.isSafeInteger(t.id)&&t.id>0&&typeof t.name=="string"&&t.name.trim().length>0&&typeof t.icon=="string"&&(t.created===void 0||te(t.created))&&(t.time===void 0||/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.time))&&(t.reminder===void 0||typeof t.reminder=="boolean")&&(t.scheduleHistory===void 0||Array.isArray(t.scheduleHistory)&&t.scheduleHistory.every(n=>Ae(n)&&te(n.effective))))&&new Set(e.habits.map(t=>t.id)).size===e.habits.length&&Object.entries(e.records).every(([t,n])=>te(t)&&G(n)&&Object.entries(n).every(([a,s])=>/^[1-9]\d*$/.test(a)&&Number.isSafeInteger(Number(a))&&typeof s=="boolean"))}async function Ie(e){if(e.size>2e7)throw new Error("This backup is too large.");let t;try{t=JSON.parse(await e.text())}catch{throw new Error("Choose a valid Evola JSON backup.")}let n=t?.format==="evola"&&t.version===1?t.data:t;if(!ye(n))throw new Error("This file does not contain a supported Evola backup.");return n}function Te(e){let t=new Blob([JSON.stringify({format:"evola",version:1,data:e},null,2)],{type:"application/json"}),n=URL.createObjectURL(t),a=document.createElement("a");a.href=n,a.download="evola-backup.json",a.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}var y=e=>[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("-"),Re=()=>{let e=new Date;return e.setHours(12,0,0,0),e},d=Re(),l=y(d),be={reminders:!0,summary:!1,weekStart:"monday",timeFormat:"12",strikeStyle:"simple",iconStyle:"duotone",strikeWidth:2,strikeSparkles:!1},tt=[["Drink water · 3L","💧"],["Morning walk","🚶"],["Read 10 pages","📖"],["Meditation","🧘"],["Face wash","✨"],["Workout","💪"],["Healthy breakfast","🍎"],["Journal","📝"]],Le=()=>({habits:tt.map((e,t)=>({id:t+1,name:e[0],icon:e[1],days:[1,1,1,1,1,1,1],paused:!1,created:l})),records:{},settings:{...be},skips:{}});function Se(e){e.settings={...be,...e.settings};for(let t of["reminders","summary"])typeof e.settings[t]!="boolean"&&(e.settings[t]=be[t]);return["monday","sunday"].includes(e.settings.weekStart)||(e.settings.weekStart="monday"),["12","24"].includes(e.settings.timeFormat)||(e.settings.timeFormat="12"),["outline","duotone"].includes(e.settings.iconStyle)||(e.settings.iconStyle="duotone"),["simple","adaptive"].includes(e.settings.strikeStyle)||(e.settings.strikeStyle="simple"),e.settings.strikeWidth=Math.max(1,Math.min(5,Number(e.settings.strikeWidth)||2)),e.settings.strikeSparkles=e.settings.strikeSparkles===!0,e}var r,oe="";try{let e=localStorage.getItem("evola_v1"),t=e===null?Le():JSON.parse(e);if(!ye(t))throw new Error("Invalid saved routine");r=Se(t)}catch{r=Le(),oe="Saved activities could not be loaded. Import your Evola backup from Settings to recover them."}var Ce=e=>(e.getDay()+(r.settings.weekStart==="sunday"?0:6))%7,O=e=>{let t=new Date(e.getFullYear(),e.getMonth(),e.getDate());return t.setDate(t.getDate()-Ce(t)),t},nt=()=>r.settings.weekStart==="sunday"?["S","M","T","W","T","F","S"]:["M","T","W","T","F","S","S"],He=e=>Date.UTC(e.getFullYear(),e.getMonth(),e.getDate()),F=O(d),$="list",i=null,ne=null,Y=!1,A=new Date(d.getFullYear(),d.getMonth(),1),Z=!1,ae=0,se=!1,re=!1,T=!1,m="Home",at="all",v=!1;var f="week",k=0,_=0,h=l,S=!1,ie=!1,le=!1,j=e=>{e?L.delete(e):L.clear();try{localStorage.setItem("evola_v1",JSON.stringify(r))}catch(t){console.warn("Evola could not save locally",t)}},w=e=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),N=e=>new Date(e+"T12:00:00"),We=e=>(e.getDay()+6)%7,st=(e,t)=>{let n;for(let a of e.scheduleHistory??[])a.effective<=t&&(!n||n.effective<=a.effective)&&(n=a);return n??e},qe=(e,t,n)=>{if(e.created&&t<e.created)return!1;let a=st(e,t);return!a.paused&&!!(a.days||e.days)[n]&&!a.skips?.includes(t)},he=(e,t)=>qe(e,y(t),We(t)),$e=()=>r.habits.filter(e=>he(e,d)),J=(e,t)=>r.records[t]?.[e.id]===!0,it=(e,t,n)=>{t>l||(r.records[t]??={},r.records[t][e]=n,j(t),u())},ot=e=>r.habits.filter(t=>he(t,e)),L=new Map;function R(e){let t=y(e),n=L.get(t);if(n)return n;let a=We(e),s=r.records[t],o=0,g=0;for(let c of r.habits)qe(c,t,a)&&(o++,s?.[c.id]===!0&&g++);let p={total:o,done:g,rate:o?Math.round(g/o*100):0};return L.size>=4096&&L.delete(L.keys().next().value),L.set(t,p),p}var rt=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"}),lt=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),dt=new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric"}),ct=new Intl.DateTimeFormat("en-GB",{weekday:"short"}),ut=new Intl.DateTimeFormat("en-GB",{month:"short"}),de=e=>rt.format(e),ce=e=>lt.format(e),z=(e,t)=>{let n=new Date(e);return n.setDate(n.getDate()+t),n},pt=[["Home","house"],["Progress","chart-no-axes-column"]],Ne;function ht(){Ne!==m&&(Ne=m,document.getElementById("nav").innerHTML=pt.map(([e,t])=>`<button class="nav ${e===m?"active":""}" data-page="${e}"${e===m?' aria-current="page"':""}><span class="ico" aria-hidden="true">${b(t)}</span>${e}</button>`).join(""))}var Be=!1,X=null;document.addEventListener("toggle",e=>{e.target.id==="completedTasks"&&(Be=e.target.open)},!0);var gt={"💧":`<svg aria-hidden="true" focusable="false" class="activity-svg"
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
`},vt=[["💧","Water"],["🚶","Walk"],["📖","Read"],["🧘","Yoga"],["🪷","Meditation"],["✨","General"],["🫧","Skincare"],["💪","Workout"],["🏋️","Gym"],["🍎","Fruit"],["🍳","Meal"],["📝","Journal"],["✍️","Write"],["🏃","Run"],["🚴","Cycle"],["🏊","Swim"],["📚","Study"],["😴","Sleep"],["🌅","Wake up"],["🧹","Clean"],["💻","Code"],["🎵","Music"],["🌱","Garden"],["🐾","Pet"],["🛒","Shopping"],["💼","Work"],["💰","Budget"],["💊","Medicine"],["📞","Call"],["☕","Coffee"],["🥗","Salad"],["🥕","Vegetables"],["💌","Email"],["🎨","Art"],["📷","Photography"],["🎮","Gaming"],["🧩","Puzzles"],["🎯","Goals"],["🦷","Dental care"],["❤️","Health"],["🩺","Checkup"],["🏠","Home"],["🧺","Laundry"],["🚌","Travel"],["🌐","Language"],["📐","Practice"],["🕒","Time"],["🤝","Help"]];function b(e){return gt[e]||w(e)}function mt(){if($==="edit")return wt();if($==="schedule")return ft();let e=R(d),t=v?r.habits:$e().filter(s=>!J(s,l)),n=v?[]:$e().filter(s=>J(s,l)),a=v?"Drag to reorder · Tap to edit.":"Tap an activity to complete it. Undo from Completed.";return`<section class="card today-card ${v?"is-managing":""}">
    <div class="head today-head">
      <div><h1 class="title today-title">${v?"Manage activities":"Today"}</h1><div class="muted">${v?r.habits.length+" activities":ce(d)}</div></div>
      <div class="home-activity-actions">
        <button class="btn outline tiny" data-action="manage" aria-pressed="${v}">${v?"Done":"Manage"}</button>
        <button class="btn tiny" data-action="add" aria-label="Add activity">+ Add</button>
      </div>
    </div>
    ${v?"":`<div class="home-summary"><div class="today-count">${e.done} of ${e.total} complete</div><span class="home-rate">${e.rate}%</span></div>
    <div class="progress today-track" role="progressbar" aria-label="Today's activities completed" aria-valuenow="${e.rate}"><div style="width:${e.rate}%"></div></div>
    `}<div class="home-section-line"><h2>${v?"Your routine":"Up next"}</h2><span class="muted">${v?t.length:e.total-e.done}${v?" activities":" left"}</span></div><p class="muted home-hint">${a}</p>
    <div class="today-list">${t.map(s=>{let o=!v&&J(s,l),g=`<span class="activity-icon" aria-hidden="true">${b(s.icon)}</span>
        <span class="label">${w(s.name)}${v?`<small class="manage-frequency">${s.paused?"Paused · ":""}${s.days.every(Boolean)?"Daily":s.days.join("")==="1111100"?"Weekdays":s.days.map((p,c)=>p?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][c]:null).filter(Boolean).join(", ")}</small>`:""}</span>`;return`<div class="activity sortable-row home-activity ${o?"done":""}" data-sort-id="${s.id}">
        ${v?`<span class="drag-handle" role="button" aria-label="Move ${w(s.name)} with the up or down arrow keys" tabindex="0">${b("grip-vertical")}</span><button type="button" class="home-checkin home-manage-name" data-edit="${s.id}" aria-label="Edit ${w(s.name)}">${g}</button>`:`<button type="button" class="home-checkin activity-toggle ${o?"is-complete":""}" data-home-complete="${s.id}" aria-pressed="${o}" aria-label="${o?"Undo completion of":"Complete"} ${w(s.name)}">${g}</button>`}
        ${v?`
          <button class="home-edit" data-edit="${s.id}" aria-label="Edit ${w(s.name)}">${b("ellipsis")}</button>`:""}
      </div>`}).join("")||`<div class="home-empty"><strong>${e.total?"All done for today":"Start your routine"}</strong><span>${e.total?"Your completed activities are saved below.":"Add an activity to get started."}</span></div>`}</div>
  ${v&&X?'<div class="manage-undo"><span class="muted">Activity moved</span><button class="btn outline tiny" data-action="undo-move">Undo move</button></div>':""}</section>${!v&&n.length?`<details id="completedTasks" class="card completed-card" ${Be?"open":""}><summary><span class="title">Completed</span><span class="completed-count muted">${n.length}</span><span class="completed-chevron" aria-hidden="true"></span></summary><p class="muted completed-hint">Tap anywhere on a row to undo.</p><div class="today-list">${n.map(s=>`<div class="activity home-activity done"><button type="button" class="home-checkin activity-toggle is-complete" data-home-complete="${s.id}" aria-pressed="true" aria-label="Undo completion of ${w(s.name)}"><span class="activity-icon">${b(s.icon)}</span><span class="label">${w(s.name)}</span><span class="completed-undo" aria-hidden="true">Undo</span></button></div>`).join("")}</div></details>`:""}`}function ft(){let e=A.getFullYear(),t=A.getMonth(),n=(new Date(e,t,1).getDay()+6)%7,a=new Date(e,t+1,0).getDate(),s=i.days.filter(Boolean).length,o=i.skips||[],g=s===7?"daily":i.days.every((p,c)=>p===(c<5?1:0))?"weekdays":"custom";return`<div class="subhead"><button class="backbtn" data-action="back-edit" aria-label="Back to edit">←</button><h2>Activity Schedule</h2></div><section class="card editcard"><div class="muted">Choose when to track this activity</div><h3 class="sectitle">Repeat</h3><div class="seg">${[["daily","Daily"],["weekdays","Weekdays"],["custom","Custom"]].map(([p,c])=>`<button data-repeat="${p}" class="${q===p?"active":""}">${c}</button>`).join("")}</div><div class="head topspace"><h3 class="sectitle">Active days</h3><span class="muted">${s} days / week</span></div><div class="daysrow">${["M","T","W","T","F","S","S"].map((p,c)=>`<button data-day="${c}" class="daypill ${i.days[c]?"on":""}" aria-pressed="${!!i.days[c]}">${p}</button>`).join("")}</div><div class="divider"></div><button class="setting-link" data-action="calendar-toggle"><span class="setting-icon">▦</span><span class="grow"><b>Skip specific dates</b><small>${o.length} dates excluded</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${Z?"rotate(180deg)":"none"}"><path d="m6 9 6 6 6-6"/></svg></button>${Z?`<div class="exception-calendar"><div class="calendar-head"><button class="btn ghost" data-action="schedule-prev" aria-label="Previous month">‹</button><b>${A.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</b><button class="btn ghost" data-action="schedule-next" aria-label="Next month">›</button>${e!==d.getFullYear()||t!==d.getMonth()?'<button class="btn outline tiny" data-action="schedule-today">Today</button>':""}</div>${re?`<input type="month" class="track-calendar-input" id="historyMonthPicker" value="${e}-${String(t+1).padStart(2,"0")}" max="${l.slice(0,7)}">`:""}<div class="cal">${["M","T","W","T","F","S","S"].map(p=>`<span class="dow">${p}</span>`).join("")}${Array.from({length:n},()=>"<span></span>").join("")}${Array.from({length:a},(p,c)=>{let x=y(new Date(e,t,c+1));return`<button class="exception-day ${o.includes(x)?"skipped":""}" data-skip="${x}" aria-pressed="${o.includes(x)}">${c+1}</button>`}).join("")}</div><p class="note">Tap a date to skip it. Tap again to restore.</p></div>`:""}<button class="btn fullbtn" data-action="save-schedule" ${s?"":"disabled"}>Save schedule</button></section>`}function wt(){let e=Y?"Add activity":"Edit activity",t=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],n=[...i.skips??[]].sort();return`<section class="card editcard activity-editor">
    <header class="activity-editor-header">
      <button type="button" class="backbtn" data-action="back-list" aria-label="Back to Home">←</button>
      <h1>${e}</h1>
    </header>
    <label class="editor-label" for="editName">Activity name</label>
    <div class="editor-name">
      <span id="suggestedIcon" aria-hidden="true">${b(i.iconManual?i.icon:Y?pe(i.name):i.icon)}</span>
      <input id="editName" class="field" maxlength="80" value="${w(i.name)}" placeholder="Activity name">
    </div>
    <details class="activity-icon-picker"><summary>Change icon</summary><button type="button" class="btn outline tiny" data-action="auto-icon">Suggest from activity name</button><div class="activity-icon-grid">${vt.map(([a,s])=>`<button type="button" data-pick-icon="${w(a)}" aria-label="Choose ${s} icon" aria-pressed="${i.icon===a}">${b(a)}<small>${s}</small></button>`).join("")}</div></details><fieldset class="editor-repeat">
      <legend>Repeat on</legend>
      <div class="editor-days">${t.map((a,s)=>`<label class="editor-day">
        <input type="checkbox" class="sr-only" data-editor-day aria-label="${a}" ${i.days[s]?"checked":""}>
        <span aria-hidden="true">${a.slice(0,2)}</span>
      </label>`).join("")}</div>
    </fieldset>
    <details id="editSkippedDates" class="editor-skips">
      <summary><span>Skipped dates</span><span class="muted">${n.length||"None"}</span></summary>
      <label for="editSkipDate" class="editor-label">Choose a date to skip</label>
      <div class="editor-skip-entry">
        <input id="editSkipDate" class="field" type="date" min="${l}">
        <button type="button" class="btn outline tiny" data-action="add-skip-date" aria-label="Add skipped date">Add</button>
      </div>
      ${n.length?`<ul class="editor-skip-list">${n.map(a=>`<li>
        <span>${de(N(a))}</span>
        <button type="button" class="btn ghost tiny" data-skip="${w(a)}" aria-label="Remove ${de(N(a))}">Remove</button>
      </li>`).join("")}</ul>`:""}
    </details>
    <div class="editor-options">
      <label class="setting-row"><b>Reminder</b><input type="checkbox" class="switch" role="switch" id="editReminder" ${i.reminder?"checked":""}></label>
      <label class="setting-row editor-time" ${i.reminder?"":"hidden"}><span>Reminder time <small id="reminderTimeLabel" class="muted">${Ke(i.time||"07:00")}</small></span><input type="time" id="editTime" class="field timefield" value="${w(i.time||"07:00")}" ${i.reminder?"":"disabled"}></label>
      <p class="muted small">Reminder times are saved here. This version does not send notifications.</p>
      <label class="setting-row"><b>Pause activity</b><input type="checkbox" class="switch" role="switch" id="editPaused" ${i.paused?"checked":""}></label>
    </div>
    <p id="editError" class="editor-error" role="alert" hidden></p>
    <button class="btn fullbtn" data-action="save-edit">${Y?"Add activity":"Save changes"}</button>
    ${Y?"":'<button class="deletebtn" data-action="ask-delete">Delete activity</button>'}
    ${ue?`<div class="insight">Delete this activity and its history?
      <div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-delete">Cancel</button><button class="btn tiny" data-action="delete-edit">Delete</button></div>
    </div>`:""}
  </section>`}function ge(e=k){let t,n;return f==="week"?(t=z(O(d),e*7),n=z(t,6)):f==="month"?(t=new Date(d.getFullYear(),d.getMonth()+e,1),n=new Date(t.getFullYear(),t.getMonth()+1,0)):(t=new Date(d.getFullYear()+e,0,1),n=new Date(d.getFullYear()+e,11,31)),{start:t,end:n,valid:t<=d}}function yt(e){let t=ge(e);if(!t.valid)return{rate:null,done:0,total:0};let n=0,a=0;for(let s=new Date(t.start);s<=t.end&&s<=d;s=z(s,1)){let o=R(s);n+=o.total,a+=o.done}return{rate:n?Math.round(a/n*100):null,done:a,total:n}}function kt(e){if(e>d)return"future";let t=R(e);return t.total?t.done===t.total?"completed":t.done>0?"partial":y(e)===l?"today":"missed":"rest"}function ze(e,t){if(!he(e,t))return"rest";let n=y(t);return J(e,n)?"completed":n<l?"missed":"pending"}var bt={completed:{label:"Completed",symbol:"✓"},missed:{label:"Missed",symbol:"×"},pending:{label:"Pending",symbol:""},partial:{label:"Partially completed",symbol:"◐"},rest:{label:"Not scheduled",symbol:"–"}};function Ve(e){let{label:t,symbol:n}=bt[e];return`<span class="status-box ${e}" role="img" aria-label="${t}" title="${t}">${e==="missed"?'<span aria-hidden="true">×</span>':""}</span>`}function $t(e){let t=ge();return`<div class="global-nav-head"><b class="title">${e}</b><div class="global-view-switch" role="group" aria-label="Progress and calendar period">${["week","month","year"].map(n=>`<button class="${f===n?"active":""}" data-period="${n}" aria-label="${n}" aria-pressed="${f===n}">${n[0].toUpperCase()+n.slice(1)}</button>`).join("")}</div></div><div class="global-date-nav"><button class="global-arrow" data-action="prev-period" aria-label="Previous ${f}">‹</button><button class="global-date-label" data-action="period-picker" aria-label="Choose period">${f==="year"?t.start.getFullYear():f==="month"?t.start.toLocaleDateString("en-GB",{month:"long",year:"numeric"}):`${de(t.start)} – ${de(t.end)}`}</button><button class="global-arrow" data-action="next-period" aria-label="Next ${f}" ${k>=0?"disabled":""}>›</button></div>${k!==0?'<div class="global-today-wrap"><button type="button" class="global-today" data-action="period-today">Today</button></div>':""}${T?`<input type="date" class="track-calendar-input" id="periodDatePicker" aria-label="Choose date" value="${h||y(t.start)}" max="${l}">`:""}`}function Pe(e){let t=k+e;if(e>0&&t>0||t===k)return;let{start:n}=ge(t),a=Ce(h?N(h):d);h=t===0?l:y(f==="week"?z(n,a):n),S=!1,T=!1,k=t}function xt(e){let t=Array.from({length:7},(a,s)=>z(e,s)),n=r.habits.filter(a=>t.some(s=>he(a,s)));return`<div class="weekly-detail"><div class="weekly-names"><div class="weekly-label">Activity</div>${n.map(a=>`<div class="weekly-name"><span>${b(a.icon)}</span><span title="${w(a.name)}">${w(a.name)}</span></div>`).join("")}</div><div class="weekly-scroll" id="weeklyDetailScroll"><div class="weekly-days"><div class="weekly-row weekly-header">${t.map(a=>{let s=y(a),o=R(a),g=s>l?"Upcoming":o.total?`${o.done} of ${o.total} completed`:"Not scheduled";return`<button class="weekly-day ${s===l?"today":""} ${s===h?"selected":""}" data-date-select="${s}" aria-label="${ce(a)}, ${g}" aria-pressed="${s===h}"${s===l?' aria-current="date"':""}><span>${ct.format(a).slice(0,1)}</span><b>${a.getDate()}</b><small>${s>l||!o.total?"—":o.rate+"%"}</small></button>`}).join("")}</div>${n.map(a=>`<div class="weekly-row">${t.map(s=>`<div class="weekly-cell ${y(s)===l?"today":""} ${y(s)===h?"selected":""}">${Ve(ze(a,s))}</div>`).join("")}</div>`).join("")}</div></div></div>${n.length?"":'<p class="muted">No activities scheduled this week.</p>'}`}function Mt(){return'<div class="progress-legend" aria-label="Progress colors"><span><i class="legend-completed"></i>Completed</span><span><i class="legend-partial"></i>In progress · light to dark</span><span><i class="legend-missed" aria-hidden="true">×</i>Missed</span></div>'}function Fe(e){let t=yt(k);if(e==="score")return`<div class="activity-progress-card">${$t("Progress")}<div class="simple-progress-score" aria-live="polite"><div><span>${t.total?`${t.done} of ${t.total} check-ins`:"No check-ins scheduled"}</span><small>${k===0?"Scheduled through today":"Scheduled in this period"}</small></div><strong>${t.rate==null?"—":t.rate+"%"}</strong></div></div>`;let n=ge(),a="";if(f==="week"&&(a=xt(n.start)),f==="month"){let x=Ce(n.start),B=n.end.getDate();a=`<div class="cal">${nt().map(D=>`<div class="dow">${D}</div>`).join("")}${Array.from({length:x},()=>"<span></span>").join("")}${Array.from({length:B},(D,W)=>{let M=new Date(n.start.getFullYear(),n.start.getMonth(),W+1),E=y(M),H=kt(M),P=R(M),ee=H==="future"?"Upcoming":P.total?`${P.done} of ${P.total} completed`:"Not scheduled";return`<button class="date ${H} ${h===E?"selected":""}" style="--partial-strength:${10+P.rate*.3}%" data-date-select="${E}" aria-label="${ce(M)}, ${ee}" aria-pressed="${h===E}"${E===l?' aria-current="date"':""}><span>${M.getDate()}</span>${H==="missed"?'<small class="missed-mark" aria-hidden="true">×</small>':""}</button>`}).join("")}</div>`}f==="year"&&(a=`<div class="year-grid" role="group" aria-label="Months of ${n.start.getFullYear()}">${Array.from({length:12},(x,B)=>{let D=new Date(n.start.getFullYear(),B,1),W=new Date(D.getFullYear(),B+1,0),M=0,E=0;for(let U=new Date(D);U<=W&&U<=d;U=z(U,1)){let je=R(U);M+=je.total,E+=je.done}let H=M?Math.round(E/M*100):null,P=h&&N(h).getFullYear()===D.getFullYear()&&N(h).getMonth()===B,ee=H===null?"no-data":E===M?"full":E?"some":"none",we=D>d;return`<button type="button" class="year-month ${ee} ${P?"selected":""}" style="--partial-strength:${10+(H||0)*.3}%" data-month-select="${B}" aria-label="View ${dt.format(D)}, ${we?"Upcoming":M?`${E} of ${M} completed`:"No scheduled check-ins"}" aria-pressed="${!!P}"${we?" disabled":""}><span class="year-month-name">${ut.format(D)}</span>${ee==="none"?'<span class="missed-mark" aria-hidden="true">×</span>':""}<strong>${H===null?"—":H+"%"}</strong><small>${we?"Upcoming":M?`${E} / ${M}`:"No data"}</small></button>`}).join("")}</div>`);let s=h?N(h):null,o=s&&y(s)>=y(n.start)&&y(s)<=y(n.end),g=s?R(s):null,p=h>l,c=o&&f==="month"?`<div class="detail simple-date-detail"><button class="detailhead" data-action="expand" aria-expanded="${S}" aria-controls="progressDayDetails"><b class="small">${ce(s)}</b><span class="detail-count">${p?"Upcoming":g.total?`${g.done} of ${g.total}`:"Not scheduled"}</span>${b("chevron-down")}</button><div id="progressDayDetails"${S?"":" hidden"}>${ot(s).map(x=>`<div class="detailrow"><span class="progress-activity">${b(x.icon)}<span>${w(x.name)}</span></span>${Ve(ze(x,s))}</div>`).join("")||'<p class="muted">No activities scheduled for this day.</p>'}</div></div>`:"";return`<div class="activity-calendar-card">${a}${Mt()}${c}</div>`}function St(){return`<section class="card unified-progress-card" data-progress-view="${f}">${Fe("score")}${Fe("calendar")}</section>`}function Ct(){let e=r.settings;return`<section class="card settings-card"><div class="head"><div class="title">Settings</div><button class="btn outline tiny" data-page="Home">← Back</button></div><div class="muted topspace">Personalize your Evola experience</div><div class="divider"></div>${Bt()}<div class="section">NOTIFICATIONS</div><p class="muted notification-note">Preferences only. Notifications are not sent yet.</p><label class="setting-row"><span><div class="setting-label">${b("bell")} Daily reminders</div><div class="muted">Activity reminder preference</div></span><input class="switch" type="checkbox" data-setting="reminders" ${e.reminders?"checked":""}></label><label class="setting-row"><span><div class="setting-label">${b("chart-no-axes-column")} Daily summary</div><div class="muted">Daily completion recap preference</div></span><input class="switch" type="checkbox" data-setting="summary" ${e.summary?"checked":""}></label><div class="divider"></div><div class="section">PREFERENCES</div><div class="setting-row"><span class="setting-label">${b("calendar-days")} Start of week</span><select class="field" data-setting="weekStart" aria-label="Start of week"><option value="monday" ${e.weekStart==="monday"?"selected":""}>Monday</option><option value="sunday" ${e.weekStart==="sunday"?"selected":""}>Sunday</option></select></div><div class="setting-row"><span class="setting-label">${b("clock")} Time format</span><select class="field" data-setting="timeFormat" aria-label="Time format"><option value="12" ${e.timeFormat==="12"?"selected":""}>12-hour</option><option value="24" ${e.timeFormat==="24"?"selected":""}>24-hour</option></select></div><div class="divider"></div><div class="section">DATA & APP</div><div class="setting-row"><div><div class="setting-label">Activity backup</div><div class="muted">Move your routine and history between browsers.</div></div><div class="btnrow"><button class="btn outline tiny" data-action="export-backup">Export</button><button class="btn outline tiny" data-action="import-backup">Import</button></div></div><input type="file" id="backup-file" accept=".json,application/json" hidden><p id="backup-message" class="small" role="status"></p><div class="setting-row"><span class="setting-label"><svg class="evola-sprout-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 52V29"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#DDF2E7"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9EBD7"/><path d="M23 52H39"/></svg> View welcome</span><button class="btn outline tiny" data-action="welcome">Open</button></div><div class="setting-row"><span class="setting-label">${b("rotate-ccw")} Reset progress</span><button class="btn outline tiny" data-action="reset">Reset</button></div>${ie?'<div class="insight">This permanently clears locally recorded activity completions, not your routine.<div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-reset">Cancel</button><button class="btn tiny" data-action="confirm-reset">Confirm reset</button></div></div>':""}<div class="setting-row"><span class="setting-label">${b("info")} About Evola</span><button class="btn outline tiny" data-action="about">${le?"Hide":"View"}</button></div>${le?'<div class="insight">Evola helps you build routines and track consistency. Your activities are stored in this browser. Export a backup to move them to another device. Notifications are not available yet.</div>':""}</section>`}var ve={mint:"Mint",ocean:"Ocean",lavender:"Lavender",dusk:"Dusk · Dark",aurora:"Aurora",sorbet:"Sunset Sorbet",ink:"Midnight Ink",glacier:"Glacier",matcha:"Matcha",rose:"Rose Quartz",dune:"Golden Dune",orchid:"Orchid Night",lagoon:"Deep Lagoon",mono:"Graphite"};function Ue(){let e=r.settings.theme;return Object.hasOwn(ve,e)?e:"mint"}function ke(e,t,n,a){return`<details class="appearance-picker"><summary><span>${t}</span><span class="appearance-current">${w(a.find(s=>s[0]===n)?.[1]||a[0][1])}</span>${b("chevron-down")}</summary><div class="appearance-options" role="group" aria-label="${t}">${a.map(([s,o,g])=>`<button type="button" data-appearance="${e}" data-value="${s}" aria-pressed="${n===s}"><span>${w(o)}</span>${g?`<small>${w(g)}</small>`:""}</button>`).join("")}</div></details>`}function Bt(){let e=r.settings;return`<div class="section">APPEARANCE</div>${ke("theme","Theme",Ue(),Object.entries(ve))}${ke("iconStyle","Icon style",e.iconStyle,[["outline","Clean outline","Crisp, minimal icons"],["duotone","Soft duotone","Soft tint with outline icons"]])}${ke("strikeStyle","Strike style",e.strikeStyle,[["simple","Simple","Clean, thin line"],["adaptive","Adaptive","Textured, theme-colored line"]])}${e.strikeStyle==="adaptive"?`<div class="adaptive-options"><label for="strikeWidth" class="setting-row"><span>Line width</span><output>${e.strikeWidth} px</output></label><input id="strikeWidth" type="range" min="1" max="5" step="0.5" value="${e.strikeWidth}" data-setting="strikeWidth" aria-label="Adaptive strike line width"><label class="setting-row"><span>Sparkles</span><input class="switch" type="checkbox" data-setting="strikeSparkles" ${e.strikeSparkles?"checked":""}></label><div class="strike-sample" aria-hidden="true"><span class="label">Activity completed</span></div></div>`:""}<div class="divider"></div>`}function Ge(){let e=document.documentElement,t=Ue();if(e.dataset.iconStyle=r.settings.iconStyle==="outline"?"outline":"duotone",e.dataset.strikeSparkles=String(!!r.settings.strikeSparkles),e.style.setProperty?.("--strike-width",(r.settings.strikeWidth||2)+"px"),e.dataset.strikeStyle=r.settings.strikeStyle==="adaptive"?"adaptive":"simple",e.dataset.theme===t)return;e.dataset.theme=t;let n=document.querySelector('meta[name="theme-color"]');n&&(n.content=t==="mint"?"#f3f8f5":getComputedStyle(e).getPropertyValue("--theme-page").trim())}document.addEventListener("change",({target:e})=>{e.id!=="appTheme"||!Object.hasOwn(ve,e.value)||(r.settings.theme=e.value,Ge(),j())});function u(e=!1){document.documentElement.dataset.screen=m==="Home"?$:"list",Ge();let t=document.getElementById("editSkippedDates")?.open,n=document.getElementById("weeklyDetailScroll"),a=n?.querySelector(".weekly-day.selected")?.dataset.dateSelect,s=n?.scrollLeft??0,o=document.querySelector(".activity-calendar-card .global-status-guide")?.open;document.getElementById("topSettings").style.display=m==="Settings"||$!=="list"?"none":"",ht(),document.getElementById("nav").style.display=m==="Home"&&$!=="list"?"none":"",document.getElementById("view").innerHTML=(oe?`<div class="insight" role="status">${w(oe)}</div>`:"")+(m==="Home"?mt():m==="Progress"?St():Ct());let g=document.getElementById("editSkippedDates");if(g&&t&&(g.open=!0),o){let W=document.querySelector(".activity-calendar-card .global-status-guide");W&&(W.open=!0)}let p=document.getElementById("weeklyDetailScroll");if(!p)return;p.scrollLeft=s;let c=p.querySelector(".weekly-day.selected");if(!c||!e&&a===c.dataset.dateSelect)return;let x=p.getBoundingClientRect(),B=c.getBoundingClientRect();if(B.left>=x.left&&B.right<=x.right)return;let D=window.matchMedia("(prefers-reduced-motion: reduce)").matches;p.scrollTo({left:p.scrollLeft+B.left-x.left-(p.clientWidth-B.width)/2,behavior:n&&!D?"smooth":"auto"})}var me=null,De=0;function xe(e,t=!1){if(!["Home","Progress","Settings"].includes(e)||e===m)return;let n=m;m=e,$="list",S=!1,T=!1,Be=!1,u(),window.scrollTo(0,0);let a=document.getElementById("view");if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){let s=e==="Progress"?1:n==="Progress"?-1:1;a.animate?.([{transform:`translateX(${s*18}px)`,opacity:.6},{transform:"translateX(0)",opacity:1}],{duration:180,easing:"ease-out"})}t||document.querySelector(`[data-page="${e}"]`)?.focus({preventScroll:!0}),document.getElementById("app-status").textContent=e+" page"}function V(){me=null,document.getElementById("view").style.transform=""}document.addEventListener("pointerdown",e=>{if(e.isPrimary===!1){V();return}De=0;let t=e.target===document.getElementById("view")||e.target===document.body||e.target===document.documentElement||e.target.matches?.(".app,.page-stage");!["touch","pen"].includes(e.pointerType)&&!(e.pointerType==="mouse"&&e.button===0&&t)||e.isPrimary===!1||!["Home","Progress"].includes(m)||v||$!=="list"||!document.getElementById("welcome").hidden||!(e.target.closest("#view")||e.target.closest(".app")||e.target===document.body||e.target===document.documentElement)||e.target.closest("input,select,textarea,a,summary,.drag-handle,[contenteditable],.header,.app-navigation")||(me={id:e.pointerId,x:e.clientX,y:e.clientY,started:Date.now(),locked:!1})});document.addEventListener("pointermove",e=>{let t=me;if(!t||t.id!==e.pointerId)return;let n=e.clientX-t.x,a=e.clientY-t.y;if(!t.locked){if(Math.abs(a)>12&&Math.abs(a)>=Math.abs(n)){V();return}if(Math.abs(n)<14||Math.abs(n)<Math.abs(a)*1.5)return;t.locked=!0}e.cancelable&&e.preventDefault(),window.matchMedia("(prefers-reduced-motion: reduce)").matches||(document.getElementById("view").style.transform=`translateX(${Math.max(-42,Math.min(42,n*.2))}px)`)},{passive:!1});document.addEventListener("pointerup",e=>{let t=me;if(!t||t.id!==e.pointerId)return;let n=e.clientX-t.x,a=e.clientY-t.y,s=t.locked;V(),s&&(De=Date.now()+450,e.cancelable&&e.preventDefault()),!(!s||Math.abs(n)<64||Math.abs(n)<Math.abs(a)*1.5||Date.now()-t.started>1200)&&(n<0&&m==="Home"?xe("Progress",!0):n>0&&m==="Progress"&&xe("Home",!0))});document.addEventListener("pointercancel",V);document.addEventListener("click",e=>{Date.now()<De&&(e.preventDefault(),e.stopImmediatePropagation())},{capture:!0});window.addEventListener("blur",V);document.addEventListener("visibilitychange",()=>{document.hidden&&V()});document.addEventListener("click",e=>{let t=e.target.closest("button,[data-action],[data-date-select]");if(!t)return;if(t.dataset.appearance){let a=t.dataset.appearance,s=t.dataset.value;(a==="theme"?Object.hasOwn(ve,s):a==="iconStyle"?["outline","duotone"].includes(s):a==="strikeStyle"&&["simple","adaptive"].includes(s))&&(r.settings[a]=s,j(),u());return}if(t.dataset.homeComplete!==void 0){if(m!=="Home"||v||$!=="list")return;let a=Number(t.dataset.homeComplete),s=$e().find(g=>g.id===a);if(!s)return;let o=!J(s,l);it(a,l,o),document.querySelector(`[data-home-complete="${a}"]`)?.focus({preventScroll:!0}),document.getElementById("app-status").textContent=`${s.name} ${o?"completed":"restored"}.`;return}if(t.dataset.page){xe(t.dataset.page);return}if(t.dataset.filter&&(at=t.dataset.filter,u()),t.dataset.period){f=t.dataset.period,k=0,h=l,S=!1,T=!1,u(),document.querySelector(`[data-period="${f}"]`)?.focus({preventScroll:!0});return}if(t.dataset.dateSelect){h=t.dataset.dateSelect,S=!1,u(!0);let a=t.classList.contains("weekly-day")?".weekly-days":".activity-calendar-card .cal";document.querySelector(`${a} [data-date-select="${h}"]`)?.focus({preventScroll:!0});return}if(t.dataset.monthSelect!==void 0){let a=Number(t.dataset.monthSelect);if(!Number.isInteger(a)||a<0||a>11||f!=="year"||new Date(d.getFullYear()+k,a,1)>d)return;let s=d.getFullYear()+k;f="month",k=(s-d.getFullYear())*12+a-d.getMonth(),h=k===0?l:y(new Date(s,a,1)),S=!1,T=!1,u(),document.querySelector('[data-period="month"]')?.focus({preventScroll:!0});return}if(t.dataset.pickIcon){C(),i.icon=t.dataset.pickIcon,i.iconManual=!0,u();return}if(t.dataset.edit!==void 0){Ye(Number(t.dataset.edit));return}if(t.dataset.pause){let a=r.habits.find(s=>s.id===Number(t.dataset.pause));a.paused=!a.paused,j(),u()}if(t.dataset.repeat){C(),q=t.dataset.repeat,q==="daily"?i.days=[1,1,1,1,1,1,1]:q==="weekdays"?i.days=[1,1,1,1,1,0,0]:i.days.some(Boolean)||(i.days=[1,0,0,0,0,0,0]),u();return}if(t.dataset.day!==void 0){C();let a=Number(t.dataset.day);i.days[a]=i.days[a]?0:1,q="custom",u();return}if(t.dataset.skip){C();let a=t.dataset.skip;i.skips??=[],i.skips=i.skips.includes(a)?i.skips.filter(s=>s!==a):[...i.skips,a],u();return}let n=t.dataset.action;if(n){if(n==="undo-move"){if(X){let a=new Map(X.map((s,o)=>[s,o]));r.habits.sort((s,o)=>(a.get(s.id)??1e9)-(a.get(o.id)??1e9)),X=null,j(),u(),document.getElementById("app-status").textContent="Previous order restored."}return}if(n==="auto-icon"){C(),i.iconManual=!1,i.iconAuto=!0,i.icon=pe(i.name),u();return}if(n==="track-prev"&&ae--,n==="track-next"&&ae++,n==="track-today"&&(ae=0,se=!1),n==="track-calendar"&&(se=!se),n==="manage"){v=!v,u(),document.querySelector("[data-action=manage]")?.focus({preventScroll:!0});return}if(n==="back-list"){$="list",m="Home",i=null,u(),window.scrollTo(0,0);return}if(n==="back-edit"){$="edit",u(),window.scrollTo(0,0);return}if(n==="open-schedule"){C(),$="schedule",u(),window.scrollTo(0,0);return}if(n==="save-schedule"){C(),$="edit",u(),window.scrollTo(0,0);return}if(n==="calendar-toggle"&&(C(),Z=!Z),n==="schedule-today"&&(A=new Date(d.getFullYear(),d.getMonth(),1)),n==="schedule-prev"&&(A=new Date(A.getFullYear(),A.getMonth()-1,1)),n==="schedule-next"&&(A=new Date(A.getFullYear(),A.getMonth()+1,1)),n==="add-skip-date"){let a=document.getElementById("editSkipDate");if(!a.value||a.value<l||!a.checkValidity()){a.focus();return}C(),i.skips.includes(a.value)||i.skips.push(a.value),u(),document.getElementById("editSkipDate")?.focus({preventScroll:!0});return}if(n==="save-edit"){if(C(),!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(i.time||"")){if(i.reminder){let a=document.getElementById("editError");a.hidden=!1,a.textContent="Choose a valid reminder time.",document.getElementById("editTime")?.focus();return}i.time="07:00"}if(!i.name.trim()||!i.days.some(Boolean)){let a=document.getElementById("editError");a&&(a.hidden=!1,a.textContent=i.name.trim()?"Choose at least one day.":"Enter an activity name."),document.querySelector(i.name.trim()?"[data-editor-day]":"#editName")?.focus();return}if(i.name=i.name.trim(),Y){i.created=l,i.iconManual||(i.icon=pe(i.name));let a=new Set(r.habits.map(s=>s.id));for(i.id=1;a.has(i.id);)i.id++;r.habits.push(i)}else{let a=r.habits.findIndex(s=>s.id===ne);if(a>=0){let s=r.habits[a];if(JSON.stringify([s.days,s.skips,s.paused])!==JSON.stringify([i.days,i.skips,i.paused])){let g=s.scheduleHistory||[{effective:s.created||"0001-01-01",days:s.days,skips:s.skips||[],paused:s.paused}];i.scheduleHistory=[...g.filter(p=>p.effective!==l),{effective:l,days:[...i.days],skips:[...i.skips||[]],paused:i.paused}]}r.habits[a]=i}}j(),$="list",m="Home",u(),window.scrollTo(0,0);return}if(n==="ask-delete"&&(C(),ue=!0),n==="cancel-delete"&&(C(),ue=!1),n==="delete-edit"){r.habits=r.habits.filter(a=>a.id!==ne);for(let a of Object.values(r.records))delete a[ne];j(),$="list",m="Home",u(),window.scrollTo(0,0);return}if(n==="add"){Ye(null);return}if(n==="calendar-picker"&&(re=!re),n==="period-picker"&&(T=!T),n==="calendar-today"&&(_=0,h=l,S=!1),n==="prev-month"&&(_--,h="",S=!1),n==="next-month"&&_<0&&(_++,h="",S=!1),n==="period-today"&&(k=0,h=l,S=!1,T=!1),n==="prev-period"&&Pe(-1),n==="next-period"&&Pe(1),n==="expand"&&(S=!S),n==="reset"&&(ie=!0),n==="cancel-reset"&&(ie=!1),n==="confirm-reset"&&(r.records={},ie=!1,j()),n==="about"&&(le=!le),n==="export-backup"){Te(r);return}if(n==="import-backup"){document.getElementById("backup-file").click();return}if(n==="welcome"){Me(!0);return}u(),document.querySelector(`[data-action="${n}"]`)?.focus({preventScroll:!0})}});document.addEventListener("input",e=>{if(e.target.id==="strikeWidth"){let t=Math.max(1,Math.min(5,Number(e.target.value)||2));r.settings.strikeWidth=t,document.documentElement.style.setProperty("--strike-width",t+"px");let n=document.querySelector('label[for="strikeWidth"] output');n&&(n.textContent=t+" px");return}if(e.target.id==="editName"&&!i.iconManual&&(Y||i.iconAuto)){i.icon=pe(e.target.value);let t=document.getElementById("suggestedIcon");t&&(t.innerHTML=b(i.icon))}});document.addEventListener("change",e=>{let t=e.target;if(t.id==="backup-file"){Et(t.files[0]);return}if(t.id==="historyMonthPicker"&&t.value){let[n,a]=t.value.split("-").map(Number);_=(n-d.getFullYear())*12+a-1-d.getMonth(),h="",re=!1,u();return}if(t.id==="periodDatePicker"&&t.value){if(t.value>l||!t.checkValidity())return;let n=N(t.value);k=f==="week"?Math.round((He(O(n))-He(F))/6048e5):f==="month"?(n.getFullYear()-d.getFullYear())*12+n.getMonth()-d.getMonth():n.getFullYear()-d.getFullYear(),h=y(n),S=!1,T=!1,u(!0);return}if(t.id==="trackDatePicker"&&t.value){let n=O(N(t.value));ae=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(F.getFullYear(),F.getMonth(),F.getDate()))/6048e5),se=!1,u();return}if(t.id==="editReminder"){i.reminder=t.checked;let n=document.getElementById("editTime");n.disabled=!t.checked,n.closest(".editor-time").hidden=!t.checked;return}t.dataset.setting&&(r.settings[t.dataset.setting]=t.type==="checkbox"?t.checked:t.value,Se(r),t.dataset.setting==="weekStart"&&(F=O(d),k=0,h=l),j(),u())});var q="daily",ue=!1;function Ye(e){ne=e,Y=e===null;let t=r.habits.find(n=>n.id===e);i=t?JSON.parse(JSON.stringify(t)):{name:"",icon:"✨",days:[1,1,1,1,1,1,1],skips:[],paused:!1,created:l,reminder:!1,time:"07:00"},q=i.days.every(Boolean)?"daily":i.days.join("")==="1111100"?"weekdays":"custom",i.skips??=[],i.time??="07:00",i.reminder??=!1,ue=!1,Z=!1,$="edit",m="Home",u(),window.scrollTo(0,0)}function C(){if(!i)return;let e=document.querySelectorAll("[data-editor-day]");e.length&&(i.days=Array.from(e,o=>Number(o.checked)));let t=document.getElementById("editName"),n=document.getElementById("editReminder"),a=document.getElementById("editTime"),s=document.getElementById("editPaused");t&&(i.name=t.value),n&&(i.reminder=n.checked),a&&(i.time=a.value),s&&(i.paused=s.checked)}function _e(e,t){if(e===t)return;let n=r.habits.findIndex(o=>o.id===e),a=r.habits.findIndex(o=>o.id===t);if(n<0||a<0)return;X=r.habits.map(o=>o.id);let[s]=r.habits.splice(n,1);r.habits.splice(a,0,s),j(),u()}var I=null;function Ee(){I&&(I.row.parentElement.classList.remove("is-dropping"),I.row.classList.remove("dragging"),I.row.style.transform="",I.row.style.zIndex="",I.row.style.position="",document.querySelectorAll(".drop-target").forEach(e=>e.classList.remove("drop-target")),document.querySelectorAll(".sortable-row").forEach(e=>e.style.transform=""),I=null)}document.addEventListener("contextmenu",e=>{e.target instanceof Element&&e.target.closest(".drag-handle")&&e.preventDefault()});document.addEventListener("selectstart",e=>{e.target instanceof Element&&e.target.closest(".drag-handle,.sortable-row.dragging")&&e.preventDefault()});document.addEventListener("pointerdown",e=>{let t=e.target.closest(".drag-handle");if(!t||e.button!==0)return;let n=t.closest(".sortable-row");if(n){e.preventDefault(),I={id:Number(n.dataset.sortId),pointer:e.pointerId,x:e.clientX,y:e.clientY,active:!1,handle:t,row:n,target:null,scrollY:window.scrollY||0,listTop:n.parentElement.getBoundingClientRect?.().top||0,geometry:n.parentElement.querySelectorAll?[...n.parentElement.querySelectorAll(".sortable-row")].filter(a=>typeof a.getBoundingClientRect=="function").map(a=>({row:a,top:a.getBoundingClientRect().top,bottom:a.getBoundingClientRect().bottom,left:a.getBoundingClientRect().left,right:a.getBoundingClientRect().right})):[]};try{t.setPointerCapture(e.pointerId)}catch{}}});document.addEventListener("pointermove",e=>{let t=I;if(!t||e.pointerId!==t.pointer)return;let n=e.clientY-t.y+(window.scrollY||0)-t.scrollY;if(!t.active&&Math.hypot(e.clientX-t.x,n)>5&&(t.active=!0,t.row.classList.add("dragging"),t.row.style.position="relative",t.row.style.zIndex="10"),!t.active)return;e.preventDefault(),t.row.style.transform=`translateY(${n}px) scale(1)`;let a=e.clientY+(window.scrollY||0)-t.scrollY,s=t.geometry.length?t.geometry.find(c=>a>=c.top&&a<c.bottom&&e.clientX>=c.left&&e.clientX<=c.right)?.row:document.elementFromPoint(e.clientX,e.clientY)?.closest(".sortable-row");document.querySelectorAll(".drop-target").forEach(c=>c.classList.remove("drop-target")),s&&s!==t.row&&s.parentElement===t.row.parentElement?(s.classList.add("drop-target"),t.target=Number(s.dataset.sortId)):t.target=null;let o=t.row.parentElement,g=t.geometry.findIndex(c=>c.row===t.row),p=t.geometry.findIndex(c=>Number(c.row.dataset.sortId)===t.target);if(p>=0&&g>=0){let c=p>g?t.geometry[p].bottom:t.geometry[p].top;o.style.setProperty?.("--drop-y",c-t.listTop+"px"),o.classList.add("is-dropping")}else o.classList.remove("is-dropping");e.clientY<90?window.scrollBy(0,-12):e.clientY>innerHeight-105&&window.scrollBy(0,12)},{passive:!1});document.addEventListener("pointerup",e=>{let t=I;if(!t||e.pointerId!==t.pointer)return;let n=t.target,a=t.active,s=t.id;Ee(),a&&n!==null&&_e(s,n)});document.addEventListener("pointercancel",Ee);document.addEventListener("visibilitychange",()=>{document.hidden&&Ee()});function pe(e){let t=String(e||"").toLowerCase().trim();return[[/\btea\b|coffee|caffeine/,"☕"],[/salad/,"🥗"],[/vegetable|carrot/,"🥕"],[/email|inbox/,"💌"],[/paint|draw|sketch|artwork/,"🎨"],[/photo|camera/,"📷"],[/game|gaming/,"🎮"],[/puzzle|chess|sudoku/,"🧩"],[/goal|target|plan/,"🎯"],[/dentist|dental/,"🦷"],[/doctor|checkup/,"🩺"],[/laundry|washing clothes/,"🧺"],[/travel|commut|bus|train/,"🚌"],[/language|spanish|french|english|hindi/,"🌐"],[/volunteer|help|donat/,"🤝"],[/fruit|apple|banana/,"🍎"],[/wash|face|shower|bath|skincare|brush|teeth|floss|hygiene/,"🫧"],[/yoga|stretch|pilates/,"🧘"],[/meditat|mindful|breath|pray/,"🪷"],[/run|jog|sprint/,"🏃"],[/gym|workout|exercise|weight|fitness|lift/,"🏋️"],[/walk|steps|hike/,"🚶"],[/cycl|bike|bicycle/,"🚴"],[/swim/,"🏊"],[/read|book|novel/,"📖"],[/study|learn|course|homework/,"📚"],[/water|hydrat|drink/,"💧"],[/sleep|bed|rest|nap/,"😴"],[/wake|morning|sunrise/,"🌅"],[/cook|meal|breakfast|lunch|dinner|food/,"🍳"],[/clean|tidy|laundry|organize/,"🧹"],[/code|program|develop|computer/,"💻"],[/journal|write|diary/,"✍️"],[/music|sing|guitar|piano/,"🎵"],[/garden|plant|flower/,"🌱"],[/pet|dog|cat/,"🐾"],[/shop|grocery/,"🛒"],[/work|office|email/,"💼"],[/save|budget|money|finance/,"💰"],[/medicine|vitamin|pill/,"💊"],[/call|family|friend/,"📞"]].find(([a])=>a.test(t))?.[1]||"✨"}var Je=[{name:"Drink water",icon:"💧"},{name:"Morning walk",icon:"🚶"},{name:"Read 10 pages",icon:"📖"},{name:"Meditation",icon:"🧘"}],fe=document.getElementById("welcome"),Xe=!1,K=new Set;function Ze(e=!1){document.getElementById("welcomeContent").innerHTML=e?`
    <h1 id="welcomeHeading" tabindex="-1">Choose your activities</h1>
    <p>Pick a few to start. You can add more anytime.</p>
    <div class="welcome-choices">${Je.map(({name:t,icon:n},a)=>`
      <label class="welcome-choice">
        <span aria-hidden="true">${n}</span><span>${t}</span>
        <input type="checkbox" data-starter="${a}" ${K.has(a)?"checked":""}>
      </label>`).join("")}</div>
    <button class="btn welcome-primary" type="button" data-welcome="finish">Go to Home</button>
    <button class="welcome-secondary" type="button" data-welcome="back">Back</button>`:`
    <h1 id="welcomeHeading" tabindex="-1">Welcome to Evola</h1>
    <p>Tap to complete your daily activities and see your progress over time.</p>
    <button class="btn welcome-primary" type="button" data-welcome="choose">Get started</button>
    <button class="welcome-secondary" type="button" data-welcome="skip">Skip setup</button>`,document.getElementById("welcomeHeading")?.focus({preventScroll:!0})}function Me(e=!1,t=!1){Xe=e,K=new Set([0,1]),fe.hidden=!1,document.body.classList.add("welcome-open"),document.querySelector("main").inert=!0,document.querySelector("nav.app-navigation").inert=!0,Ze(t)}function Dt(e){if(fe.hidden=!0,document.body.classList.remove("welcome-open"),document.querySelector("main").inert=!1,document.querySelector("nav.app-navigation").inert=!1,Xe){document.querySelector('[data-action="welcome"]')?.focus();return}let t=!1;try{t=localStorage.getItem("evola_v1")!==null}catch{}t||(r.habits=e?Je.flatMap((n,a)=>K.has(a)?[{...n,id:a+1,days:[1,1,1,1,1,1,1],paused:!1,created:l,reminder:!1,time:"07:00",skips:[]}]:[]):[],j());try{localStorage.setItem("evola_welcome_seen_v1","yes"),localStorage.setItem("evola_setup_done_v1","yes")}catch{}m="Home",$="list",u(),window.scrollTo(0,0),document.querySelector('[data-action="add"]')?.focus({preventScroll:!0})}fe.addEventListener("change",e=>{let t=e.target.closest("[data-starter]");if(!t)return;let n=Number(t.dataset.starter);t.checked?K.add(n):K.delete(n)});fe.addEventListener("click",e=>{let t=e.target.closest("[data-welcome]")?.dataset.welcome;(t==="choose"||t==="back")&&Ze(t==="choose"),(t==="finish"||t==="skip")&&Dt(t==="finish")});function Ke(e){let[t,n]=e.split(":").map(Number);return r.settings.timeFormat==="24"?e:`${t%12||12}:${String(n).padStart(2,"0")} ${t<12?"AM":"PM"}`}document.addEventListener("input",({target:e})=>{e.id==="editTime"&&e.value&&(document.getElementById("reminderTimeLabel").textContent=Ke(e.value))});var Oe;function Q(){let e=Re(),t=y(e);if(t!==l){let s=l;d=e,l=t,F=O(d),L.clear(),h===s&&k===0&&(h=l),$==="list"&&u()}clearTimeout(Oe);let n=new Date,a=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);Oe=setTimeout(Q,Math.max(1e3,a-n+100))}window.addEventListener("focus",Q);window.addEventListener("pageshow",Q);document.addEventListener("visibilitychange",()=>{document.hidden||Q()});Q();document.getElementById("topSettings").addEventListener("click",()=>{m="Settings",u(),window.scrollTo(0,0)});u();try{localStorage.getItem("evola_setup_done_v1")!=="yes"&&Me(!1,localStorage.getItem("evola_welcome_seen_v1")==="yes")}catch{Me()}async function Et(e){if(!e)return;let t=document.getElementById("backup-message");try{let n=await Ie(e);if(document.getElementById("backup-file").value="",!window.confirm("Replace this browser’s activities and history with the backup?"))return;localStorage.setItem("evola_v1",JSON.stringify(n)),r=Se(n),F=O(d),k=0,h=l,oe="",L.clear(),u(),document.getElementById("backup-message").textContent="Backup restored."}catch(n){t.textContent=n.message}}document.addEventListener("keydown",e=>{if(!e.target.closest(".drag-handle")||!["ArrowUp","ArrowDown"].includes(e.key))return;let t=e.target.closest("[data-sort-id]"),n=[...t.parentElement.querySelectorAll("[data-sort-id]")],a=n[n.indexOf(t)+(e.key==="ArrowUp"?-1:1)];if(e.preventDefault(),!a)return;let s=Number(t.dataset.sortId);_e(s,Number(a.dataset.sortId)),document.querySelector(`[data-sort-id="${s}"] .drag-handle`)?.focus(),document.getElementById("app-status").textContent="Activity moved."});
