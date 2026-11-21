import type {BotanicalModel} from './botanical-models';

function Bloom({kind}:{kind:'rose'|'wild'|'lily'|'daisy'|'wheat'}){
 return <svg className="botanical-flower" viewBox="0 0 40 60" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
 <path d="M20 32C17 28 21 24 20 20M19 28C12 29 9 24 10 23C16 22 19 25 19 28M20 24C26 24 29 19 28 18C22 18 20 21 20 24"/>
 {kind==='rose'&&<><path d="M20 20C12 20 7 14 9 8C11 5 14 6 16 3C20 1 23 5 27 5C34 9 30 19 20 20ZM10 8C15 6 19 10 20 15C13 16 11 12 12 9M16 4C23 3 28 9 25 14C20 16 16 12 17 8C21 6 25 9 22 12L20 10M20 16C26 15 29 11 29 7M14 18L16 22L20 20L24 22L27 17"/></>}
 {kind==='wild'&&<>{[0,72,144,216,288].map(angle=><path key={angle} transform={`rotate(${angle} 20 13)`} d="M18 12C11 9 15 2 19 6C22 1 28 7 22 12"/>)}<circle cx="20" cy="13" r="2.2"/></>}
 {kind==='lily'&&<><path d="M20 20C13 18 7 14 5 7C13 7 18 12 20 20C15 12 16 5 20 1C24 6 25 13 20 20C23 11 29 7 35 7C33 15 27 19 20 20M20 19C12 20 9 17 7 14M20 19C28 20 31 17 33 14M20 19L17 10M20 19L24 10"/><path d="M16 9L18 10M23 9L25 10"/></>}
 {kind==='daisy'&&<>{Array.from({length:9},(_,i)=><ellipse key={i} cx="20" cy="6.5" rx="2.4" ry="5" transform={`rotate(${i*40} 20 13)`}/>)}<circle cx="20" cy="13" r="3"/></>}
 {kind==='wheat'&&<><path d="M20 25V2"/>{[5,10,15,20].map(y=><g key={y}><path d={`M20 ${y+5}Q11 ${y+3} 13 ${y-1}Q20 ${y} 20 ${y+5}M20 ${y+5}Q29 ${y+3} 27 ${y-1}Q20 ${y} 20 ${y+5}`}/></g>)}</>}
 </svg>;
}
export function BotanicalStrike({model}:{model:BotanicalModel}){
 const kind=model==='daisy'?'daisy':model==='wheat'?'wheat':['lily','twinLilies','lilyTrail'].includes(model)?'lily':['wildRose','meadow'].includes(model)?'wild':'rose';
 const count=['roseVine','lilyTrail'].includes(model)?4:model==='meadow'?3:model==='twinLilies'?2:1;
 return <span className="botanical-strike" aria-hidden="true"><span className="botanical-vine"/>{Array.from({length:count},(_,i)=><span className={'botanical-sprig '+(count>2&&i%2?'is-down':'')} style={{left:(count===1?62:12+i*76/(count-1))+'%'}} key={i}><Bloom kind={model==='meadow'&&i===1?'daisy':kind}/></span>)}</span>;
}
