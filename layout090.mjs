import {chromium} from 'playwright'
import {pathToFileURL} from 'url'
const b=await chromium.launch()
try{
const p=await b.newPage({hasTouch:true})
await p.goto(pathToFileURL('Void Survivor.html').href)
await p.waitForSelector('#splash',{state:'hidden'})
for(const [width,height] of [[320,568],[390,844],[667,375],[844,390],[960,540],[1366,768]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(450)
 console.log(width,await p.evaluate(()=>[...document.querySelectorAll('#home button')].filter(el=>{
 const r=el.getBoundingClientRect()
 return r.width&&(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==el)
 }).map(x=>x.dataset.a)))
}
}finally{await b.close()}
