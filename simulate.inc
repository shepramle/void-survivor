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
   const a=t*(kind==='circle'?1.7:.58)
   stick=[0,0,Math.cos(a)*55,Math.sin(a)*55]
  }
  const old=hp
  tick(1/60)
  if(old>hp)damage+=old-hp
  if(kind==='endurance')hp=max
  if(lastBoss!==slain){events.push(Math.floor(t));lastBoss=slain}
  peak=Math.max(peak,foes.length)
 }
 return {ms:Math.round(performance.now()-begin),t:Math.floor(t),k,lvl,peak,damage:Math.round(damage),events,mode}
}

