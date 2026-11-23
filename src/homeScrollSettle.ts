export interface ScrollRow {top:number;bottom:number}

// One short correction after native momentum ends, never during a gesture.
export function homeGapTarget(current:number,max:number,viewportBottom:number,rows:ScrollRow[],gap=6):number|null {
  if(current<=1||current>=max-1)return null;
  const cut=rows.find(row=>row.top<viewportBottom-1&&row.bottom>viewportBottom+1);
  if(!cut)return null;
  // Leave two physical CSS pixels so fractional device scaling cannot reveal
  // a hairline from the next card at the viewport boundary.
  const before=current+cut.top-viewportBottom-2;
  const after=current+cut.bottom+gap-viewportBottom;
  const target=Math.max(0,Math.min(max,Math.abs(before-current)<=Math.abs(after-current)?before:after));
  return Math.abs(target-current)>1?target:null;
}
