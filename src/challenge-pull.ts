export function challengePull(dx:number,dy:number):'cancel'|'idle'|'pull'|'ready'{
 if(Math.abs(dx)>Math.abs(dy)*.65)return 'cancel';
 if(dy>=220)return 'ready';
 if(dy>=100)return 'pull';
 return 'idle';
}
