window.sim=(kind)=>{
 let seed=77;Math.random=()=> (seed=seed*16807%2147483647)/2147483647
 save.sound=false;save.id=kind==='veteran'?2:0;save.power=kind==='veteran'?10:0
 start()
 if(kind==='stress'){
  hp=max=5000;lv.fill(5);t=800;boss=4
  for(let i=0;i<180;i++)foes.push(obj(Math.sin(i)*208,Math.cos(i)*208,6,i%9,1e7))
  next=100
 }
 let events=[],peak=0,damage=0,lastBoss=0
 const begin=performance.now()
 for(let i=0;i<(kind==='stress'?900:57000);i++){
  if(mode==='up'){
   const options=[...document.querySelectorAll('.cards button')].map(b=>+b.dataset.a.slice(1))
   const order=[0,15,7,5,3,17,8,9,20,16,18,2,4,1,12,6]
   const pick=order.find(j=>options.includes(j))??options[0]
   action('u'+pick)
  }
  if(mode!=='play')break
  if(kind!=='idle'&&kind!=='stress'){
if(i%9===0){
 let best=-Infinity,dir=0
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8,x=Math.cos(a),y=Math.sin(a)
  let cost=0
  for(const o of foes){
   const r=Math.hypot(o.x,o.y)||.1
   if(r>170)continue
   for(const d of [20,45,75]){
    const gap=Math.hypot(o.x-x*d,o.y-y*d)-o.r-d*.36
    cost+=gap<12?450:5000/(gap*gap)
   }
  }
  for(const b of blasts)if(Math.hypot(b.x-x*60,b.y-y*60)<55)cost+=500
  if(duel?.timer>0){
   const X=duel.x-55*x,Y=duel.y-55*y
   if(duel.id===2?Math.hypot(X,Y)<55:duel.lanes().some(([a,z])=>Math.abs(-X*Math.sin(a)+Y*Math.cos(a)+z)<duel.width+12))cost+=600
  }
  const score=-cost+1.5*Math.cos(a-t*.43)
  if(score>best){dir=a;best=score}
 }
 stick=[0,0,55*Math.cos(dir),55*Math.sin(dir)]
}
  } const old=hp
  tick(1/60)
  if(old>hp)damage+=old-hp
  if(kind==='endurance')hp=max
  if(lastBoss!==slain){events.push(Math.floor(t));lastBoss=slain}
  peak=Math.max(peak,foes.length)
 }
 return {ms:Math.round(performance.now()-begin),t:Math.floor(t),k,lvl,peak,damage:Math.round(damage),events,mode}
}


