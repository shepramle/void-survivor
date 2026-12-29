import {model,purchase,workshop,arsenal,evolutions} from './gear'
import {Journey,sectors,prepare} from './sectors'
let journey=new Journey()
import {awards,badge,archive,summary,wreck} from './rewards'
import {mountBay} from './motion'
let drawBay:ReturnType<typeof mountBay>|undefined
import {hangar,card} from './panels'
import {Duel,paint,steer,titles} from './enemies'
let duel:Duel|undefined
import {sky,ship,rand,pi} from './art'
const $=(id:string)=>document.getElementById(id)!,cv=document.querySelector('canvas')!,c=cv.getContext('2d')!
let W=0,H=0,bg:HTMLCanvasElement
function resize(){W=cv.width=Math.round(innerWidth/2);H=cv.height=Math.round(innerHeight/2);bg=sky(W,H)}
resize();addEventListener('resize',()=>{resize();paintedMode=''})
let mode='home',clock=0

const layers=[22,34,52].map((cell,i)=>{
 const tile=document.createElement('canvas'),ctx=tile.getContext('2d')!
 tile.width=tile.height=cell*24
 let seed=929+i
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let row=0;row<24;row++)for(let col=0;col<24;col++){
  const x=col*cell+2+Math.floor(random()*(cell-4)),y=row*cell+2+Math.floor(random()*(cell-4))
  ctx.globalAlpha=.46+random()*.54
  ctx.fillStyle=['#57557e','#9386c8',random()<.5?'#ffcab4':'#c6e8ff'][i]
  ctx.fillRect(x,y,1,1)
  if(i===2&&random()<.15){ctx.globalAlpha=.26;ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}
 }
 return {pattern:c.createPattern(tile,'repeat')!,size:tile.width,x:0,y:0,rate:[.14,.34,.65][i]}
})
function drawSpace(){
 if(save.detail)journey.draw(c,W,H);else{c.fillStyle="#0d0c22";c.fillRect(0,0,W,H)}
 for(const layer of layers){
  c.save();c.globalAlpha=.7;const x=Math.round(layer.x),y=Math.round(layer.y)
  c.translate(x,y);c.fillStyle=layer.pattern;c.fillRect(-x,-y,W,H);c.restore()
 }
}
let save={detail:true,guide:true,sensitivity:100,score:70,ambience:50,effects:70,parts:Array.from({length:5},()=>[0,0,0]),medals:[] as number[],recordKills:0,recordLevel:0,chiefs:0,ships:0,wins:0,best:0,total:0,runs:0,coins:0,id:0,power:0,sound:true,fx:true}
try{Object.assign(save,JSON.parse(localStorage.void01||'{}'))}catch{}
function persist(){try{localStorage.void01=JSON.stringify(save)}catch{}}
const music=new Audio(new URL('./theme.wav',import.meta.url).href);music.loop=true;music.volume=.27
let ac:AudioContext
function beep(f=550,d=.06){
 if(!save.sound||!save.effects||!ac)return
 let o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.35,ac.currentTime+d);g.gain.value=.046*save.effects/70;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)
}
const sound=()=>$('sound').textContent='♫ Звук '+(save.sound?'вкл':'выкл')
sound()
const battle=new Audio(new URL('./boss.wav',import.meta.url).href)
const air=new Audio(new URL('./space.wav',import.meta.url).href)
const impact=new Audio(new URL('./blast.wav',import.meta.url).href)
const tracks=[music,battle,air]
for(const track of tracks){track.loop=true;track.volume=0}
let desired=[0,0,0]
function syncMusic(){
 const menu=!$('home').hidden
 const muted=!save.sound||document.hidden||(!menu&&mode!=='play')
 if(muted){tracks.forEach(track=>{track.pause();track.volume=0});impact.pause();return}
 const fighting=mode==='play'&&!!duel
 desired=[fighting?0:(menu?.17:.27)*save.score/70,fighting?.31*save.score/70:0,(menu?.09:.15)*save.ambience/50]
 tracks.forEach((track,i)=>{if(desired[i]&&track.paused)track.play().catch(()=>{})})
}
function mixTracks(d:number){
 tracks.forEach((track,i)=>{
  if(track.paused)return
  const gap=desired[i]-track.volume
  track.volume=Math.abs(gap)<.003?desired[i]:Math.max(0,Math.min(1,track.volume+gap*Math.min(1,d*5)))
  if(track.volume===0)track.pause()
 })
}
function attackSound(id:number){
 if(!save.sound||!save.effects||document.hidden)return
 impact.volume=.38*save.effects/70;impact.currentTime=0
 impact.preservesPitch=false;impact.playbackRate=[.79,1.35,.67,1.08][id]
 impact.play().catch(()=>{})
}
const channels=['score','ambience','effects'] as const
function sliders(){
 return channels.map((key,i)=>'<label class="mix">'+['Музыка','Атмосфера','Эффекты'][i]+'<input type="range" min="0" max="100" data-mix="'+key+'" value="'+save[key]+'"><output>'+save[key]+'%</output></label>').join('')
}
document.addEventListener('input',e=>{
 const input=e.target as HTMLInputElement
 const key=input.dataset.mix==='sensitivity'?'sensitivity':channels.find(k=>k===input.dataset.mix)
 if(!key)return
 save[key]=input.valueAsNumber;input.nextElementSibling!.textContent=input.value+'%'
 persist();syncMusic()
})
syncMusic()
document.addEventListener('visibilitychange',syncMusic)
for(const event of ['pointerdown','pointerup','keydown','click']){
 document.addEventListener(event,()=>{if(tracks.some((track,i)=>track.paused&&desired[i]))syncMusic()},true)
}

const names=['Стриж','Фантом','Титан','Вега','Комета'],colors=['#ff532d','#61f8ff','#ffca56','#cc84ff','#64ffae'],traits=['Баланс','Скорость +15%','Броня +30','Урон +15%','Темп огня +15%']
const fmt=(v:number)=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
const btn=(a:string,l:string)=>'<button data-a="'+a+'">'+l+'</button>',back=btn('home','В меню')
let accumulator=0
function screen(m:string,title='',content=''){
 if(m==='home')training=false
 $('coach').hidden=!training||m!=='play'
 if(m!=='play'){stick=[];accumulator=0}
 $('home').inert=m!=='home'
 if(mode!==m)$('overlay').scrollTop=0
 drawBay=undefined;mode=m;$('home').hidden=!['home','hangar','stats','settings','map','shop','armory'].includes(m);$('hud').hidden=m!=='play';$('overlay').hidden=!title
 document.querySelector('article')!.className=m
 document.querySelector('article')!.innerHTML='<h2>'+title+'</h2>'+content
 syncMusic()
 if(m!=='home'){drag=null;cv.style.cursor='';offsetX=offsetY=springX=springY=tilt=0}
}
const weapons=['Импульс','Ракеты','Веер','Лазер','Орбита','Искра','Пушка','Плазма']
const schedule=[60,300,600,900], bossHP=[95,680,1350,2000]
let barrage=9,blasts:Obj[]=[],still=0
let lv:number[],cd:number[],hp:number,max:number,lvl:number,xp:number,t:number,k:number,next:number,boss:number,ifr:number,angle:number,vx=0,vy=0
type Obj={x:number,y:number,r:number,kind:number,hp:number,dx:number,dy:number, hits?:Set<Obj>}
let foes:Obj[],shots:Obj[],bits:Obj[],gems:Obj[]
function obj(x:number,y:number,r:number,kind=0,hp=1,dx=0,dy=0){return{x,y,r,kind,hp,dx,dy}}
function start(learn=false){
 training=learn;lesson=travel=0;dodged=false;keys.clear()
 journey=new Journey();closed=false;bonus=slain=0;newAwards=[];stick=[]
 duel=undefined;barrage=9;blasts=[];still=0;lv=Array(21).fill(0);lv[0]=1;cd=Array(8).fill(0);hp=max=model(save).hp;lvl=1;xp=t=k=next=ifr=vx=vy=0;angle=-pi/2;boss=1;foes=[];shots=[];bits=[];gems=[];screen('play')
}
let lost=0,bonus=0,newAwards:number[]=[],closed=true,notice=0
function checkAwards(active:boolean){
 const count=active?k:0,age=active?t:0,level=active?lvl:0
 const best=Math.max(save.best,age),peak=Math.max(save.recordLevel,level),kills=Math.max(save.recordKills,count)
 const flags=[save.runs>=1,save.runs>=5,save.runs>=20,kills>=10,kills>=50,save.total+count>=100,kills>=250,save.total+count>=1000,best>=30,best>=60,best>=300,best>=600,peak>=5,peak>=10,peak>=20,...[1,2,4,8].map(bit=>save.chiefs&bit),save.wins>0,save.ships===31,active&&lv.slice(0,8).filter(Boolean).length>=4,active&&Math.max(...lv.slice(0,8))>=6,save.power>=1,save.power>=10]
 const ids=awards.map((_,i)=>i).filter(i=>flags[i]&&!save.medals.includes(i))
 if(!ids.length)return
 const reward=ids.reduce((n,i)=>n+awards[i][2],0)
 save.medals.push(...ids);save.coins+=reward;persist()
 if(!closed){bonus+=reward;newAwards.push(...ids)}
 const box=$('notice')
 box.innerHTML=badge(ids[0])+'<span>'+awards[ids[0]][0]+(ids.length>1?' и ещё '+(ids.length-1):'')+'</span><b>+'+reward+' кр.</b>'
 box.hidden=false;clearTimeout(notice);notice=window.setTimeout(()=>box.hidden=true,2200)
}
checkAwards(false)
function end(win=false){
 if(closed)return
 const dead=hp<=0,record=Math.floor(t)>save.best,coins=Math.floor(k/5)
 checkAwards(true)
 save.best=Math.max(save.best,Math.floor(t));save.total+=k;save.runs++;save.coins+=coins
 save.recordKills=Math.max(k,save.recordKills);save.recordLevel=Math.max(lvl,save.recordLevel)
 if(t>=1)save.ships|=1<<save.id
 if(win)save.wins++
 checkAwards(false);closed=true;persist()
 const show=()=>{
  const loadout=weapons.map((w,i)=>lv[i]===6?evolutions[i]:lv[i]?w+' '+lv[i]:'').filter(Boolean).join(' · ')
  screen('end',win?'Сектор очищен':dead?'Корабль потерян':'Забег завершён',
   '<small>'+names[save.id]+' / '+sectors[journey.current]+(record?'  /  Новый рекорд':'')+'</small>'+
   summary(['Время',fmt(t),'Цели',k,'Уровень',lvl,'Боссы',slain])+
   '<p>'+loadout+'</p><div class="loot"><span>За цели +'+coins+' · За награды +'+bonus+'</span><strong id="credit">+0 кр.</strong></div>'+
   (newAwards.length?'<div class="earnedList">'+newAwards.map(i=>'<span>'+badge(i)+awards[i][0]+'</span>').join('')+'</div>':'')+
   '<div class="actions">'+back+'<button class="go" data-a="start">Ещё раз ▶</button></div>')
  const el=$('credit'),begin=performance.now()
  function animate(now:number){
   if(!el.isConnected)return
   const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-begin)/820))
   el.textContent='+'+Math.round((coins+bonus)*(1-(1-f)**3))+' кр.'
   if(f<1)requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
 }
 if(dead&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  screen('dying');lost=0;finish=show;beep(165,.48)
 }else show()
}
let finish=()=>{},slain=0

const mods=weapons.concat(['Урон +10%','Темп огня +7%','Скорость +6%','Магнит +16','Броня +15','Ремонт +30','Размер пуль +1','Пробитие +1','Опыт +12%','Регенерация','Защита +5%','Дальность +10%','Критический удар +6%'])
function upgrade(){
 xp-=5+lvl*2;lvl++;beep(1300,.24)
 let pool=mods.map((_,i)=>i).filter(i=>i===13||lv[i]<6),html=''
 for(let n=0;n<3&&pool.length;n++){
  const owned=pool.filter(i=>i<8&&lv[i]>0)
  const choices=n===0&&lvl%2===0&&owned.length?owned:n===0&&lvl<=4?pool.filter(i=>i<8):pool
  const i=choices[Math.floor(rand()*choices.length)]
  pool.splice(pool.indexOf(i),1);html+=card(i,lv[i],mods[i],hp,max)
 }
 screen('up',training?'Выбери улучшение':'Уровень '+lvl,'<div class="cards">'+html+'</div>')
}
function action(a:string){
 if(!ac)ac=new AudioContext()
 if(a==='sound'){save.sound=!save.sound;sound();syncMusic();persist();if(mode==='settings')action('settings');return}
 beep()
 if(a==='start')start()
 if(a==='learn')start(true)
 if(a==='home')screen('home')
 if(a==='pause'&&mode==='play')screen('pause','Пауза','<p>WASD, стрелки или перетаскивание<br>Огонь автоматический. Собирай кристаллы.</p>'+btn('resume','Продолжить')+(training?btn('home','Выйти из тренировки'):btn('end','Завершить забег')))
 if(a==='end'&&!training)end()
 if(a==='resume')screen('play')
 if(a==='map'){
  screen('map','Карта секторов','<div class="routes">'+sectors.map((name,i)=>'<section><canvas width="360" height="200"></canvas><div><small>0'+(i+1)+' / '+fmt(schedule[i])+' · '+titles[i]+'</small><strong>'+name+'</strong></div></section>').join('')+'</div>'+back)
  document.querySelectorAll<HTMLCanvasElement>('.routes canvas').forEach((el,i)=>{
   const ctx=el.getContext('2d')!,view=new Journey()
   view.current=view.previous=i;view.draw(ctx,360,200)
   for(const layer of layers){ctx.fillStyle=layer.pattern;ctx.fillRect(0,0,360,200)}
  })
 }
 if(a==='stats')screen(a,'Статистика',archive(save,fmt)+back)
 if(a==='guide'||a==='detail'){save[a]=!save[a];persist();action('settings')}
 if(a==='fx'){save.fx=!save.fx;persist();action('settings')}
 if(a==='settings')screen(a,'Настройки',btn('sound',$('sound').textContent!)+sliders()+btn('fx','Частицы '+(save.fx?'вкл':'выкл'))+btn('detail','Фон · '+(save.detail?'Планеты':'Только звёзды'))+btn('guide','Подсказки '+(save.guide?'вкл':'выкл'))+'<label class="mix">Джойстик<input type="range" data-mix="sensitivity" min="50" max="175" step="5" value="'+save.sensitivity+'"><output>'+save.sensitivity+'%</output></label><p>WASD / стрелки / касание · Esc — пауза</p>'+back)
 if(a==='shop')screen(a,'Мастерская',workshop(save,names[save.id]))
 if(a==='armory')screen(a,'Эволюции',arsenal(weapons))
 if(/^part[012]$/.test(a)&&mode==='shop'&&purchase(save,+a.slice(-1))){persist();action('shop')}
 if(a==='buy'&&save.coins>=30&&save.power<10){save.coins-=30;save.power++;checkAwards(false);persist();action('shop')}
 if(a.startsWith('s-')){save.id=+a.slice(2);persist();action('hangar')}
 if(a==='hangar'){
  screen(a,'<span class="bank">'+save.coins+' кр.</span>Ангар',hangar(names,colors,traits,save))
  drawBay=mountBay(document.querySelector<HTMLCanvasElement>('.bay canvas')!,colors[save.id])
  document.querySelectorAll<HTMLCanvasElement>('.fleet canvas').forEach((el,j)=>ship(el.getContext('2d')!,60,31,-.23,1.8,colors[j],0))
 }
 if(/^u\d/.test(a)&&mode==='up'){let i=+a.slice(1);lv[i]++;if(!training)checkAwards(true);if(i===12)max+=15;hp=Math.min(max,hp+(i===13?30:i===12?15:0));screen('play')}
}
$('sound').dataset.a='sound'
document.onclick=e=>{let a=(e.target as HTMLElement).closest('button')?.dataset.a;if(a)action(a)}
const keys=new Set<string>()
let stick:number[]=[]
onkeydown=e=>{
 if(mode==='play')keys.add(e.code)
 if(e.code==='Escape'&&!e.repeat){
  if(mode==='pause')action('resume')
  else if(mode==='play')action('pause')
  else if(['stats','map','settings','hangar','end','trained'].includes(mode))action('home')
  else if(['shop','armory'].includes(mode))action('hangar')
 }
}
onkeyup=e=>keys.delete(e.code)
let drag:{id:number,x:number,y:number}|null=null
let offsetX=0,offsetY=0,springX=0,springY=0,tilt=0
function menuShip(){
 return {x:W*.76+offsetX,y:H*(W<H?.26:.47)+Math.sin(clock*1.5)*3+offsetY,scale:Math.min(W/164,H/100)}
}
function overShip(e:PointerEvent){
 const p=menuShip(),x=e.clientX*W/innerWidth-p.x,y=e.clientY*H/innerHeight-p.y
 return mode==='home'&&Math.hypot((x*.95-y*.305)/24,(x*.305+y*.95)/14)<p.scale
}
function drawMenuShip(d:number){
 if(!drag){
  const step=d/4
  for(let i=0;i<4;i++){
   springX-=(offsetX*86+springX*12)*step
   springY-=(offsetY*86+springY*12)*step
   offsetX+=springX*step;offsetY+=springY*step
  }
 }
 tilt+=(Math.max(-.34,Math.min(.34,(offsetY+.25*offsetX)*.006))-tilt)*d*12
 const p=menuShip()
 ship(c,p.x,p.y,-.31+tilt,p.scale,colors[save.id],clock)
}
onblur=()=>{keys.clear();stick=[];drag=null;cv.style.cursor='';if(mode==='play')action('pause')}
cv.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 if(overShip(e)){
  drag={id:e.pointerId,x:e.clientX*W/innerWidth-offsetX,y:e.clientY*H/innerHeight-offsetY}
  springX=springY=0;cv.style.cursor='grabbing'
 }else if(mode==='play')stick=[e.clientX,e.clientY,0,0]
 else return
 cv.setPointerCapture(e.pointerId)
}
cv.onpointermove=e=>{
 if(!e.isPrimary)return
 if(drag&&drag.id===e.pointerId){
  const base=H*(W<H?.26:.47)
  offsetX=Math.max(-W*.7,Math.min(W*.18,e.clientX*W/innerWidth-drag.x))
  offsetY=Math.max(14-base,Math.min(H-14-base,e.clientY*H/innerHeight-drag.y))
 }else if(mode==='home')cv.style.cursor=overShip(e)?'grab':''
 else if(stick.length){stick[2]=e.clientX-stick[0];stick[3]=e.clientY-stick[1]}
}
cv.onlostpointercapture=e=>{if(e.isPrimary){drag=null;stick=[];cv.style.cursor=''}}
const dist=(o:Obj)=>Math.hypot(o.x,o.y)
function tick(d:number){
 const previousKills=k,previousTime=Math.floor(t)
 t+=d;ifr-=d;hp=Math.min(max,hp+d*lv[17]*.22)
 const key=(a:string,b:string)=>+(keys.has(a)||keys.has(b))
 let x=(stick[2]||0)*save.sensitivity/4200+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),y=(stick[3]||0)*save.sensitivity/4200+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'),s=model(save).speed*(1+lv[10]*.06)/Math.max(1,Math.hypot(x,y))
 vx=x*s;vy=y*s
 for(let list of [foes,shots,bits,gems,blasts])for(let o of list){o.x+=(o.dx-vx)*d;o.y+=(o.dy-vy)*d}

 for(const layer of layers){
  layer.x=(layer.x-vx*d*layer.rate)%layer.size
  layer.y=(layer.y-vy*d*layer.rate)%layer.size
 }
 still=Math.hypot(vx,vy)<12?still+d:0
 if(duel)barrage=t+3
 if(!training&&t>=barrage){
  const idle=still>2
  barrage=t+(idle?3.4:Math.max(4,7-t/130))
  blasts.push(obj(0,0,idle?42:32,rand()*pi*2,1.45))
 }
 blasts=blasts.filter(b=>{
  const before=b.hp
  b.hp-=d
  if(before>0&&b.hp<=0){
   if(training)dodged=dist(b)>=b.r+5
   beep(105,.18)
   if(dist(b)<b.r+5&&ifr<=0){hp-=20*(1-lv[18]*.05);ifr=.68}
  }
  return b.hp>-.32
 })
 const big=t>=schedule[boss-1]&&!foes.some(o=>o.kind===9)
 if(!training&&((next-=d)<=0||big)){
  const a=rand()*pi*2,i=big?9:Math.floor(rand()*Math.min(9,2+t/30))
  const r=big?Math.min(195,W*.4,H*.4):Math.min(W/2/Math.abs(Math.cos(a)),H/2/Math.abs(Math.sin(a)))+24
  const health=big?bossHP[boss++-1]:3+Math.floor(i/2)+Math.floor(t/41)
  if(big){duel=new Duel(boss-2);battle.currentTime=0;syncMusic()}
  foes.push(obj(r*Math.cos(a),r*Math.sin(a),big?23:5+i%4,i,health))
  next=Math.max(.095,.61/(1+t/105)+.42*Math.max(0,1-t/42))*(foes.some(o=>o.kind===9)?1.7:1)
 }
 let target:Obj|undefined,near=Infinity
 for(let o of foes){
 let l=dist(o)||.01,speed=o.kind===9?Math.min(145,52+l*.14):33+o.kind*4+t*.054
 if(o.kind===9&&duel){
  const before=duel.timer
  const struck=duel.step(o,d,vx,vy,o.hp<=bossHP[duel.id]/2)
  if(before<=0&&duel.timer>0)beep(880,.21)
  if(before>.32&&duel.timer<=.32)attackSound(duel.id)
  if(struck&&ifr<=0){
   hp-=20*(1-lv[18]*.05);ifr=.68;beep(110,.2)
  }
  l=dist(o)
 }else if(!training)steer(o,l,t,d,speed)
 if(l<near){near=l;target=o}
 if(!training&&l<o.r+7&&ifr<=0){hp-=(o.kind===9?28:13)*(1-lv[18]*.05);ifr=.68;beep(140,.2)}
 }
 if(target){angle=Math.atan2(target.y,target.x)
 for(let i=0;i<8;i++)if(lv[i]&&(cd[i]-=d)<=0&&near<235*(1+.1*lv[19])){
 cd[i]=[.49,1.55,1.16,.26,1.7,1,2,.82][i]/(1+.07*lv[9]+.035*(lv[i]-1))/model(save).rate/(lv[i]===6?(i===3?1.25:i===5?1.5:1):1)
 const evolved=lv[i]===6
 let n=(evolved?[2,2,6,1,12,3,1,3]:[1,1,4,1,8,3,1,2])[i]
 for(let j=0;j<n;j++){let a=angle+(j-(n-1)/2)*(i===4?pi*2/n:i===7?.07:i===0?.028:i===2&&evolved?.13:.18),v=[270,185,230,480,155,320,205,240][i]
 shots.push(obj(0,0,[2,4,2,1,3,2,7,3][i]+lv[14],i,1+lv[15]+(i===3?(evolved?6:2):evolved&&i===6?2:0),v*Math.cos(a),v*Math.sin(a)))}
 if(i===0)beep(420)
 }}
 for(let b of shots){
 if(b.kind===1&&target){let a=Math.atan2(target.y-b.y,target.x-b.x);b.dx=185*Math.cos(a);b.dy=185*Math.sin(a)}
 for(let o of foes){
 const dx=o.x-b.x,dy=o.y-b.y,r=o.r+b.r
 if(Math.abs(dx)>=r||Math.abs(dy)>=r||dx*dx+dy*dy>=r*r||o.hp<=0||b.hits?.has(o))continue
 o.hp-=(b.kind===6&&lv[6]===6?1.4:1)*[1.6,6,1.8,.85,3,1.6,10,2][b.kind]*(1+.18*(lv[b.kind]-1))*(1+lv[8]*.1+save.power*.025)*(save.id===3?1.15:1)*(rand()<lv[20]*.06?2:1)
 if(o.hp<=0){if(o.kind===9){duel=undefined;syncMusic();slain++;save.chiefs|=1<<(boss-2)};k++;gems.push(obj(o.x,o.y,3,0,o.kind===9?30:1));if(save.fx&&bits.length<18)for(let j=0;j<3;j++)bits.push(obj(o.x,o.y,1,0,.14,rand()*90-45,rand()*90-45))}
 if(--b.hp<=0)break
 ;(b.hits??=new Set()).add(o)
 }}
 for(let g of gems){let l=dist(g)||.001;if(l<13){xp+=g.hp*(1+.12*lv[16]);g.hp=0}else if((g.r+=d)>9||l<58+16*lv[11]){g.x-=g.x/l*255*d;g.y-=g.y/l*255*d}}
 foes=foes.filter(o=>o.hp>0&&(o.kind===9||dist(o)<W+H));bits=bits.filter(o=>(o.hp-=d)>0);shots=shots.filter(o=>o.hp>0&&dist(o)<265+lv[19]*24);gems=gems.filter(o=>o.hp&&dist(o)<W+H)
 if(training){practice(d);return}
 if(k!==previousKills||Math.floor(t)!==previousTime)checkAwards(true)
 journey.tick(Math.min(slain,3),d,vx,vy)
 if(hp<=0)end();else if(t>=900&&boss>schedule.length&&!foes.some(o=>o.kind===9))end(true);else if(xp>=5+lvl*2)upgrade()
}

const hud={life:$('life'),hp:$('hp'),xp:$('xp'),time:$('time'),kills:$('kills')}
let lastLife='',lastSecond=-1,lastK=-1,lastHealth=-1,lastXP=-1
function updateHUD(){
 const life='Ур. '+lvl+' · '+Math.ceil(hp)+' HP',health=Math.round(hp/max*1000),progress=Math.round(xp/(5+lvl*2)*1000)
 if(lastLife!==life)hud.life.textContent=lastLife=life
 if(lastHealth!==health){lastHealth=health;hud.hp.style.width=health/10+'%'}
 if(lastXP!==progress){lastXP=progress;hud.xp.style.width=Math.min(100,progress/10)+'%'}
 if(lastSecond!==Math.floor(t)){lastSecond=Math.floor(t);hud.time.textContent=fmt(t)}
 if(lastK!==k){lastK=k;hud.kills.textContent='✦ '+k}
}
let last=performance.now()
let paintedMode=""
function frame(now:number){
 let d=Math.max(0,Math.min(.05,(now-last)/1000));last=now;clock+=d;mixTracks(d)
 if(mode===paintedMode&&!['home','play','dying','hangar'].includes(mode)){
  requestAnimationFrame(frame);return
 }
 paintedMode=mode
 c.clearRect(0,0,W,H)
 if(!$('home').hidden){
 c.drawImage(bg,0,0)
 drawMenuShip(d)
 drawBay?.(clock,d)
 }else{
 if(mode==='play'){
  accumulator+=d
  while(accumulator>=1/60&&mode==='play'){accumulator-=1/60;tick(1/60)}
 }
 if(mode==='dying'){
  lost+=d
  const slow=d*.3*Math.max(0,1-lost)
  for(const o of [...shots,...bits,...foes]){
   o.x+=(o.dx-vx)*slow;o.y+=(o.dy-vy)*slow
  }
  if(lost>=1.2)finish()
 }
 drawSpace()
 c.save();c.translate(W/2,H/2)
 for(const g of gems){if(training){c.beginPath();c.arc(g.x,g.y,8,0,2*pi);c.strokeStyle='#56ffde';c.lineWidth=1;c.stroke()}c.fillStyle='#48c6a4';c.fillRect(g.x-1,g.y-1,2,2)}
 for(const b of bits){c.fillStyle='#ffbd7b88';c.fillRect(b.x,b.y,1,1)}
 c.strokeStyle='#8adaffb0'
 for(const b of shots){
  c.strokeStyle=lv[b.kind]===6?'#ffe19abf':'#8adaffb0'
  const len=5/Math.hypot(b.dx,b.dy)
  c.lineWidth=Math.min(2.5,.7+b.r*.24)
  c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.dx*len,b.y-b.dy*len);c.stroke()
 }
 duel?.draw(c,save.fx)
 for(const o of foes)if(Math.abs(o.x)<W/2+o.r*2&&Math.abs(o.y)<H/2+o.r*2)paint(c,o,boss-2,o.kind===9&&o.hp<=bossHP[boss-2]/2,t)
 for(const b of blasts){
  c.save();c.translate(b.x,b.y)
  if(b.hp>0){
   c.fillStyle='#ff364617';c.strokeStyle='#ff5555';c.lineWidth=1
   c.beginPath();c.arc(0,0,b.r,0,2*pi);c.fill();c.stroke()
   c.lineWidth=2;c.beginPath();c.arc(0,0,b.r,-pi/2,pi*1.5-2*pi*b.hp/1.45);c.stroke()
   for(let j=0;j<3;j++){
    const a=b.kind+j*2*pi/3,r=b.hp/1.45*Math.min(190,W*.43,H*.43)
    c.fillStyle='#ff3548';c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),4,0,2*pi);c.fill()
    c.fillStyle='#fff3c0';c.fillRect(r*Math.cos(a)-1.5,r*Math.sin(a)-1.5,3,3)
   }
  }else{
   c.globalAlpha=1+b.hp/.32;c.fillStyle='#ff503880';c.strokeStyle='#ffb04b';c.lineWidth=3
   c.beginPath();c.arc(0,0,b.r*(1-Math.pow(1+b.hp/.32,5)),0,2*pi);c.fill();c.stroke()
  }
  c.restore()
 }
 if(ifr>0){c.strokeStyle='#ff7755';c.lineWidth=1;c.beginPath();c.arc(0,0,15,0,2*pi);c.stroke()}
 if(mode==='dying'&&lost>=.25)wreck(c,lost,save.fx)
 else if(!closed||mode==='dying')ship(c,0,0,angle,.57,colors[save.id],clock)
 c.textAlign='center';c.fillStyle='#efe6ff';c.font='bold 8px Arial'
 if(!training&&save.guide&&t<6)c.fillText('WASD / касание · Собирай кристаллы',0,H*.37)
 if(!training&&journey.age<5){
  c.save();c.globalAlpha=Math.min(1,journey.age*2,5-journey.age);c.fillStyle='#ffe0aa'
  c.fillText('0'+(journey.current+1)+'  /  '+sectors[journey.current].toUpperCase(),0,-H*.31+15);c.restore()
 }
 const chief=foes.find(o=>o.kind===9)
 if(chief){
  const w=Math.min(160,W*.6)
  c.fillText(titles[boss-2].toUpperCase()+(chief.hp<=bossHP[boss-2]/2?' II':' I')+'  ·  '+Math.ceil(chief.hp)+' HP',0,-H*.31)
  c.fillStyle='#492639';c.fillRect(-w/2,-H*.31+4,w,3)
  c.fillStyle='#ff6455';c.fillRect(-w/2,-H*.31+4,w*chief.hp/bossHP[boss-2],3)
 }else if(!training&&boss<=schedule.length)c.fillText('До босса  '+fmt(Math.ceil(schedule[boss-1]-t)),0,-H*.31)
 if(!training&&save.guide&&t>7&&t<10.5)c.fillText('Выйди из красного круга',0,H*.34)
 c.restore()
 if(stick.length){c.strokeStyle='#fffc';c.beginPath();c.arc(stick[0]/2,stick[1]/2,2100/save.sensitivity,0,pi*2);c.stroke()}
 if(mode==='play')updateHUD()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)




let training=false,lesson=0,travel=0,dodged=false
const steps=['Двигайся с помощью WASD, стрелок или потяни экран','Подлети к мишени. Корабль стреляет сам','Собери бирюзовый кристалл опыта','Выйди из красного круга до взрыва']
function practice(d:number){
 hp=max
 if(lesson===0){
  travel+=Math.hypot(vx,vy)*d
  if(travel>=43)lesson=1
 }
 if(lesson===1){
  if(k>0)lesson=2
  else if(!foes.length)foes.push(obj(Math.min(84,W*.32),-24,8,0,4))
  else if(dist(foes[0])>Math.min(W,H)*.43){foes[0].x*=.9;foes[0].y*=.9}
 }
 if(lesson===2){
  if(xp>0){xp=7;lesson=3;stick=[];upgrade();return}
  if(!gems.length)gems.push(obj(66,0,3))
  const g=gems[0]
  if(dist(g)>Math.min(W,H)*.41){g.x*=.93;g.y*=.93}
 }
 if(lesson===3&&!blasts.length){
  if(dodged){
   screen('trained','Тренировка пройдена','<p>Ты освоил управление, автострельбу, улучшения и уклонение. В первом секторе босс появится через минуту.</p><button class="go" data-a="start">В бой ▶</button>'+btn('learn','Повторить')+back)
   return
  }
  blasts.push(obj(0,0,32,0,1.45))
 }
 if(mode==='play'){
  if($('coach').dataset.step!==String(lesson))$('coach').innerHTML='<b>ТРЕНИРОВКА · '+(lesson+1)+' / 4</b><br>'+steps[lesson]
  $('coach').dataset.step=String(lesson)
  if(lesson===2&&gems.length){
   const g=gems[0]
   g.r=3
  }
 }
}
async function boot(){
 const bar=$('loadbar'),caption=$('loadtext')
 const paint=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
 for(let i=0;i<4;i++){
  caption.textContent='Сектор 0'+(i+1)+' / '+sectors[i]
  await paint()
  prepare(i)
  bar.style.width=(i+1)*25+'%'
 }
 await paint()
 $('splash').hidden=true
 $('home').inert=mode!=='home'
}
boot()



const full=$('full')
if(document.fullscreenEnabled){
 full.hidden=false
 full.onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()}
  catch{full.hidden=true}
 }
 document.addEventListener('fullscreenchange',()=>{
  full.title=document.fullscreenElement?'Выйти из полного экрана':'На весь экран'
  full.setAttribute('aria-label',full.title)
 })
}

