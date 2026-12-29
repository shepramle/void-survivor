import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const out='release-1.0.0/'
fs.mkdirSync(out+'play',{recursive:true})
fs.copyFileSync('Void Survivor.html',out+'play/index.html')
fs.copyFileSync('icon.svg',out+'icon.svg')
const b=await chromium.launch()
try{
const p=await b.newPage({viewport:{width:1600,height:900}})
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.error(e.message.slice(0,180)))
await p.goto(pathToFileURL(out+'play/index.html').href)
await p.waitForSelector('#splash',{state:'hidden'})
const style=await p.addStyleTag({content:'header,footer,nav{display:none}main{left:7%}h1{font-size:12.4vw;margin:0}h1 span{font-size:.71em}'})
await p.waitForTimeout(350)
await p.screenshot({path:out+'cover.png'})
await style.evaluate(s=>s.remove())
await p.setViewportSize({width:1200,height:800})
for(const key of ['hangar','map','armory']){
 if(key==='armory')await p.click('[data-a=hangar]')
 await p.click('[data-a='+key+']')
 await p.waitForTimeout(600)
 await p.screenshot({path:out+key+'.png'})
 await p.keyboard.press('Escape')
 if(key==='armory')await p.keyboard.press('Escape')
}
await p.click('[data-a=start]')
await p.waitForTimeout(1100)
if(!await p.isVisible('#hud'))throw Error('HUD')
await p.goto(pathToFileURL(out+'icon.svg').href)
await p.setViewportSize({width:512,height:512})
await p.screenshot({path:out+'icon.png',omitBackground:true})
}finally{await b.close()}
fs.copyFileSync('portfolio.html',out+'index.html')
