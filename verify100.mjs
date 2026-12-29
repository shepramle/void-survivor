import {chromium} from 'playwright'
import {pathToFileURL} from 'url'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
for(const width of [1280,375]){
const p=await b.newPage({viewport:{width,height:800},deviceScaleFactor:.5})
p.on('pageerror',e=>console.log(e.message.slice(0,180)));p.setDefaultTimeout(6000)
await p.goto(pathToFileURL('release-1.0.0/index.html').href)
await p.screenshot({path:'portfolio-'+width+'.png',fullPage:true})
for(const tab of ['map','armory','hangar']){
await p.click('[data-img='+tab+']')
await p.locator('#shot').evaluate(el=>el.decode())
}
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.images].every(el=>el.naturalWidth)))
await p.click('.hero a');await p.waitForSelector('#splash',{state:'hidden'})
await p.click('[data-a=start]');await p.waitForTimeout(2300)
assert.match(await p.innerText('#hud'),/HP/);console.log(width,await p.innerText('#hud'))
await p.close()
}
}finally{await b.close()}


