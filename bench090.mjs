import {build} from 'vite'
import {chromium} from 'playwright'
import fs from 'node:fs'
const test=fs.readFileSync('simulate.inc','utf8')
const res=await build({plugins:[{name:'sim',enforce:'pre',transform(code,id){if(id.endsWith('/art.ts'))return code.replace('rand=Math.random','rand=()=>Math.random()');if(id.endsWith('/main.ts'))return code.replace(/new URL\('.*?wav',import.meta.url\).href/g,"''")+'\n'+test}}],build:{write:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
const b=await chromium.launch()
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log(e.message.slice(0,100)))
await p.setContent(res.output.find(x=>x.fileName==='index.html').source.replace(/<script.*?<\/script>/,''))
await p.evaluate(()=>{window.requestAnimationFrame=()=>1})
await p.addScriptTag({type:'module',content:res.output.find(x=>x.type==='chunk').code})
await p.waitForFunction(()=>!!window.sim,null,{polling:50})
for(const param of ['stress','stress','stress','idle','circle','pilot','veteran','endurance'])console.log(param,await p.evaluate(arg=>window.sim(arg),param))
}finally{await b.close()}

