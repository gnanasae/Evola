export const ROW_ACTION_WIDTH=132;
export const LONG_PRESS_MS=550;
export type RowMotion={kind:'pending'|'vertical'|'reveal';reveal:number};

/** Small DOM-independent state machine shared by pointer and long-press input. */
export class RowGesture {
  private x=0;private y=0;private initial=0;
  active=false;locked=false;held=false;
  begin(x:number,y:number,open:boolean){this.x=x;this.y=y;this.initial=open?ROW_ACTION_WIDTH:0;this.active=true;this.locked=false;this.held=false;}
  move(x:number,y:number):RowMotion {
    if(!this.active)return {kind:'pending',reveal:this.initial};
    const dx=x-this.x,dy=y-this.y;
    if(!this.locked&&Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){this.active=false;return {kind:'vertical',reveal:this.initial};}
    if(!this.locked&&(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.4))return {kind:'pending',reveal:this.initial};
    this.locked=true;
    return {kind:'reveal',reveal:Math.max(0,Math.min(ROW_ACTION_WIDTH,this.initial-dx))};
  }
  longPress(){if(!this.active||this.locked)return false;this.held=true;return true;}
  finish(x:number,y:number):{handled:boolean;open:boolean}{
    if(!this.active)return {handled:false,open:this.initial>0};
    const held=this.held,result=this.move(x,y),handled=this.locked||held;
    this.active=false;
    return {handled,open:held||result.kind==='reveal'&&result.reveal>=55};
  }
  cancel(){this.active=false;this.locked=false;this.held=false;return this.initial>0;}
}
