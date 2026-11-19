var se=e=>{if(typeof e!="string"||!/^\d{4}-\d{2}-\d{2}$/.test(e))return!1;let t=new Date(`${e}T12:00:00Z`);return Number.isFinite(t.getTime())&&t.getUTCFullYear()===Number(e.slice(0,4))&&t.getUTCMonth()+1===Number(e.slice(5,7))&&t.getUTCDate()===Number(e.slice(8,10))},J=e=>e!==null&&typeof e=="object"&&!Array.isArray(e),nt=e=>Array.isArray(e)&&e.length===7&&e.every(t=>[0,1,!1,!0].includes(t)),at=e=>e===void 0||Array.isArray(e)&&e.every(se),Le=e=>J(e)&&nt(e.days)&&typeof e.paused=="boolean"&&at(e.skips);function be(e){return J(e)&&J(e.records)&&J(e.settings)&&Array.isArray(e.habits)&&e.habits.every(t=>Le(t)&&Number.isSafeInteger(t.id)&&t.id>0&&typeof t.name=="string"&&t.name.trim().length>0&&typeof t.icon=="string"&&(t.created===void 0||se(t.created))&&(t.time===void 0||/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.time))&&(t.reminder===void 0||typeof t.reminder=="boolean")&&(t.scheduleHistory===void 0||Array.isArray(t.scheduleHistory)&&t.scheduleHistory.every(n=>Le(n)&&se(n.effective))))&&new Set(e.habits.map(t=>t.id)).size===e.habits.length&&Object.entries(e.records).every(([t,n])=>se(t)&&J(n)&&Object.entries(n).every(([a,s])=>/^[1-9]\d*$/.test(a)&&Number.isSafeInteger(Number(a))&&typeof s=="boolean"))}async function He(e){if(e.size>2e7)throw new Error("This backup is too large.");let t;try{t=JSON.parse(await e.text())}catch{throw new Error("Choose a valid Evola JSON backup.")}let n=t?.format==="evola"&&t.version===1?t.data:t;if(!be(n))throw new Error("This file does not contain a supported Evola backup.");return n}function Pe(e){let t=new Blob([JSON.stringify({format:"evola",version:1,data:e},null,2)],{type:"application/json"}),n=URL.createObjectURL(t),a=document.createElement("a");a.href=n,a.download="evola-backup.json",a.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}var f=e=>[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("-"),Ge=()=>{let e=new Date;return e.setHours(12,0,0,0),e},d=Ge(),l=f(d),xe={reminders:!0,summary:!1,weekStart:"monday",timeFormat:"12",strikeStyle:"simple",iconStyle:"duotone",strikeWidth:2,strikeSparkles:!1},st=[["Drink water · 3L","💧"],["Morning walk","🚶"],["Read 10 pages","📖"],["Meditation","🧘"],["Face wash","✨"],["Workout","💪"],["Healthy breakfast","🍎"],["Journal","📝"]],Ne=()=>({habits:st.map((e,t)=>({id:t+1,name:e[0],icon:e[1],days:[1,1,1,1,1,1,1],paused:!1,created:l})),records:{},settings:{...xe},skips:{}});function De(e){e.settings={...xe,...e.settings};for(let t of["reminders","summary"])typeof e.settings[t]!="boolean"&&(e.settings[t]=xe[t]);return["monday","sunday"].includes(e.settings.weekStart)||(e.settings.weekStart="monday"),["12","24"].includes(e.settings.timeFormat)||(e.settings.timeFormat="12"),["outline","duotone"].includes(e.settings.iconStyle)||(e.settings.iconStyle="duotone"),["simple","adaptive"].includes(e.settings.strikeStyle)||(e.settings.strikeStyle="simple"),e.settings.strikeWidth=Math.max(1,Math.min(5,Number(e.settings.strikeWidth)||2)),e.settings.strikeSparkles=e.settings.strikeSparkles===!0,e}var r,de="";try{let e=localStorage.getItem("evola_v1"),t=e===null?Ne():JSON.parse(e);if(!be(t))throw new Error("Invalid saved routine");r=De(t)}catch{r=Ne(),de="Saved activities could not be loaded. Import your Evola backup from Settings to recover them."}var Ee=e=>(e.getDay()+(r.settings.weekStart==="sunday"?0:6))%7,O=e=>{let t=new Date(e.getFullYear(),e.getMonth(),e.getDate());return t.setDate(t.getDate()-Ee(t)),t},it=()=>r.settings.weekStart==="sunday"?["S","M","T","W","T","F","S"]:["M","T","W","T","F","S","S"],Fe=e=>Date.UTC(e.getFullYear(),e.getMonth(),e.getDate()),Y=O(d),$="list",i=null,ie=null,W=!1,A=new Date(d.getFullYear(),d.getMonth(),1),ee=!1,oe=0,re=!1,ce=!1,L=!1,v="Home",ot="all",w=!1;var m="week",k=0,X=0,p=l,S=!1,le=!1,ue=!1,j=e=>{e?H.delete(e):H.clear();try{localStorage.setItem("evola_v1",JSON.stringify(r))}catch(t){console.warn("Evola could not save locally",t)}},y=e=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),N=e=>new Date(e+"T12:00:00"),Ve=e=>(e.getDay()+6)%7,rt=(e,t)=>{let n;for(let a of e.scheduleHistory??[])a.effective<=t&&(!n||n.effective<=a.effective)&&(n=a);return n??e},Ue=(e,t,n)=>{if(e.created&&t<e.created)return!1;let a=rt(e,t);return!a.paused&&!!(a.days||e.days)[n]&&!a.skips?.includes(t)},me=(e,t)=>Ue(e,f(t),Ve(t)),Me=()=>r.habits.filter(e=>me(e,d)),Z=(e,t)=>r.records[t]?.[e.id]===!0,lt=(e,t,n)=>{t>l||(r.records[t]??={},r.records[t][e]=n,j(t),c())},dt=e=>r.habits.filter(t=>me(t,e)),H=new Map;function q(e){let t=f(e),n=H.get(t);if(n)return n;let a=Ve(e),s=r.records[t],o=0,g=0;for(let u of r.habits)Ue(u,t,a)&&(o++,s?.[u.id]===!0&&g++);let h={total:o,done:g,rate:o?Math.round(g/o*100):0};return H.size>=4096&&H.delete(H.keys().next().value),H.set(t,h),h}var ct=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"}),ut=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),pt=new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric"}),ht=new Intl.DateTimeFormat("en-GB",{weekday:"short"}),gt=new Intl.DateTimeFormat("en-GB",{month:"short"}),pe=e=>ct.format(e),he=e=>ut.format(e),V=(e,t)=>{let n=new Date(e);return n.setDate(n.getDate()+t),n},vt=[["Home","house"],["Progress","chart-no-axes-column"]],Ye;function mt(){Ye!==v&&(Ye=v,document.getElementById("nav").innerHTML=vt.map(([e,t])=>`<button class="nav ${e===v?"active":""}" data-page="${e}"${e===v?' aria-current="page"':""}><span class="ico" aria-hidden="true">${b(t)}</span>${e}</button>`).join(""))}var je=!1,K=null;document.addEventListener("toggle",e=>{e.target.id==="completedTasks"&&(je=e.target.open)},!0);var wt={"💧":`<svg aria-hidden="true" focusable="false" class="activity-svg"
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
`},ft=[["💧","Water"],["🚶","Walk"],["📖","Read"],["🧘","Yoga"],["🪷","Meditation"],["✨","General"],["🫧","Skincare"],["💪","Workout"],["🏋️","Gym"],["🍎","Fruit"],["🍳","Meal"],["📝","Journal"],["✍️","Write"],["🏃","Run"],["🚴","Cycle"],["🏊","Swim"],["📚","Study"],["😴","Sleep"],["🌅","Wake up"],["🧹","Clean"],["💻","Code"],["🎵","Music"],["🌱","Garden"],["🐾","Pet"],["🛒","Shopping"],["💼","Work"],["💰","Budget"],["💊","Medicine"],["📞","Call"],["☕","Coffee"],["🥗","Salad"],["🥕","Vegetables"],["💌","Email"],["🎨","Art"],["📷","Photography"],["🎮","Gaming"],["🧩","Puzzles"],["🎯","Goals"],["🦷","Dental care"],["❤️","Health"],["🩺","Checkup"],["🏠","Home"],["🧺","Laundry"],["🚌","Travel"],["🌐","Language"],["📐","Practice"],["🕒","Time"],["🤝","Help"]];function b(e){return wt[e]||y(e)}function yt(){if($==="edit")return bt();if($==="schedule")return kt();let e=q(d),t=w?r.habits:Me().filter(s=>!Z(s,l)),n=w?[]:Me().filter(s=>Z(s,l)),a=w?"Drag to reorder · Tap to edit.":"Tap an activity to complete it. Undo from Completed.";return`<section class="card today-card ${w?"is-managing":""}">
    <div class="head today-head">
      <div><h1 class="title today-title">${w?"Manage activities":"Today"}</h1><div class="muted">${w?r.habits.length+" activities":he(d)}</div></div>
      <div class="home-activity-actions">
        <button class="btn outline tiny" data-action="manage" aria-pressed="${w}">${w?"Done":"Manage"}</button>
        <button class="btn tiny" data-action="add" aria-label="Add activity">+ Add</button>
      </div>
    </div>
    ${w?"":`<div class="home-summary"><div class="today-count">${e.done} of ${e.total} complete</div><span class="home-rate">${e.rate}%</span></div>
    <div class="progress today-track" role="progressbar" aria-label="Today's activities completed" aria-valuenow="${e.rate}"><div style="width:${e.rate}%"></div></div>
    `}<div class="home-section-line"><h2>${w?"Your routine":"Up next"}</h2><span class="muted">${w?t.length:e.total-e.done}${w?" activities":" left"}</span></div><p class="muted home-hint">${a}</p>
    <div class="today-list">${t.map(s=>{let o=!w&&Z(s,l),g=`<span class="activity-icon" aria-hidden="true">${b(s.icon)}</span>
        <span class="label">${y(s.name)}${w?`<small class="manage-frequency">${s.paused?"Paused · ":""}${s.days.every(Boolean)?"Daily":s.days.join("")==="1111100"?"Weekdays":s.days.map((h,u)=>h?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][u]:null).filter(Boolean).join(", ")}</small>`:""}</span>`;return`<div class="activity sortable-row home-activity ${o?"done":""}" data-sort-id="${s.id}">
        ${w?`<span class="drag-handle" role="button" aria-label="Move ${y(s.name)} with the up or down arrow keys" tabindex="0">${b("grip-vertical")}</span><button type="button" class="home-checkin home-manage-name" data-edit="${s.id}" aria-label="Edit ${y(s.name)}">${g}</button>`:`<button type="button" class="home-checkin activity-toggle ${o?"is-complete":""}" data-home-complete="${s.id}" aria-pressed="${o}" aria-label="${o?"Undo completion of":"Complete"} ${y(s.name)}">${g}</button>`}
        ${w?`
          <button class="home-edit" data-edit="${s.id}" aria-label="Edit ${y(s.name)}">${b("ellipsis")}</button>`:""}
      </div>`}).join("")||`<div class="home-empty"><strong>${e.total?"All done for today":"Start your routine"}</strong><span>${e.total?"Your completed activities are saved below.":"Add an activity to get started."}</span></div>`}</div>
  ${w&&K?'<div class="manage-undo"><span class="muted">Activity moved</span><button class="btn outline tiny" data-action="undo-move">Undo move</button></div>':""}</section>${!w&&n.length?`<details id="completedTasks" class="card completed-card" ${je?"open":""}><summary><span class="title">Completed</span><span class="completed-count muted">${n.length}</span><span class="completed-chevron" aria-hidden="true"></span></summary><p class="muted completed-hint">Tap anywhere on a row to undo.</p><div class="today-list">${n.map(s=>`<div class="activity home-activity done"><button type="button" class="home-checkin activity-toggle is-complete" data-home-complete="${s.id}" aria-pressed="true" aria-label="Undo completion of ${y(s.name)}"><span class="activity-icon">${b(s.icon)}</span><span class="label">${y(s.name)}</span><span class="completed-undo" aria-hidden="true">Undo</span></button></div>`).join("")}</div></details>`:""}`}function kt(){let e=A.getFullYear(),t=A.getMonth(),n=(new Date(e,t,1).getDay()+6)%7,a=new Date(e,t+1,0).getDate(),s=i.days.filter(Boolean).length,o=i.skips||[],g=s===7?"daily":i.days.every((h,u)=>h===(u<5?1:0))?"weekdays":"custom";return`<div class="subhead"><button class="backbtn" data-action="back-edit" aria-label="Back to edit">←</button><h2>Activity Schedule</h2></div><section class="card editcard"><div class="muted">Choose when to track this activity</div><h3 class="sectitle">Repeat</h3><div class="seg">${[["daily","Daily"],["weekdays","Weekdays"],["custom","Custom"]].map(([h,u])=>`<button data-repeat="${h}" class="${G===h?"active":""}">${u}</button>`).join("")}</div><div class="head topspace"><h3 class="sectitle">Active days</h3><span class="muted">${s} days / week</span></div><div class="daysrow">${["M","T","W","T","F","S","S"].map((h,u)=>`<button data-day="${u}" class="daypill ${i.days[u]?"on":""}" aria-pressed="${!!i.days[u]}">${h}</button>`).join("")}</div><div class="divider"></div><button class="setting-link" data-action="calendar-toggle"><span class="setting-icon">▦</span><span class="grow"><b>Skip specific dates</b><small>${o.length} dates excluded</small></span><svg class="manage-chevron" viewBox="0 0 24 24" aria-hidden="true" style="transform:${ee?"rotate(180deg)":"none"}"><path d="m6 9 6 6 6-6"/></svg></button>${ee?`<div class="exception-calendar"><div class="calendar-head"><button class="btn ghost" data-action="schedule-prev" aria-label="Previous month">‹</button><b>${A.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</b><button class="btn ghost" data-action="schedule-next" aria-label="Next month">›</button>${e!==d.getFullYear()||t!==d.getMonth()?'<button class="btn outline tiny" data-action="schedule-today">Today</button>':""}</div>${ce?`<input type="month" class="track-calendar-input" id="historyMonthPicker" value="${e}-${String(t+1).padStart(2,"0")}" max="${l.slice(0,7)}">`:""}<div class="cal">${["M","T","W","T","F","S","S"].map(h=>`<span class="dow">${h}</span>`).join("")}${Array.from({length:n},()=>"<span></span>").join("")}${Array.from({length:a},(h,u)=>{let x=f(new Date(e,t,u+1));return`<button class="exception-day ${o.includes(x)?"skipped":""}" data-skip="${x}" aria-pressed="${o.includes(x)}">${u+1}</button>`}).join("")}</div><p class="note">Tap a date to skip it. Tap again to restore.</p></div>`:""}<button class="btn fullbtn" data-action="save-schedule" ${s?"":"disabled"}>Save schedule</button></section>`}function bt(){let e=W?"Add activity":"Edit activity",t=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],n=[...i.skips??[]].sort();return`<section class="card editcard activity-editor">
    <header class="activity-editor-header">
      <button type="button" class="backbtn" data-action="back-list" aria-label="Back to Home">←</button>
      <h1>${e}</h1>
    </header>
    <label class="editor-label" for="editName">Activity name</label>
    <div class="editor-name">
      <span id="suggestedIcon" aria-hidden="true">${b(i.iconManual?i.icon:W?ve(i.name):i.icon)}</span>
      <input id="editName" class="field" maxlength="80" value="${y(i.name)}" placeholder="Activity name">
    </div>
    <details class="activity-icon-picker"><summary>Change icon</summary><button type="button" class="btn outline tiny" data-action="auto-icon">Suggest from activity name</button><div class="activity-icon-grid">${ft.map(([a,s])=>`<button type="button" data-pick-icon="${y(a)}" aria-label="Choose ${s} icon" aria-pressed="${i.icon===a}">${b(a)}<small>${s}</small></button>`).join("")}</div></details><fieldset class="editor-repeat">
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
        <span>${pe(N(a))}</span>
        <button type="button" class="btn ghost tiny" data-skip="${y(a)}" aria-label="Remove ${pe(N(a))}">Remove</button>
      </li>`).join("")}</ul>`:""}
    </details>
    <div class="editor-options">
      <label class="setting-row"><b>Reminder</b><input type="checkbox" class="switch" role="switch" id="editReminder" ${i.reminder?"checked":""}></label>
      <label class="setting-row editor-time" ${i.reminder?"":"hidden"}><span>Reminder time <small id="reminderTimeLabel" class="muted">${tt(i.time||"07:00")}</small></span><input type="time" id="editTime" class="field timefield" value="${y(i.time||"07:00")}" ${i.reminder?"":"disabled"}></label>
      <p class="muted small">Reminder times are saved here. This version does not send notifications.</p>
      <label class="setting-row"><b>Pause activity</b><input type="checkbox" class="switch" role="switch" id="editPaused" ${i.paused?"checked":""}></label>
    </div>
    <p id="editError" class="editor-error" role="alert" hidden></p>
    <button class="btn fullbtn" data-action="save-edit">${W?"Add activity":"Save changes"}</button>
    ${W?"":'<button class="deletebtn" data-action="ask-delete">Delete activity</button>'}
    ${ge?`<div class="insight">Delete this activity and its history?
      <div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-delete">Cancel</button><button class="btn tiny" data-action="delete-edit">Delete</button></div>
    </div>`:""}
  </section>`}function te(e=k){let t,n;return m==="week"?(t=V(O(d),e*7),n=V(t,6)):m==="month"?(t=new Date(d.getFullYear(),d.getMonth()+e,1),n=new Date(t.getFullYear(),t.getMonth()+1,0)):(t=new Date(d.getFullYear()+e,0,1),n=new Date(d.getFullYear()+e,11,31)),{start:t,end:n,valid:t<=d}}function $t(e){let t=te(e);if(!t.valid)return{rate:null,done:0,total:0};let n=0,a=0;for(let s=new Date(t.start);s<=t.end&&s<=d;s=V(s,1)){let o=q(s);n+=o.total,a+=o.done}return{rate:n?Math.round(a/n*100):null,done:a,total:n}}function xt(e){if(e>d)return"future";let t=q(e);return t.total?t.done===t.total?"completed":t.done>0?"partial":f(e)===l?"today":"missed":"rest"}function _e(e,t){if(!me(e,t))return"rest";let n=f(t);return Z(e,n)?"completed":n<l?"missed":"pending"}var Mt={completed:{label:"Completed",symbol:"✓"},missed:{label:"Missed",symbol:"×"},pending:{label:"Pending",symbol:""},partial:{label:"Partially completed",symbol:"◐"},rest:{label:"Not scheduled",symbol:"–"}};function Je(e){let{label:t,symbol:n}=Mt[e];return`<span class="status-box ${e}" role="img" aria-label="${t}" title="${t}">${e==="missed"?'<span aria-hidden="true">×</span>':""}</span>`}function St(e){let t=te();return`<div class="global-nav-head"><b class="title">${e}</b><div class="global-view-switch" role="group" aria-label="Progress and calendar period">${["week","month","year"].map(n=>`<button class="${m===n?"active":""}" data-period="${n}" aria-label="${n}" aria-pressed="${m===n}">${n[0].toUpperCase()+n.slice(1)}</button>`).join("")}</div></div><div class="global-date-nav"><button class="global-arrow" data-action="prev-period" aria-label="Previous ${m}">‹</button><button class="global-date-label" data-action="period-picker" aria-label="Choose period">${m==="year"?t.start.getFullYear():m==="month"?t.start.toLocaleDateString("en-GB",{month:"long",year:"numeric"}):`${pe(t.start)} – ${pe(t.end)}`}</button><button class="global-arrow" data-action="next-period" aria-label="Next ${m}" ${k>=0?"disabled":""}>›</button></div>${k!==0?'<div class="global-today-wrap"><button type="button" class="global-today" data-action="period-today">Today</button></div>':""}${L?`<input type="date" class="track-calendar-input" id="periodDatePicker" aria-label="Choose date" value="${p||f(t.start)}" max="${l}">`:""}`}function We(e){let t=k+e;if(e>0&&t>0||t===k)return;let{start:n}=te(t),a=Ee(p?N(p):d);p=t===0?l:f(m==="week"?V(n,a):n),S=!1,L=!1,k=t}function Ct(e){let t=Array.from({length:7},(a,s)=>V(e,s)),n=r.habits.filter(a=>t.some(s=>me(a,s)));return`<div class="weekly-detail"><div class="weekly-names"><div class="weekly-label">Activity</div>${n.map(a=>`<div class="weekly-name"><span>${b(a.icon)}</span><span title="${y(a.name)}">${y(a.name)}</span></div>`).join("")}</div><div class="weekly-scroll" id="weeklyDetailScroll"><div class="weekly-days"><div class="weekly-row weekly-header">${t.map(a=>{let s=f(a),o=q(a),g=s>l?"Upcoming":o.total?`${o.done} of ${o.total} completed`:"Not scheduled";return`<button class="weekly-day ${s===l?"today":""} ${s===p?"selected":""}" data-date-select="${s}" aria-label="${he(a)}, ${g}" aria-pressed="${s===p}"${s===l?' aria-current="date"':""}><span>${ht.format(a).slice(0,1)}</span><b>${a.getDate()}</b><small>${s>l||!o.total?"—":o.rate+"%"}</small></button>`}).join("")}</div>${n.map(a=>`<div class="weekly-row">${t.map(s=>`<div class="weekly-cell ${f(s)===l?"today":""} ${f(s)===p?"selected":""}" data-date-select="${f(s)}">${Je(_e(a,s))}</div>`).join("")}</div>`).join("")}</div></div></div>${n.length?"":'<p class="muted">No activities scheduled this week.</p>'}`}function Bt(){return'<div class="progress-legend" aria-label="Progress colors"><span><i class="legend-completed"></i>Completed</span><span><i class="legend-partial"></i>In progress · light to dark</span><span><i class="legend-missed" aria-hidden="true">×</i>Missed</span></div>'}function Oe(e){let t=$t(k);if(e==="score")return`<div class="activity-progress-card">${St("Progress")}<div class="simple-progress-score" aria-live="polite"><div><span>${t.total?`${t.done} of ${t.total} check-ins`:"No check-ins scheduled"}</span><small>${k===0?"Scheduled through today":"Scheduled in this period"}</small></div><strong>${t.rate==null?"—":t.rate+"%"}</strong></div></div>`;let n=te(),a="";if(m==="week"&&(a=Ct(n.start)),m==="month"){let x=Ee(n.start),B=n.end.getDate();a=`<div class="cal">${it().map(D=>`<div class="dow">${D}</div>`).join("")}${Array.from({length:x},()=>"<span></span>").join("")}${Array.from({length:B},(D,z)=>{let M=new Date(n.start.getFullYear(),n.start.getMonth(),z+1),E=f(M),P=xt(M),F=q(M),ae=P==="future"?"Upcoming":F.total?`${F.done} of ${F.total} completed`:"Not scheduled";return`<button class="date ${P} ${p===E?"selected":""}" style="--partial-strength:${10+F.rate*.3}%" data-date-select="${E}" aria-label="${he(M)}, ${ae}" aria-pressed="${p===E}"${E===l?' aria-current="date"':""}><span>${M.getDate()}</span>${P==="missed"?'<small class="missed-mark" aria-hidden="true">×</small>':""}</button>`}).join("")}</div>`}m==="year"&&(a=`<div class="year-grid" role="group" aria-label="Months of ${n.start.getFullYear()}">${Array.from({length:12},(x,B)=>{let D=new Date(n.start.getFullYear(),B,1),z=new Date(D.getFullYear(),B+1,0),M=0,E=0;for(let _=new Date(D);_<=z&&_<=d;_=V(_,1)){let Te=q(_);M+=Te.total,E+=Te.done}let P=M?Math.round(E/M*100):null,F=p&&N(p).getFullYear()===D.getFullYear()&&N(p).getMonth()===B,ae=P===null?"no-data":E===M?"full":E?"some":"none",ke=D>d;return`<button type="button" class="year-month ${ae} ${F?"selected":""}" style="--partial-strength:${10+(P||0)*.3}%" data-month-select="${B}" aria-label="View ${pt.format(D)}, ${ke?"Upcoming":M?`${E} of ${M} completed`:"No scheduled check-ins"}" aria-pressed="${!!F}"${ke?" disabled":""}><span class="year-month-name">${gt.format(D)}</span>${ae==="none"?'<span class="missed-mark" aria-hidden="true">×</span>':""}<strong>${P===null?"—":P+"%"}</strong><small>${ke?"Upcoming":M?`${E} / ${M}`:"No data"}</small></button>`}).join("")}</div>`);let s=p?N(p):null,o=s&&f(s)>=f(n.start)&&f(s)<=f(n.end),g=s?q(s):null,h=p>l,u=o&&m==="month"?`<div class="detail simple-date-detail"><button class="detailhead" data-action="expand" aria-expanded="${S}" aria-controls="progressDayDetails"><b class="small">${he(s)}</b><span class="detail-count">${h?"Upcoming":g.total?`${g.done} of ${g.total}`:"Not scheduled"}</span>${b("chevron-down")}</button><div id="progressDayDetails"${S?"":" hidden"}>${dt(s).map(x=>`<div class="detailrow"><span class="progress-activity">${b(x.icon)}<span>${y(x.name)}</span></span>${Je(_e(x,s))}</div>`).join("")||'<p class="muted">No activities scheduled for this day.</p>'}</div></div>`:"";return`<div class="activity-calendar-card">${a}${Bt()}${u}</div>`}function Dt(){return`<section class="card unified-progress-card" data-progress-view="${m}">${Oe("score")}${Oe("calendar")}</section>`}function Et(){let e=r.settings;return`<section class="card settings-card"><div class="head"><h1 class="title">Settings</h1><button class="btn outline tiny" data-page="Home" aria-label="Back to Home">Back</button></div><div class="muted topspace">Personalize your Evola experience</div><div class="divider"></div>${jt()}<div class="section">NOTIFICATIONS</div><p class="muted notification-note">Preferences only. Notifications are not sent yet.</p><label class="setting-row"><span><div class="setting-label">${b("bell")} Daily reminders</div><div class="muted">Activity reminder preference</div></span><input class="switch" type="checkbox" data-setting="reminders" ${e.reminders?"checked":""}></label><label class="setting-row"><span><div class="setting-label">${b("chart-no-axes-column")} Daily summary</div><div class="muted">Daily completion recap preference</div></span><input class="switch" type="checkbox" data-setting="summary" ${e.summary?"checked":""}></label><div class="divider"></div><div class="section">PREFERENCES</div><div class="setting-row"><span class="setting-label">${b("calendar-days")} Start of week</span><select class="field" data-setting="weekStart" aria-label="Start of week"><option value="monday" ${e.weekStart==="monday"?"selected":""}>Monday</option><option value="sunday" ${e.weekStart==="sunday"?"selected":""}>Sunday</option></select></div><div class="setting-row"><span class="setting-label">${b("clock")} Time format</span><select class="field" data-setting="timeFormat" aria-label="Time format"><option value="12" ${e.timeFormat==="12"?"selected":""}>12-hour</option><option value="24" ${e.timeFormat==="24"?"selected":""}>24-hour</option></select></div><div class="divider"></div><div class="section">DATA & APP</div><div class="setting-row"><div><div class="setting-label">Activity backup</div><div class="muted">Move your routine and history between browsers.</div></div><div class="btnrow"><button class="btn outline tiny" data-action="export-backup">Export</button><button class="btn outline tiny" data-action="import-backup">Import</button></div></div><input type="file" id="backup-file" accept=".json,application/json" hidden><p id="backup-message" class="small" role="status"></p><div class="setting-row"><span class="setting-label"><svg class="evola-sprout-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 52V29"/><path d="M31 32C19 32 13 25 14 17C25 17 31 23 31 32Z" fill="#DDF2E7"/><path d="M31 36C49 35 56 24 54 11C39 11 30 20 31 36Z" fill="#C9EBD7"/><path d="M23 52H39"/></svg> View welcome</span><button class="btn outline tiny" data-action="welcome">Open</button></div><div class="setting-row"><span class="setting-label">${b("rotate-ccw")} Reset progress</span><button class="btn outline tiny" data-action="reset">Reset</button></div>${le?'<div class="insight">This permanently clears locally recorded activity completions, not your routine.<div class="btnrow topspace"><button class="btn outline tiny" data-action="cancel-reset">Cancel</button><button class="btn tiny" data-action="confirm-reset">Confirm reset</button></div></div>':""}<div class="setting-row"><span class="setting-label">${b("info")} About Evola</span><button class="btn outline tiny" data-action="about">${ue?"Hide":"View"}</button></div>${ue?'<div class="insight">Evola helps you build routines and track consistency. Your activities are stored in this browser. Export a backup to move them to another device. Notifications are not available yet.</div>':""}</section>`}var we={mint:"Mint",ocean:"Ocean",lavender:"Lavender",dusk:"Dusk · Dark",aurora:"Aurora",sorbet:"Sunset Sorbet",ink:"Midnight Ink",glacier:"Glacier",matcha:"Matcha",rose:"Rose Quartz",dune:"Golden Dune",orchid:"Orchid Night",lagoon:"Deep Lagoon",mono:"Graphite"};function Xe(){let e=r.settings.theme;return Object.hasOwn(we,e)?e:"mint"}function $e(e,t,n,a){return`<details class="appearance-picker"><summary><span>${t}</span><span class="appearance-current">${y(a.find(s=>s[0]===n)?.[1]||a[0][1])}</span>${b("chevron-down")}</summary><div class="appearance-options" role="group" aria-label="${t}">${a.map(([s,o,g])=>`<button type="button" data-appearance="${e}" data-value="${s}" aria-pressed="${n===s}"><span>${y(o)}</span>${g?`<small>${y(g)}</small>`:""}</button>`).join("")}</div></details>`}function jt(){let e=r.settings;return`<div class="section">APPEARANCE</div>${$e("theme","Theme",Xe(),Object.entries(we))}${$e("iconStyle","Icon style",e.iconStyle,[["outline","Clean outline","Crisp, minimal icons"],["duotone","Soft duotone","Soft tint with outline icons"]])}${$e("strikeStyle","Strike style",e.strikeStyle,[["simple","Simple","Clean, thin line"],["adaptive","Adaptive","Textured, theme-colored line"]])}${e.strikeStyle==="adaptive"?`<div class="adaptive-options"><label for="strikeWidth" class="setting-row"><span>Line width</span><output>${e.strikeWidth} px</output></label><input id="strikeWidth" type="range" min="1" max="5" step="0.5" value="${e.strikeWidth}" data-setting="strikeWidth" aria-label="Adaptive strike line width"><label class="setting-row"><span>Sparkles</span><input class="switch" type="checkbox" data-setting="strikeSparkles" ${e.strikeSparkles?"checked":""}></label><div class="strike-sample" aria-hidden="true"><span class="label">Activity completed</span></div></div>`:""}<div class="divider"></div>`}function Ze(){let e=document.documentElement,t=Xe();if(e.dataset.iconStyle=r.settings.iconStyle==="outline"?"outline":"duotone",e.dataset.strikeSparkles=String(!!r.settings.strikeSparkles),e.style.setProperty?.("--strike-width",(r.settings.strikeWidth||2)+"px"),e.dataset.strikeStyle=r.settings.strikeStyle==="adaptive"?"adaptive":"simple",e.dataset.theme===t)return;e.dataset.theme=t;let n=document.querySelector('meta[name="theme-color"]');n&&(n.content=t==="mint"?"#f3f8f5":getComputedStyle(e).getPropertyValue("--theme-page").trim())}document.addEventListener("change",({target:e})=>{e.id!=="appTheme"||!Object.hasOwn(we,e.value)||(r.settings.theme=e.value,Ze(),j())});function c(e=!1){document.documentElement.dataset.screen=v==="Settings"?"settings":v==="Home"?$:"list",Ze();let t=document.getElementById("editSkippedDates")?.open,n=document.getElementById("weeklyDetailScroll"),a=n?.querySelector(".weekly-day.selected")?.dataset.dateSelect,s=n?.scrollLeft??0,o=document.querySelector(".activity-calendar-card .global-status-guide")?.open;document.getElementById("topSettings").style.display=v==="Settings"||$!=="list"?"none":"",mt(),document.getElementById("nav").style.display=v==="Home"&&$!=="list"?"none":"",document.getElementById("view").innerHTML=(de?`<div class="insight" role="status">${y(de)}</div>`:"")+(v==="Home"?yt():v==="Progress"?Dt():Et());let g=document.getElementById("editSkippedDates");if(g&&t&&(g.open=!0),o){let z=document.querySelector(".activity-calendar-card .global-status-guide");z&&(z.open=!0)}let h=document.getElementById("weeklyDetailScroll");if(!h)return;h.scrollLeft=s;let u=h.querySelector(".weekly-day.selected");if(!u||!e&&a===u.dataset.dateSelect)return;let x=h.getBoundingClientRect(),B=u.getBoundingClientRect();if(B.left>=x.left&&B.right<=x.right)return;let D=window.matchMedia("(prefers-reduced-motion: reduce)").matches;h.scrollTo({left:h.scrollLeft+B.left-x.left-(h.clientWidth-B.width)/2,behavior:n&&!D?"smooth":"auto"})}var fe=null,Ae=0;function Se(e,t=!1){if(!["Home","Progress","Settings"].includes(e)||e===v)return;let n=v;v=e,$="list",S=!1,L=!1,je=!1,e==="Progress"&&m==="week"&&(p=k===0?l:p||f(te().start)),c(),window.scrollTo(0,0);let a=document.getElementById("view");if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){let s=e==="Progress"?1:n==="Progress"?-1:1;a.animate?.([{transform:`translateX(${s*18}px)`,opacity:.6},{transform:"translateX(0)",opacity:1}],{duration:180,easing:"ease-out"})}t||document.querySelector(`[data-page="${e}"]`)?.focus({preventScroll:!0}),document.getElementById("app-status").textContent=e+" page"}function U(){fe=null,document.getElementById("view").style.transform=""}document.addEventListener("pointerdown",e=>{if(e.isPrimary===!1){U();return}Ae=0;let t=e.target===document.getElementById("view")||e.target===document.body||e.target===document.documentElement||e.target.matches?.(".app,.page-stage");!["touch","pen"].includes(e.pointerType)&&!(e.pointerType==="mouse"&&e.button===0&&t)||e.isPrimary===!1||!["Home","Progress"].includes(v)||w||$!=="list"||!document.getElementById("welcome").hidden||!(e.target.closest("#view")||e.target.closest(".app")||e.target===document.body||e.target===document.documentElement)||e.target.closest("input,select,textarea,a,summary,.drag-handle,[contenteditable],.header,.app-navigation")||(fe={id:e.pointerId,x:e.clientX,y:e.clientY,started:Date.now(),locked:!1})});document.addEventListener("pointermove",e=>{let t=fe;if(!t||t.id!==e.pointerId)return;let n=e.clientX-t.x,a=e.clientY-t.y;if(!t.locked){if(Math.abs(a)>12&&Math.abs(a)>=Math.abs(n)){U();return}if(Math.abs(n)<14||Math.abs(n)<Math.abs(a)*1.5)return;t.locked=!0}e.cancelable&&e.preventDefault(),window.matchMedia("(prefers-reduced-motion: reduce)").matches||(document.getElementById("view").style.transform=`translateX(${Math.max(-42,Math.min(42,n*.2))}px)`)},{passive:!1});document.addEventListener("pointerup",e=>{let t=fe;if(!t||t.id!==e.pointerId)return;let n=e.clientX-t.x,a=e.clientY-t.y,s=t.locked;U(),s&&(Ae=Date.now()+450,e.cancelable&&e.preventDefault()),!(!s||Math.abs(n)<64||Math.abs(n)<Math.abs(a)*1.5||Date.now()-t.started>1200)&&(n<0&&v==="Home"?Se("Progress",!0):n>0&&v==="Progress"&&Se("Home",!0))});document.addEventListener("pointercancel",U);document.addEventListener("click",e=>{Date.now()<Ae&&(e.preventDefault(),e.stopImmediatePropagation())},{capture:!0});window.addEventListener("blur",U);document.addEventListener("visibilitychange",()=>{document.hidden&&U()});document.addEventListener("click",e=>{let t=e.target.closest("button,[data-action],[data-date-select]");if(v==="Progress"&&m==="week"&&p&&!e.target.closest(".weekly-days")&&(!t||!t.dataset.action&&!t.dataset.period&&!t.dataset.page&&!t.dataset.dateSelect)&&(p="",c()),!t)return;if(t.dataset.appearance){let a=t.dataset.appearance,s=t.dataset.value;(a==="theme"?Object.hasOwn(we,s):a==="iconStyle"?["outline","duotone"].includes(s):a==="strikeStyle"&&["simple","adaptive"].includes(s))&&(r.settings[a]=s,j(),c());return}if(t.dataset.homeComplete!==void 0){if(v!=="Home"||w||$!=="list")return;let a=Number(t.dataset.homeComplete),s=Me().find(g=>g.id===a);if(!s)return;let o=!Z(s,l);lt(a,l,o),document.querySelector(`[data-home-complete="${a}"]`)?.focus({preventScroll:!0}),document.getElementById("app-status").textContent=`${s.name} ${o?"completed":"restored"}.`;return}if(t.dataset.page){Se(t.dataset.page);return}if(t.dataset.filter&&(ot=t.dataset.filter,c()),t.dataset.period){m=t.dataset.period,k=0,p=l,S=!1,L=!1,c(),document.querySelector(`[data-period="${m}"]`)?.focus({preventScroll:!0});return}if(t.dataset.dateSelect){p=t.dataset.dateSelect,S=!1,c(!0);let a=m==="week"?".weekly-days":".activity-calendar-card .cal";document.querySelector(`${a} [data-date-select="${p}"]`)?.focus({preventScroll:!0});return}if(t.dataset.monthSelect!==void 0){let a=Number(t.dataset.monthSelect);if(!Number.isInteger(a)||a<0||a>11||m!=="year"||new Date(d.getFullYear()+k,a,1)>d)return;let s=d.getFullYear()+k;m="month",k=(s-d.getFullYear())*12+a-d.getMonth(),p=k===0?l:f(new Date(s,a,1)),S=!1,L=!1,c(),document.querySelector('[data-period="month"]')?.focus({preventScroll:!0});return}if(t.dataset.pickIcon){C(),i.icon=t.dataset.pickIcon,i.iconManual=!0,c();return}if(t.dataset.edit!==void 0){qe(Number(t.dataset.edit));return}if(t.dataset.pause){let a=r.habits.find(s=>s.id===Number(t.dataset.pause));a.paused=!a.paused,j(),c()}if(t.dataset.repeat){C(),G=t.dataset.repeat,G==="daily"?i.days=[1,1,1,1,1,1,1]:G==="weekdays"?i.days=[1,1,1,1,1,0,0]:i.days.some(Boolean)||(i.days=[1,0,0,0,0,0,0]),c();return}if(t.dataset.day!==void 0){C();let a=Number(t.dataset.day);i.days[a]=i.days[a]?0:1,G="custom",c();return}if(t.dataset.skip){C();let a=t.dataset.skip;i.skips??=[],i.skips=i.skips.includes(a)?i.skips.filter(s=>s!==a):[...i.skips,a],c();return}let n=t.dataset.action;if(n){if(n==="undo-move"){if(K){let a=new Map(K.map((s,o)=>[s,o]));r.habits.sort((s,o)=>(a.get(s.id)??1e9)-(a.get(o.id)??1e9)),K=null,j(),c(),document.getElementById("app-status").textContent="Previous order restored."}return}if(n==="auto-icon"){C(),i.iconManual=!1,i.iconAuto=!0,i.icon=ve(i.name),c();return}if(n==="track-prev"&&oe--,n==="track-next"&&oe++,n==="track-today"&&(oe=0,re=!1),n==="track-calendar"&&(re=!re),n==="manage"){w=!w,c(),document.querySelector("[data-action=manage]")?.focus({preventScroll:!0});return}if(n==="back-list"){$="list",v="Home",i=null,c(),window.scrollTo(0,0);return}if(n==="back-edit"){$="edit",c(),window.scrollTo(0,0);return}if(n==="open-schedule"){C(),$="schedule",c(),window.scrollTo(0,0);return}if(n==="save-schedule"){C(),$="edit",c(),window.scrollTo(0,0);return}if(n==="calendar-toggle"&&(C(),ee=!ee),n==="schedule-today"&&(A=new Date(d.getFullYear(),d.getMonth(),1)),n==="schedule-prev"&&(A=new Date(A.getFullYear(),A.getMonth()-1,1)),n==="schedule-next"&&(A=new Date(A.getFullYear(),A.getMonth()+1,1)),n==="add-skip-date"){let a=document.getElementById("editSkipDate");if(!a.value||a.value<l||!a.checkValidity()){a.focus();return}C(),i.skips.includes(a.value)||i.skips.push(a.value),c(),document.getElementById("editSkipDate")?.focus({preventScroll:!0});return}if(n==="save-edit"){if(C(),!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(i.time||"")){if(i.reminder){let a=document.getElementById("editError");a.hidden=!1,a.textContent="Choose a valid reminder time.",document.getElementById("editTime")?.focus();return}i.time="07:00"}if(!i.name.trim()||!i.days.some(Boolean)){let a=document.getElementById("editError");a&&(a.hidden=!1,a.textContent=i.name.trim()?"Choose at least one day.":"Enter an activity name."),document.querySelector(i.name.trim()?"[data-editor-day]":"#editName")?.focus();return}if(i.name=i.name.trim(),W){i.created=l,i.iconManual||(i.icon=ve(i.name));let a=new Set(r.habits.map(s=>s.id));for(i.id=1;a.has(i.id);)i.id++;r.habits.unshift(i)}else{let a=r.habits.findIndex(s=>s.id===ie);if(a>=0){let s=r.habits[a];if(JSON.stringify([s.days,s.skips,s.paused])!==JSON.stringify([i.days,i.skips,i.paused])){let g=s.scheduleHistory||[{effective:s.created||"0001-01-01",days:s.days,skips:s.skips||[],paused:s.paused}];i.scheduleHistory=[...g.filter(h=>h.effective!==l),{effective:l,days:[...i.days],skips:[...i.skips||[]],paused:i.paused}]}r.habits[a]=i}}j(),$="list",v="Home",c(),window.scrollTo(0,0);return}if(n==="ask-delete"&&(C(),ge=!0),n==="cancel-delete"&&(C(),ge=!1),n==="delete-edit"){r.habits=r.habits.filter(a=>a.id!==ie);for(let a of Object.values(r.records))delete a[ie];j(),$="list",v="Home",c(),window.scrollTo(0,0);return}if(n==="add"){qe(null);return}if(n==="calendar-picker"&&(ce=!ce),n==="period-picker"&&(L=!L),n==="calendar-today"&&(X=0,p=l,S=!1),n==="prev-month"&&(X--,p="",S=!1),n==="next-month"&&X<0&&(X++,p="",S=!1),n==="period-today"&&(k=0,p=l,S=!1,L=!1),n==="prev-period"&&We(-1),n==="next-period"&&We(1),n==="expand"&&(S=!S),n==="reset"&&(le=!0),n==="cancel-reset"&&(le=!1),n==="confirm-reset"&&(r.records={},le=!1,j()),n==="about"&&(ue=!ue),n==="export-backup"){Pe(r);return}if(n==="import-backup"){document.getElementById("backup-file").click();return}if(n==="welcome"){Be(!0);return}c(),document.querySelector(`[data-action="${n}"]`)?.focus({preventScroll:!0})}});document.addEventListener("input",e=>{if(e.target.id==="strikeWidth"){let t=Math.max(1,Math.min(5,Number(e.target.value)||2));r.settings.strikeWidth=t,document.documentElement.style.setProperty("--strike-width",t+"px");let n=document.querySelector('label[for="strikeWidth"] output');n&&(n.textContent=t+" px");return}if(e.target.id==="editName"&&!i.iconManual&&(W||i.iconAuto)){i.icon=ve(e.target.value);let t=document.getElementById("suggestedIcon");t&&(t.innerHTML=b(i.icon))}});document.addEventListener("change",e=>{let t=e.target;if(t.id==="backup-file"){Tt(t.files[0]);return}if(t.id==="historyMonthPicker"&&t.value){let[n,a]=t.value.split("-").map(Number);X=(n-d.getFullYear())*12+a-1-d.getMonth(),p="",ce=!1,c();return}if(t.id==="periodDatePicker"&&t.value){if(t.value>l||!t.checkValidity())return;let n=N(t.value);k=m==="week"?Math.round((Fe(O(n))-Fe(Y))/6048e5):m==="month"?(n.getFullYear()-d.getFullYear())*12+n.getMonth()-d.getMonth():n.getFullYear()-d.getFullYear(),p=f(n),S=!1,L=!1,c(!0);return}if(t.id==="trackDatePicker"&&t.value){let n=O(N(t.value));oe=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(Y.getFullYear(),Y.getMonth(),Y.getDate()))/6048e5),re=!1,c();return}if(t.id==="editReminder"){i.reminder=t.checked;let n=document.getElementById("editTime");n.disabled=!t.checked,n.closest(".editor-time").hidden=!t.checked;return}t.dataset.setting&&(r.settings[t.dataset.setting]=t.type==="checkbox"?t.checked:t.value,De(r),t.dataset.setting==="weekStart"&&(Y=O(d),k=0,p=l),j(),c())});var G="daily",ge=!1;function qe(e){ie=e,W=e===null;let t=r.habits.find(n=>n.id===e);i=t?JSON.parse(JSON.stringify(t)):{name:"",icon:"✨",days:[1,1,1,1,1,1,1],skips:[],paused:!1,created:l,reminder:!1,time:"07:00"},G=i.days.every(Boolean)?"daily":i.days.join("")==="1111100"?"weekdays":"custom",i.skips??=[],i.time??="07:00",i.reminder??=!1,ge=!1,ee=!1,$="edit",v="Home",c(),window.scrollTo(0,0)}function C(){if(!i)return;let e=document.querySelectorAll("[data-editor-day]");e.length&&(i.days=Array.from(e,o=>Number(o.checked)));let t=document.getElementById("editName"),n=document.getElementById("editReminder"),a=document.getElementById("editTime"),s=document.getElementById("editPaused");t&&(i.name=t.value),n&&(i.reminder=n.checked),a&&(i.time=a.value),s&&(i.paused=s.checked)}function Ke(e,t){if(e===t)return;let n=r.habits.findIndex(o=>o.id===e),a=r.habits.findIndex(o=>o.id===t);if(n<0||a<0)return;K=r.habits.map(o=>o.id);let[s]=r.habits.splice(n,1);r.habits.splice(a,0,s),j(),c()}var I=null;function Ie(){I&&(I.row.parentElement.classList.remove("is-dropping"),I.row.classList.remove("dragging"),I.row.style.transform="",I.row.style.zIndex="",I.row.style.position="",document.querySelectorAll(".drop-target").forEach(e=>e.classList.remove("drop-target")),document.querySelectorAll(".sortable-row").forEach(e=>e.style.transform=""),I=null)}document.addEventListener("contextmenu",e=>{e.target instanceof Element&&e.target.closest(".drag-handle")&&e.preventDefault()});document.addEventListener("selectstart",e=>{e.target instanceof Element&&e.target.closest(".drag-handle,.sortable-row.dragging")&&e.preventDefault()});document.addEventListener("pointerdown",e=>{let t=e.target.closest(".drag-handle");if(!t||e.button!==0)return;let n=t.closest(".sortable-row");if(n){e.preventDefault(),I={id:Number(n.dataset.sortId),pointer:e.pointerId,x:e.clientX,y:e.clientY,active:!1,handle:t,row:n,target:null,scrollY:window.scrollY||0,listTop:n.parentElement.getBoundingClientRect?.().top||0,geometry:n.parentElement.querySelectorAll?[...n.parentElement.querySelectorAll(".sortable-row")].filter(a=>typeof a.getBoundingClientRect=="function").map(a=>({row:a,top:a.getBoundingClientRect().top,bottom:a.getBoundingClientRect().bottom,left:a.getBoundingClientRect().left,right:a.getBoundingClientRect().right})):[]};try{t.setPointerCapture(e.pointerId)}catch{}}});document.addEventListener("pointermove",e=>{let t=I;if(!t||e.pointerId!==t.pointer)return;let n=e.clientY-t.y+(window.scrollY||0)-t.scrollY;if(!t.active&&Math.hypot(e.clientX-t.x,n)>5&&(t.active=!0,t.row.classList.add("dragging"),t.row.style.position="relative",t.row.style.zIndex="10"),!t.active)return;e.preventDefault(),t.row.style.transform=`translateY(${n}px) scale(1)`;let a=e.clientY+(window.scrollY||0)-t.scrollY,s=t.geometry.length?t.geometry.find(u=>a>=u.top&&a<u.bottom&&e.clientX>=u.left&&e.clientX<=u.right)?.row:document.elementFromPoint(e.clientX,e.clientY)?.closest(".sortable-row");document.querySelectorAll(".drop-target").forEach(u=>u.classList.remove("drop-target")),s&&s!==t.row&&s.parentElement===t.row.parentElement?(s.classList.add("drop-target"),t.target=Number(s.dataset.sortId)):t.target=null;let o=t.row.parentElement,g=t.geometry.findIndex(u=>u.row===t.row),h=t.geometry.findIndex(u=>Number(u.row.dataset.sortId)===t.target);if(h>=0&&g>=0){let u=h>g?t.geometry[h].bottom:t.geometry[h].top;o.style.setProperty?.("--drop-y",u-t.listTop+"px"),o.classList.add("is-dropping")}else o.classList.remove("is-dropping");e.clientY<90?window.scrollBy(0,-12):e.clientY>innerHeight-105&&window.scrollBy(0,12)},{passive:!1});document.addEventListener("pointerup",e=>{let t=I;if(!t||e.pointerId!==t.pointer)return;let n=t.target,a=t.active,s=t.id;Ie(),a&&n!==null&&Ke(s,n)});document.addEventListener("pointercancel",Ie);document.addEventListener("visibilitychange",()=>{document.hidden&&Ie()});function ve(e){let t=String(e||"").toLowerCase().trim();return[[/\btea\b|coffee|caffeine/,"☕"],[/salad/,"🥗"],[/vegetable|carrot/,"🥕"],[/email|inbox/,"💌"],[/paint|draw|sketch|artwork/,"🎨"],[/photo|camera/,"📷"],[/game|gaming/,"🎮"],[/puzzle|chess|sudoku/,"🧩"],[/goal|target|plan/,"🎯"],[/dentist|dental/,"🦷"],[/doctor|checkup/,"🩺"],[/laundry|washing clothes/,"🧺"],[/travel|commut|bus|train/,"🚌"],[/language|spanish|french|english|hindi/,"🌐"],[/volunteer|help|donat/,"🤝"],[/fruit|apple|banana/,"🍎"],[/wash|face|shower|bath|skincare|brush|teeth|floss|hygiene/,"🫧"],[/yoga|stretch|pilates/,"🧘"],[/meditat|mindful|breath|pray/,"🪷"],[/run|jog|sprint/,"🏃"],[/gym|workout|exercise|weight|fitness|lift/,"🏋️"],[/walk|steps|hike/,"🚶"],[/cycl|bike|bicycle/,"🚴"],[/swim/,"🏊"],[/read|book|novel/,"📖"],[/study|learn|course|homework/,"📚"],[/water|hydrat|drink/,"💧"],[/sleep|bed|rest|nap/,"😴"],[/wake|morning|sunrise/,"🌅"],[/cook|meal|breakfast|lunch|dinner|food/,"🍳"],[/clean|tidy|laundry|organize/,"🧹"],[/code|program|develop|computer/,"💻"],[/journal|write|diary/,"✍️"],[/music|sing|guitar|piano/,"🎵"],[/garden|plant|flower/,"🌱"],[/pet|dog|cat/,"🐾"],[/shop|grocery/,"🛒"],[/work|office|email/,"💼"],[/save|budget|money|finance/,"💰"],[/medicine|vitamin|pill/,"💊"],[/call|family|friend/,"📞"]].find(([a])=>a.test(t))?.[1]||"✨"}var Qe=[{name:"Drink water",icon:"💧",category:"Wellbeing"},{name:"Meditation",icon:"🪷",category:"Wellbeing"},{name:"Journal",icon:"📝",category:"Wellbeing"},{name:"Healthy breakfast",icon:"🍎",category:"Wellbeing"},{name:"Skincare",icon:"✨",category:"Wellbeing"},{name:"Bedtime routine",icon:"😴",category:"Wellbeing"},{name:"Breathing practice",icon:"🧘",category:"Wellbeing"},{name:"Wake up early",icon:"🌅",category:"Wellbeing"},{name:"Morning walk",icon:"🚶",category:"Movement"},{name:"Stretching",icon:"🧘",category:"Movement"},{name:"Workout",icon:"💪",category:"Movement"},{name:"Cycling",icon:"🚴",category:"Movement"},{name:"Swimming",icon:"🏊",category:"Movement"},{name:"Evening walk",icon:"🚶",category:"Movement"},{name:"Outdoor break",icon:"🌱",category:"Movement"},{name:"Dancing",icon:"🎵",category:"Movement"},{name:"Read 10 pages",icon:"📖",category:"Growth"},{name:"Study",icon:"📚",category:"Growth"},{name:"Learn a language",icon:"🌐",category:"Growth"},{name:"Practice music",icon:"🎵",category:"Growth"},{name:"Plan the day",icon:"🎯",category:"Growth"},{name:"Creative time",icon:"🎨",category:"Growth"},{name:"Tidy your space",icon:"🧹",category:"Growth"},{name:"Call family",icon:"📞",category:"Growth"}],Q="Wellbeing",R=document.getElementById("welcome"),ye=!1,T=new Set;function et(){return ye?"Done":T.size?`Start with ${T.size} ${T.size===1?"activity":"activities"}`:"Start without activities"}function At(){let e=R.querySelector(".welcome-selection-count");e&&(e.textContent=T.size+" selected");let t=R.querySelector('[data-welcome="finish"]');t&&(t.textContent=et())}function Ce(e=!1,t=!0){document.getElementById("welcomeContent").innerHTML=e?`
  <h1 id="welcomeHeading" tabindex="-1">Make it your routine</h1>
  <p>Pick a few activities to start. You can change them anytime.</p>
  <div class="starter-categories" role="group" aria-label="Activity category">${["Wellbeing","Movement","Growth"].map(n=>`<button type="button" data-starter-category="${n}" aria-pressed="${Q===n}">${n}</button>`).join("")}</div>
  <div class="starter-section-head"><h2>${Q}</h2><span class="welcome-selection-count" role="status">${T.size} selected</span></div>
  <div class="welcome-choices">${Qe.map(({name:n,icon:a,category:s},o)=>s===Q?`<label class="welcome-choice"><span class="starter-icon" aria-hidden="true">${b(a)}</span><span class="starter-name">${n}</span><input type="checkbox" data-starter="${o}" aria-label="${n}" ${T.has(o)?"checked":""}></label>`:"").join("")}</div>
  <button class="btn welcome-primary" type="button" data-welcome="finish">${et()}</button>
  <button class="welcome-secondary" type="button" data-welcome="back">Back</button>`:`
  <h1 id="welcomeHeading" tabindex="-1">Welcome to Evola</h1>
  <p>Tap to complete your daily activities and see your progress over time.</p>
  <button class="btn welcome-primary" type="button" data-welcome="choose">Get started</button>
  <button class="welcome-secondary" type="button" data-welcome="skip">${ye?"Close":"Skip setup"}</button>`,t&&document.getElementById("welcomeHeading")?.focus({preventScroll:!0})}function Be(e=!1,t=!1){ye=e,T=new Set([0,8]),Q="Wellbeing",R.hidden=!1,document.body.classList.add("welcome-open"),document.querySelector("main").inert=!0,document.querySelector("nav.app-navigation").inert=!0,Ce(t)}function It(e){if(R.hidden=!0,document.body.classList.remove("welcome-open"),document.querySelector("main").inert=!1,document.querySelector("nav.app-navigation").inert=!1,ye){document.querySelector('[data-action="welcome"]')?.focus();return}let t=!1;try{t=localStorage.getItem("evola_v1")!==null}catch{}t||(r.habits=e?Qe.flatMap((n,a)=>T.has(a)?[{name:n.name,icon:n.icon,id:a+1,days:[1,1,1,1,1,1,1],paused:!1,created:l,reminder:!1,time:"07:00",skips:[]}]:[]):[],j());try{localStorage.setItem("evola_welcome_seen_v1","yes"),localStorage.setItem("evola_setup_done_v1","yes")}catch{}v="Home",$="list",c(),window.scrollTo(0,0),document.querySelector('[data-action="add"]')?.focus({preventScroll:!0})}R.addEventListener("change",e=>{let t=e.target.closest("[data-starter]");if(!t)return;let n=Number(t.dataset.starter);t.checked?T.add(n):T.delete(n),At()});R.addEventListener("click",e=>{let t=e.target.closest("[data-starter-category]")?.dataset.starterCategory;if(["Wellbeing","Movement","Growth"].includes(t)){Q=t,Ce(!0,!1),R.querySelector(`[data-starter-category="${t}"]`)?.focus({preventScroll:!0});return}let n=e.target.closest("[data-welcome]")?.dataset.welcome;(n==="choose"||n==="back")&&Ce(n==="choose"),(n==="finish"||n==="skip")&&It(n==="finish")});function tt(e){let[t,n]=e.split(":").map(Number);return r.settings.timeFormat==="24"?e:`${t%12||12}:${String(n).padStart(2,"0")} ${t<12?"AM":"PM"}`}document.addEventListener("input",({target:e})=>{e.id==="editTime"&&e.value&&(document.getElementById("reminderTimeLabel").textContent=tt(e.value))});var Re;function ne(){let e=Ge(),t=f(e);if(t!==l){let s=l;d=e,l=t,Y=O(d),H.clear(),p===s&&k===0&&(p=l),$==="list"&&c()}clearTimeout(Re);let n=new Date,a=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);Re=setTimeout(ne,Math.max(1e3,a-n+100))}window.addEventListener("focus",ne);window.addEventListener("pageshow",ne);document.addEventListener("visibilitychange",()=>{document.hidden||ne()});ne();var ze=document.getElementById("navSentinel");if(ze&&window.IntersectionObserver){let e=parseFloat(getComputedStyle(document.querySelector(".app-navigation")).top)||0;new window.IntersectionObserver(([n])=>{document.querySelector(".app-navigation")?.classList.toggle("is-stuck",n.boundingClientRect.top<e)},{rootMargin:`-${e}px 0px 0px 0px`,threshold:0}).observe(ze)}document.getElementById("topSettings").addEventListener("click",()=>{p="",v="Settings",c(),window.scrollTo(0,0)});c();try{localStorage.getItem("evola_setup_done_v1")!=="yes"&&Be(!1,localStorage.getItem("evola_welcome_seen_v1")==="yes")}catch{Be()}async function Tt(e){if(!e)return;let t=document.getElementById("backup-message");try{let n=await He(e);if(document.getElementById("backup-file").value="",!window.confirm("Replace this browser’s activities and history with the backup?"))return;localStorage.setItem("evola_v1",JSON.stringify(n)),r=De(n),Y=O(d),k=0,p=l,de="",H.clear(),c(),document.getElementById("backup-message").textContent="Backup restored."}catch(n){t.textContent=n.message}}document.addEventListener("keydown",e=>{if(!e.target.closest(".drag-handle")||!["ArrowUp","ArrowDown"].includes(e.key))return;let t=e.target.closest("[data-sort-id]"),n=[...t.parentElement.querySelectorAll("[data-sort-id]")],a=n[n.indexOf(t)+(e.key==="ArrowUp"?-1:1)];if(e.preventDefault(),!a)return;let s=Number(t.dataset.sortId);Ke(s,Number(a.dataset.sortId)),document.querySelector(`[data-sort-id="${s}"] .drag-handle`)?.focus(),document.getElementById("app-status").textContent="Activity moved."});
