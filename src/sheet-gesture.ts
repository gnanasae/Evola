export function sheetGestureResult(dy:number,elapsed:number,expanded:boolean):'expand'|'collapse'|'dismiss'|'stay'{
  if(dy < -48)return 'expand';
  const flick=dy>28&&dy/Math.max(1,elapsed)>.5;
  if(dy>70||flick)return expanded?'collapse':'dismiss';
  return 'stay';
}

// Decide whether a content touch should remain native scrolling or become a sheet drag.
export function sheetContentGesture(dx:number,dy:number,scrollTop:number):'wait'|'scroll'|'drag'{
  if((Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy))||dy<0||scrollTop>0)return 'scroll';
  return dy>=10&&dy>=Math.abs(dx)*1.2?'drag':'wait';
}
