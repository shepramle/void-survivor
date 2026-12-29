export const pi=Math.PI,rand=Math.random
export function sky(w:number,h:number){
 const bg=document.createElement('canvas');bg.width=w;bg.height=h
 const c=bg.getContext('2d')!, X=w*.755,Y=h*(w<h?.235:.43),R=Math.min(w*.205,h*.335)
 let seed=76
 function r(){seed=seed*16807%2147483647;return seed/2147483647}
 let g=c.createRadialGradient(X,Y,0,X,Y,R*2.6)
 ;['#ff9948','#ff5839','#9d2950','#432049','#201736','#0b0b21'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<w*h/130;i++){let x=r()*w,y=r()*h;c.fillStyle=r()<.6?'#ffe4ca77':'#fff2dc';c.fillRect(x,y,1,1);if(r()<.023){c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)}}
 let sun=c.createLinearGradient(0,Y-R,0,Y+R);sun.addColorStop(0,'#fff8bb');sun.addColorStop(.54,'#ffae4f');sun.addColorStop(1,'#ff493c')
 c.fillStyle=sun
 for(let j=-Math.floor(R);j<R;j++){let d=Math.sqrt(R*R-j*j);if(j<-R*.22||Math.floor(j+R)%Math.max(5,Math.round(R*.087))>j/R*6+1)c.fillRect(Math.round(X-d),Math.round(Y+j),Math.round(2*d),1)}
 for(let i=0;i<100;i++){c.fillStyle=r()<.5?'#ff856744':'#46153544';c.fillRect(X+(r()-.6)*R*4,Y+(r()-.26)*R*1.55,r()*R*.75,1+r()*2)}
 ;['#ae3450','#74224b','#431c45','#251636','#100e25','#09091a'].forEach((v,k)=>{
 let n=0
 for(let x=0;x<w;x++){
 n=n*.95+(r()-.5)*5
 let y=h*(.685+k*.065)+n+Math.sin(x*.032+k*6.8)*9+Math.sin(x*.09+k)*4-Math.max(0,Math.abs(x-X)/w-.085)*h*.66
 c.fillStyle=v;c.fillRect(x,Math.floor(y),1,h);if(r()<.38){c.fillStyle='#ff835737';c.fillRect(x,Math.floor(y),1,r()*6)}
 }})
 let shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#08081bc9');shade.addColorStop(.39,'#08081b91');shade.addColorStop(.73,'#08081b00');c.fillStyle=shade;c.fillRect(0,0,w,h)
 return bg
}
export function ship(c:CanvasRenderingContext2D,x:number,y:number,a:number,s:number,color:string,t:number){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
 function poly(v:string,...p:number[]){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=v;c.fill()}
 for(let side of [1,-1]){
 c.scale(1,side)
 poly('#ff4034aa',-11,3,-66-5*Math.sin(t*20),4,-12,6)
 poly('#ffec93',-12,3,-41-4*Math.cos(t*22),4,-12,5)
 const light=side<0?'#fff4d7':'#9995af'
 if(color==='#61f8ff'){
  poly('#13122c',28,0,-21,10,-12,1)
  poly(light,24,0,-16,8,-5,0)
  poly(color,13,1,-21,6,-15,4)
 }else if(color==='#ffca56'){
  poly('#111124',17,0,11,10,-12,14,-19,8,-12,0)
  poly(light,15,0,8,8,-11,12,-16,8,-6,0)
  poly('#37314b',11,6,6,11,-15,12,-9,7)
  poly(color,9,7,5,10,-10,11,-7,8)
 }else if(color==='#cc84ff'){
  poly('#100f27',21,0,-11,14,-20,7,-9,0)
  poly(light,18,0,-10,12,-16,7,-7,0)
  poly(color,16,10,-11,12,-12,7,4,6)
  poly('#332750',14,10,-9,11,-6,9)
 }else if(color==='#64ffae'){
  poly('#111027',24,0,-5,12,-18,14,-11,0)
  poly(light,20,0,-6,10,-15,12,-6,0)
  poly(color,6,5,-18,14,-14,8)
  poly('#fff9db',12,6,-10,9,-4,6)
 }else{
 poly('#121129',25,0,4,4,-18,15,-13,7,-19,7,-16,2,-11,0)
 poly(side<0?'#fff4d7':'#9995af',17,0,2,3,-14,12,-8,3,-11,0)
 poly(color,4,2,-14,12,-6,5)
 }
 poly('#322739',-4,3,-15,6,-16,2,-7,1)
 poly(color,-6,2,-15,4,-14,2)
 poly('#fff7d1',-15,2,-15,6,-17,5,-17,3)
 poly('#222039',11,0,4,2,-2,1,-3,0)
 poly('#65edff',8,0,3,1,-1,0)
 c.scale(1,side)
 }c.restore()
}
