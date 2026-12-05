import {addDays,dateFrom,iso} from './domain';
import type {AppState,Challenge} from './domain';

const edit=(state:AppState,id:string,change:(challenge:Challenge)=>Challenge):AppState=>{
 if(!state.challenges?.some(c=>c.id===id))return state;
 return {...state,challenges:state.challenges.map(c=>c.id===id?change(c):c)};
};
export function renameChallenge(state:AppState,id:string,name:string){
 const clean=name.trim();if(!clean||clean.length>80)throw Error('Enter a challenge name (up to 80 characters).');
 return edit(state,id,c=>c.linked?c:{...c,name:clean});
}
export function extendChallenge(state:AppState,id:string,extra:number,today:string){
 if(!Number.isInteger(extra)||extra<1)throw Error('Enter at least one additional day.');
 return edit(state,id,c=>{if(c.archived||iso(addDays(dateFrom(c.start),c.days-1))<today)throw Error('Only active challenges can be extended.');if(c.days+extra>365)throw Error('A challenge can be up to 365 days.');return {...c,days:c.days+extra};});
}
export function setChallengeArchived(state:AppState,id:string,archived:boolean,today:string){
 return edit(state,id,c=>{if(archived&&iso(addDays(dateFrom(c.start),c.days-1))>=today)throw Error('Only finished challenges can be archived.');return {...c,archived};});
}
export function setChallengeSync(state:AppState,id:string,enabled:boolean){
 return edit(state,id,c=>c.linked?{...c,syncCompletion:enabled}:c);
}
