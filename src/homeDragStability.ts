// Keep the current slot until the finger moves clearly past a boundary.
// This prevents tiny touch movements from repeatedly shifting neighboring cards.
export function stableDragTarget(boxes:{id:number;top:number;bottom:number}[],current:number,next:number,y:number,margin=10){
 if(current===next)return next;
 const a=boxes.find(box=>box.id===current),b=boxes.find(box=>box.id===next);
 if(!a||!b)return next;
 const aDistance=Math.abs(y-(a.top+a.bottom)/2),bDistance=Math.abs(y-(b.top+b.bottom)/2);
 return aDistance-bDistance>margin?next:current;
}
