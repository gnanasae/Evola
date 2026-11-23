import {useId} from 'react';
import {iconMarkup} from './catalog';

const shapes:Record<string,string>={
 '💧':'<path class="solid" d="M12 2C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-13Z"/>',
 '🚶':'<path class="solid" d="M6 3c-2 0-3 3-3 5 0 3 2 4 2 7v3c0 3 4 3 4 0v-4c0-3 2-5 2-8 0-2-2-3-5-3Zm12 4c2 0 3 3 3 5 0 3-2 4-2 7v1c0 3-4 3-4 0v-2c0-3-2-5-2-8 0-2 2-3 5-3Z"/>',
 '📖':'<path class="solid" d="M2 4c4-1 7-1 10 2v15c-3-3-6-3-10-2ZM22 4c-4-1-7-1-10 2v15c3-3 6-3 10-2Z"/><path class="line" d="M12 6v14"/>',
 '🧘':'<circle class="solid" cx="12" cy="5" r="3"/><path class="solid" d="M9 10c1-2 5-2 6 0l2 4 4 1c2 1 1 3-1 3l-5-2-1-3v5c7-1 9 3 5 4-3 1-5-1-7-2-2 1-4 3-7 2-4-1-2-5 5-4v-5l-1 3-5 2c-2 0-3-2-1-3l4-1Z"/>',
 '💪':'<rect class="solid" x="2" y="7" width="4" height="10" rx="1.5"/><rect class="solid" x="6" y="5" width="3" height="14" rx="1.3"/><rect class="solid" x="9" y="10" width="6" height="4" rx="1"/><rect class="solid" x="15" y="5" width="3" height="14" rx="1.3"/><rect class="solid" x="18" y="7" width="4" height="10" rx="1.5"/>',
 '📝':'<rect class="solid" x="3" y="2" width="14" height="20" rx="3"/><path class="line" d="M6 7h7M6 11h5"/><path class="solid" d="m13 18 6-9c2-2 5 0 3 2l-6 9-4 2Z"/>'
};
shapes['🍎']='<path class="solid" d="M12 7C7 3 2 7 3 13c1 7 4 10 9 7 5 3 8 0 9-7 1-6-4-10-9-6Z"/><path class="solid" d="M12 7c0-5 3-6 6-6-1 4-3 5-6 6Z"/>';
shapes['🪷']=shapes['🧘'];shapes['🏋️']=shapes['💪'];shapes['✍️']=shapes['📝'];

// Reuse the trusted local geometry for every other catalog icon. Open paths
// remain strokes rather than being incorrectly filled with closing triangles.
export function soft3DGeometry(name:string){
 if(shapes[name])return shapes[name];
 const body=iconMarkup(name).match(/<svg\b[^>]*>([\s\S]*?)<\/svg>/)?.[1]??'';
 return body.replace(/<(path|rect|circle|ellipse|polygon|polyline|line)\b([^>]*?)(\/?)>/g,(_all,tag:string,attributes:string,end:string)=>{
  const closed=tag==='path'?/[zZ]/.test(attributes.match(/\bd="([^"]*)"/)?.[1]??''):['rect','circle','ellipse','polygon'].includes(tag);
  return `<${tag} class="${closed?'solid':'line'}"${attributes} ${end}>`;
 });
}

export function Soft3DIcon({name}:{name:string}){
 const id=useId().replace(/:/g,'');
 const front='icon-face-'+id,side='icon-side-'+id;
 const geometry=soft3DGeometry(name);
 return <svg className="activity-svg soft3d-svg" viewBox="-2 -2 28 28" aria-hidden="true" focusable="false">
  <defs><linearGradient id={front} x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stopColor="var(--icon3d-light)"/><stop offset=".48" stopColor="var(--icon3d-mid)"/><stop offset="1" stopColor="var(--icon3d-deep)"/></linearGradient><linearGradient id={side} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--icon3d-deep)"/><stop offset="1" stopColor="var(--icon3d-side)"/></linearGradient></defs>
  <g className="soft3d-side" transform="translate(.5 1.1)" style={{fill:`url(#${side})`,stroke:`url(#${side})`}} dangerouslySetInnerHTML={{__html:geometry}}/>
  <g className="soft3d-face" style={{fill:`url(#${front})`,stroke:`url(#${front})`}} dangerouslySetInnerHTML={{__html:geometry}}/>
 </svg>;
}
