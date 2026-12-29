export const sectors=['Затмение','Ледяная дуга','Янтарный пояс','Сердце пустоты']
const colors=[[157,70,172],[37,164,208],[216,111,47],[95,87,245]]
const light=[[255,138,86],[120,242,255],[255,203,98],[239,124,255]]
function surface(w:number,h:number){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')!
}
const smooth=(n:number)=>n*n*(3-2*n)
const mix=(a:number,b:number,f:number)=>a+(b-a)*f
let seed=329
const table=Float32Array.from({length:65536},()=> (seed=seed*16807%2147483647)/2147483647)
function noise(x:number,y:number){
 const a=Math.floor(x),b=Math.floor(y),f=smooth(x-a),g=smooth(y-b)
 const i=a+b*257
 return mix(mix(table[i&65535],table[(i+1)&65535],f),mix(table[(i+257)&65535],table[(i+258)&65535],f),g)
}
function cloud(x:number,y:number){
 return noise(x,y)*.46+noise(x*2,y*2)*.26+noise(x*4,y*4)*.16+noise(x*9,y*9)*.08+noise(x*21,y*21)*.04
}
function make(id:number){
 const gas=surface(416,256),orb=surface(192,192),tone=colors[id],sun=light[id]
 const nebula=gas.createImageData(416,256)
 for(let j=0;j<256;j++)for(let i=0;i<416;i++){
  const x=i/75+id*52,y=j/67
  const swirl=cloud(x,y),dust=cloud(x+2*swirl,y+swirl*1.7)
  const band=Math.abs(j/256-.5+(i/416-.5)*(id%2?-.84:.84)+.55*(swirl-.5))
  const intensity=Math.max(0,dust-.25)**1.6*Math.exp(-band*4)*.95
  const p=(j*416+i)*4
  for(let k=0;k<3;k++)nebula.data[p+k]=[9,9,26][k]+tone[k]*intensity+sun[k]*Math.max(0,swirl-.5)*.09
  nebula.data[p+3]=255
 }
 gas.putImageData(nebula,0,0)
 const sphere=orb.createImageData(192,192)
 for(let j=0;j<192;j++)for(let i=0;i<192;i++){
  const x=(i-95.5)/95,y=(j-95.5)/95,r=x*x+y*y
  if(r>1)continue
  const z=Math.sqrt(1-r),a=x*3+id*31,b=y*3+z*.6
  const texture=cloud(a,b),stripe=noise(a*.3,b*8+texture*2)
  const land=id===2?stripe:cloud(a+texture,b+texture)
  const lit=Math.max(0,-x*.72-y*.56-z*(id===0?.89:.16))
  const shine=lit*(.17+.58*land)+Math.pow(1-z,3)*(.06+lit*.77)
  const p=(j*192+i)*4
  for(let k=0;k<3;k++)sphere.data[p+k]=[16,13,35][k]+tone[k]*(.028+texture*.08)+sun[k]*shine
  sphere.data[p+3]=255
 }
 orb.putImageData(sphere,0,0)
 return {gas:gas.canvas,orb:orb.canvas}
}
const maps:ReturnType<typeof make>[]=[]
export function prepare(i:number){if(!maps[i])maps[i]=make(i)}
function scene(c:CanvasRenderingContext2D,w:number,h:number,id:number,dx:number,dy:number){
 const {gas,orb}=maps[id]??(maps[id]=make(id))
 c.drawImage(gas,-w*.08+dx*.35,-h*.08+dy*.35,w*1.16,h*1.16)
 const R=Math.min(w*.225,h*.29)*(id===3?.79:1)
 c.save()
 c.translate(w*(id%2?.18:.82)+dx,h*([.32,.68,.29,.68][id])+dy)
 const glow=c.createRadialGradient(0,0,R*.97,0,0,R*1.58)
 glow.addColorStop(0,'rgba('+light[id].join(',')+',.29)');glow.addColorStop(.13,'rgba('+colors[id].join(',')+',.12)');glow.addColorStop(1,'transparent')
 c.fillStyle=glow;c.fillRect(-2*R,-2*R,4*R,4*R)
 function arc(front:boolean){
  if(!id)return
  c.save();c.rotate([0,-.37,.25,-.85][id])
  for(let n=0;n<15;n++){
   if(n===5||n===6)continue
   const radius=R*(1.18+n*.045)
   c.strokeStyle='rgba('+light[id].join(',')+','+(.09+.19*noise(n,1))+')'
   c.lineWidth=R*.028;c.beginPath()
   c.ellipse(0,0,radius,radius*(id===3?.48:.205),0,front?0:Math.PI,front?Math.PI:2*Math.PI);c.stroke()
  }
  c.restore()
 }
 arc(false)
 if(id%2)c.scale(-1,1)
 c.drawImage(orb,-R,-R,2*R,2*R)
 if(id%2)c.scale(-1,1)
 arc(true)
 if(id===0||id===2){
  const r=R*.15
  c.fillStyle='#59405a';c.beginPath();c.arc(-R*1.29,R*.77,r,0,Math.PI*2);c.fill()
  c.fillStyle='#14132c';c.beginPath();c.arc(-R*1.26,R*.8,r,0,Math.PI*2);c.fill()
 }
 c.restore()
}
export class Journey{
 current=0;previous=0;age=0;x=0;y=0
 tick(id:number,d:number,vx:number,vy:number){
  if(id!==this.current){this.previous=this.current;this.current=id;this.age=0}
  this.age+=d;this.x+=vx*d;this.y+=vy*d
 }
 draw(c:CanvasRenderingContext2D,w:number,h:number){
  const dx=Math.sin(this.x/520+this.age*.031)*w*.043,dy=Math.sin(this.y/480+this.age*.048)*h*.048
  c.save()
  if(this.age<2&&this.previous!==this.current){
   scene(c,w,h,this.previous,dx,dy)
   c.globalAlpha=smooth(this.age/2)
  }
  scene(c,w,h,this.current,dx,dy)
  c.restore()
 }
}
