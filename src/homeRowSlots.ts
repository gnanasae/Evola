export function homeRowSlots(height:number,minimum=64,gap=6,padding=6){
 const available=Math.max(0,height-padding),count=Math.max(1,Math.floor((available+gap)/(minimum+gap)));
 return {count,rowHeight:Math.max(minimum,(available-gap*(count-1))/count)};
}
