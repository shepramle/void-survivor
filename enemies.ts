export const titles=['Таран','Близнецы','Мортира','Затмение']
type Unit={x:number,y:number,kind:number,r:number,hp:number}
const colors=['#ff7557','#ffb94d','#cd95ff','#ff5977']
const tau=Math.PI*2
export function steer(o:Unit,l:number,t:number,d:number,s:number){
 const family=o.kind%3
 const a=Math.atan2(-o.y,-o.x)
 const weave=family===1?.46*Math.sin(t*3+o.kind):0
 const pulse=family===2?.95+.34*Math.sin(t*2.7+o.kind):1
 const distance=Math.min(l,d*s*pulse)
 o.x+=Math.cos(a+weave)*distance;o.y+=Math.sin(a+weave)*distance
}
export function paint(c:CanvasRenderingContext2D,o:Unit,id:number,rage:boolean,t:number){
 const large=o.kind===9,style=large?id:o.kind%3
 const ink=colors[style],unit=o.r/12
 c.save();c.translate(o.x,o.y);c.rotate(Math.atan2(-o.y,-o.x));c.scale(unit,unit)
 function plate(fill:string,...p:number[]){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
 }
 const wing=large?1+Math.sin(t*3)*.09:1
 for(const side of [-1,1]){
  c.save();c.scale(1,side*wing)
  if(style===0){
   plate(ink,14,0,-10,12,-5,3,-9,0)
   plate('#511e37',9,0,-6,8,-2,3,-6,0)
  }else if(style===1){
   plate(ink,10,10,-8,8,-12,3,0,0,5,3)
   plate('#693238',7,8,-6,7,-9,4,3,3)
   plate('#ffe1a0',12,10,1,9,4,7)
  }else if(style===2){
   plate(ink,9,0,7,8,-3,12,-11,6,-11,0)
   plate('#3c245f',6,0,5,6,-3,9,-8,5,-8,0)
   plate(ink,-5,3,-14,7,-8,1)
  }else{
   plate(ink,9,0,5,9,-6,13,-12,5,-8,0)
   plate('#591b43',7,0,2,8,-6,10,-10,3,-6,0)
   plate('#ffbd88',14,10,3,7,1,4,6,4)
  }
  if(large){
   plate('#301939',10,1,-6,7,-12,4,-9,0)
   plate(ink,9,1,-7,5,-3,2)
   plate('#fff6d0',6,2,-3,4,0,2)
   c.fillStyle=ink;c.fillRect(-10,2,2,2)
  }else if(o.kind>=3){c.fillStyle='#fff2ce';c.fillRect(-5,4,3,2)}
  c.restore()
 }
 c.fillStyle='#180f29';c.fillRect(-4,-4,8,8)
 c.fillStyle=large&&rage?'#ff284d':'#fff1b5';c.fillRect(-2.5,-2.5,5,5)
 if(large){c.rotate(t*(rage?2:1));c.strokeStyle=ink;c.lineWidth=.65
 for(let j=0;j<4;j++){c.beginPath();c.arc(0,0,rage?14:12,j*tau/4,j*tau/4+.85);c.stroke()}}
 c.restore()
}

// Attack positions stay fixed in world space after the warning appears.
export class Duel{
 echo=0;wait=1.6
 timer=0
 x=0;y=0;a=0
 width=0
 id:number
 constructor(id:number){this.id=id}
 lanes(){
  if(this.id===1)return [[this.a,0],[this.a,42]]
  if(this.id===3)return [[this.a,0],[this.a+Math.PI/2,0]]
  return [[this.a,0]]
 }
 step(o:Unit,d:number,vx:number,vy:number,rage:boolean){
  const l=Math.hypot(o.x,o.y)||.01
  this.echo=Math.max(0,this.echo-d);this.x-=vx*d;this.y-=vy*d
  if(this.timer<=0){
   const dist=Math.min(145,52+l*.14)*d*Math.min(1,(l-65)/20)
   o.x-=o.x/l*dist;o.y-=o.y/l*dist
   if((this.wait-=d)<=0&&l<210){
    this.timer=1.48;this.x=0;this.y=0
    this.a=Math.atan2(-o.y,-o.x);this.width=rage?9:6
    if(this.id===0){this.x=o.x;this.y=o.y;this.width=23}
   }
   return false
  }
  this.timer-=d
  if(this.timer>.32)return false
  if(this.timer<=0){this.echo=.19;this.wait=rage?2.25:3.9}
  if(this.id===0){
   const travel=230*Math.min(1,1-this.timer/.32)
   o.x=this.x+Math.cos(this.a)*travel;o.y=this.y+Math.sin(this.a)*travel
   return false
  }
  if(this.id===2)return Math.hypot(this.x,this.y)<this.width*5+5
  return this.lanes().some(([a,shift])=>Math.abs(-this.x*Math.sin(a)+this.y*Math.cos(a)+shift)<this.width+5)
 }
 draw(c:CanvasRenderingContext2D,fx=true){
  if(this.timer<=0&&this.echo<=0)return
  const tail=this.timer<=0,hit=this.timer<=.32
  if(tail&&!fx)return
  const charge=Math.min(1,(1.48-this.timer)/1.16),pulse=Math.max(0,this.timer/.32)
  const hue=['#ff713e','#ffc45d','#ff724a','#ed74ff'][this.id]
  const radius=this.width
  c.save();c.translate(this.x,this.y)
  if(tail)c.globalAlpha=.23*this.echo/.19
  const line=(x:number,y:number,x2:number,y2:number,color:string,width=1)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function ring(r:number,color:string,width=1,fill=''){
   c.beginPath();c.arc(0,0,r,0,tau)
   if(fill){c.fillStyle=fill;c.fill()}
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  if(this.id===2){
   const r=radius*5
   if(!hit){
    ring(r,'#ff6953',1.5,'#ff362222')
    ring(Math.max(1,r*(1-charge)),'#ffc57a',1.5)
    for(let i=0;i<8;i++){
     c.rotate(tau/8);line(r-5,0,r+2,0,'#ff8c5e',2)
    }
    c.rotate(charge*2)
    for(let i=0;i<4;i++){c.rotate(tau/4);line(3,0,9,0,'#ffe0a3',1.5)}
   }else{
    const fire=c.createRadialGradient(0,0,0,0,0,r)
    fire.addColorStop(0,'#fff5b7');fire.addColorStop(.35,'#ffa63ccd');fire.addColorStop(1,'#ff372c55')
    c.fillStyle=fire;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
    ring(r,hue,2)
    if(fx){
     ring(r*(1-pulse**3),'#fff4c4',2)
     for(let i=0;i<15;i++){
      c.rotate(2.4);const x=r*(1-pulse*.8)*(.6+i%4*.12)
      line(x,0,x+5,0,'#ffe291',1.4)
     }
    }
   }
  }else for(const [a,shift] of this.lanes()){
   c.save();c.rotate(a);c.translate(0,shift)
   const ram=this.id===0,L=ram?0:-1800,R=ram?230:1800
   if(!hit){
    c.fillStyle='#ff3e3226';c.fillRect(L,-radius,R-L,2*radius)
    for(const sign of [-1,1]){
     const y=sign*radius
     line(L,y,R,y,'#ff534e',1.2)
     if(fx)line(L,y*(1-charge),R,y*(1-charge),'#ffbb85aa',1)
    }
    if(ram){
     for(let i=0;i<6;i++){
      const x=16+i*35+(fx?charge*35%35:0)
      for(const sign of [-1,1])line(x-8,sign*8,x,0,'#ffb275',2)
     }
    }else{
     c.setLineDash([6,7]);c.lineDashOffset=-charge*35
     line(L,0,R,0,'#ffdec2',1);c.setLineDash([])
    }
   }else{
    const end=ram?R*(1-pulse):R
    const begin=ram?Math.max(0,end-113):L
    if(fx){c.shadowColor=hue;c.shadowBlur=9}
    if(ram){
     for(const sign of [-1,1]){
      c.fillStyle='#ff612eaa';c.beginPath();c.moveTo(begin,0);c.lineTo(end,sign*radius);c.lineTo(end,0);c.fill()
      line(begin,0,end,sign*11,'#ffda81',2)
     }
    }else{
     line(L,0,R,0,hue,radius*2)
     line(L,0,R,0,'#fff4c8',radius*(.45+.67*pulse))
    }
    c.shadowBlur=0
    if(fx)for(let i=0;i<16;i++){
     const x=ram?begin+(end-begin)*i/16:((i*97+280*(1-pulse))%790)-395
     const y=(i%2?1:-1)*radius*.8
     line(x,y,x+6,y,'#fff7e0',1)
    }
   }
   c.restore()
  }
  if(this.id===3&&hit)ring(9+14*(1-pulse),'#ffd1ff',2)
  c.restore()
 }
}

