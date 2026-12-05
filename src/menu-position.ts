export function menuPosition(anchor:{left:number;right:number;top:number;bottom:number},menu:{width:number;height:number},viewport:{left:number;top:number;width:number;height:number}){
 const gap=4,pad=12,right=viewport.left+viewport.width,bottom=viewport.top+viewport.height;
 const left=Math.max(viewport.left+pad,Math.min(anchor.right-menu.width,right-menu.width-pad));
 const below=anchor.bottom+gap,above=anchor.top-menu.height-gap;
 const top=below+menu.height<=bottom-pad?below:Math.max(viewport.top+pad,above);
 return {left,top};
}

// Keep an activity menu inside both its scrolling list and the visual viewport.
export function activityMenuPosition(anchor:{top:number},list:{top:number;bottom:number},viewport:{top:number;bottom:number},menuHeight:number){
 const pad=4,top=Math.max(list.top,viewport.top)+pad,bottom=Math.min(list.bottom,viewport.bottom)-pad;
 const available=Math.max(0,bottom-top),height=Math.min(Math.max(0,menuHeight),available);
 const absoluteTop=Math.max(top,Math.min(anchor.top,bottom-height));
 return {top:absoluteTop-anchor.top,maxHeight:available};
}
export function menuKeyIndex(key:string,index:number,count:number){
 if(count<=0)return null;
 if(key==='Home')return 0;
 if(key==='End')return count-1;
 if(key==='ArrowDown')return (index+1)%count;
 if(key==='ArrowUp')return index<=0?count-1:index-1;
 return null;
}
