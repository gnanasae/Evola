export type OutlineKind='chart'|'calendar'|'guide';

export function dashOutline(width:number,height:number,kind:OutlineKind){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<4||height<4)return null;
  const inset=1.3,x=inset,y=inset,w=width-2*inset,h=height-2*inset;
  const r=Math.min(kind==='chart'?17:kind==='calendar'?10:3,w/2,h/2),a=x+w,b=y+h;
  const perimeter=2*(w+h-4*r)+2*Math.PI*r;
  const count=Math.max(4,Math.round(perimeter/(kind==='calendar'?10:kind==='guide'?6:9)));
  const step=perimeter/count,dash=step*.56,gap=step-dash;
  return {path:`M ${x+r} ${y} H ${a-r} A ${r} ${r} 0 0 1 ${a} ${y+r} V ${b-r} A ${r} ${r} 0 0 1 ${a-r} ${b} H ${x+r} A ${r} ${r} 0 0 1 ${x} ${b-r} V ${y+r} A ${r} ${r} 0 0 1 ${x+r} ${y} Z`,perimeter,count,dash,gap,stroke:kind==='calendar'?1.3:1.2};
}
