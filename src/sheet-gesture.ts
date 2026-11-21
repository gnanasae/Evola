export function sheetGestureResult(dy:number,elapsed:number,expanded:boolean):'expand'|'collapse'|'dismiss'|'stay'{
  if(dy < -48)return 'expand';
  const flick=dy>28&&dy/Math.max(1,elapsed)>.5;
  if(dy>70||flick)return expanded?'collapse':'dismiss';
  return 'stay';
}
