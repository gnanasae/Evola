export function menuPosition(anchor:{left:number;right:number;top:number;bottom:number},menu:{width:number;height:number},viewport:{left:number;top:number;width:number;height:number}){
 const gap=4,pad=12,right=viewport.left+viewport.width,bottom=viewport.top+viewport.height;
 const left=Math.max(viewport.left+pad,Math.min(anchor.right-menu.width,right-menu.width-pad));
 const below=anchor.bottom+gap,above=anchor.top-menu.height-gap;
 const top=below+menu.height<=bottom-pad?below:Math.max(viewport.top+pad,above);
 return {left,top};
}
