export type DragBox={id:number;top:number;bottom:number;left:number;right:number};

// One geometry model drives the preview, insertion marker and committed order.
export function homeDropLayout(boxes:DragBox[],fromId:number,x:number,pointerY:number,grabOffset:number,scrollDelta=0){
 const from=boxes.findIndex(b=>b.id===fromId),source=boxes[from];
 if(!source||!boxes.length)return null;
 const y=pointerY+scrollDelta,height=source.bottom-source.top;
 if(x<source.left||x>source.right)return null;
 // The finger indicates the desired row regardless of where the card was grabbed.
 const center=y;
 let to=from,distance=Infinity;
 boxes.forEach((box,i)=>{const delta=Math.abs(center-(box.top+box.bottom)/2);if(delta<distance){distance=delta;to=i;}});
 if(to===from)return null;
 const gaps=boxes.slice(1).map((box,i)=>Math.max(0,box.top-boxes[i].bottom)).sort((a,b)=>a-b);
 const gap=gaps.length?gaps[Math.floor(gaps.length/2)]:0,stride=height+gap;
 const shifts=boxes.map((box,i)=>({id:box.id,offset:i===from?0:to>from&&i>from&&i<=to?-stride:to<from&&i>=to&&i<from?stride:0}));
 // Always mark the leading gap of the placeholder, in either direction.
 const slotTop=to>from?boxes[to].bottom-height:boxes[to].top;
 return {targetId:boxes[to].id,shifts,markerY:slotTop-gap/2-scrollDelta};
}
