import {ship} from './art'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
export function mountBay(el:HTMLCanvasElement,color:string){
 const ctx=el.getContext('2d')!
 let x=0,y=0,vx=0,vy=0,roll=0,scale=4.45,bob=0,hover=false
 let grip:{x:number,y:number,id:number}|null=null
 function point(e:PointerEvent){
  const box=el.getBoundingClientRect()
  return {x:(e.clientX-box.left)*360/box.width-185,y:(e.clientY-box.top)*180/box.height-90}
 }
 function hit(p:{x:number,y:number}){
  return Math.hypot((p.x-x)/24,(p.y-y-bob)/15)<scale
 }
 function release(){grip=null;hover=false;el.style.cursor=''}
 el.onpointerdown=e=>{
  const p=point(e)
  if(!e.isPrimary||e.button!==0||!hit(p))return
  grip={x:p.x-x,y:p.y-y,id:e.pointerId}
  vx=vy=0;el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'
 }
 el.onpointermove=e=>{
  const p=point(e)
  if(grip){
   if(e.pointerId!==grip.id)return
   x=Math.max(-106,Math.min(98,p.x-grip.x))
   y=Math.max(-42,Math.min(42,p.y-grip.y))
   scale=Math.min(scale,4.45-Math.max(Math.abs(y)/42,Math.abs(x)/106)*1.7)
  }else{
   hover=hit(p);el.style.cursor=hover?'grab':''
  }
 }
 el.onpointerleave=()=>{if(!grip)release()}
 el.onlostpointercapture=release
 el.onpointercancel=release
 return (t:number,d:number)=>{
  if(!document.hasFocus()&&grip)release()
  if(!grip){
   for(let i=0;i<4;i++){
    vx-=(x*96+vx*13)*d/4;vy-=(y*96+vy*13)*d/4
    x+=vx*d/4;y+=vy*d/4
   }
  }
  const pull=Math.max(Math.abs(y)/42,Math.abs(x)/106)
  scale+=(4.45-pull*1.7-scale)*Math.min(1,d*14)
  roll+=((y*.006-x*.001)-roll)*Math.min(1,d*12)
  bob=reduce.matches||grip?0:Math.sin(t*2)*3
  ctx.clearRect(0,0,360,180)
  ctx.shadowColor=color;ctx.shadowBlur=grip?8:hover?5:0
  ship(ctx,185+x,90+y+bob,-.21+roll,scale,color,t)
 }
}
function buttonAt(e:Event){return (e.target as Element)?.closest?.('button:enabled')}
document.addEventListener('pointermove',e=>{
 const b=buttonAt(e) as HTMLElement
 if(!b||reduce.matches||e.pointerType==='touch')return
 const r=b.getBoundingClientRect()
 b.style.setProperty('--mx',e.clientX-r.left+'px')
 b.style.setProperty('--my',e.clientY-r.top+'px')
})
document.addEventListener('pointerdown',e=>{
 const b=buttonAt(e)
 if(!b||e.button!==0||reduce.matches)return
 const pulse=document.createElement('div')
 pulse.className='pulse'
 pulse.style.left=e.clientX+'px';pulse.style.top=e.clientY+'px'
 pulse.style.color=getComputedStyle(b).getPropertyValue('--tone')||'#ffb088'
 document.body.append(pulse)
 pulse.animate([{transform:'scale(.12)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:390,easing:'cubic-bezier(.16,.65,.35,1)'}).finished.then(()=>pulse.remove())
})
