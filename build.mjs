import {build} from 'vite'
import fs from 'node:fs'
await build({base:'./',build:{emptyOutDir:false,assetsInlineLimit:9000000,rollupOptions:{output:{inlineDynamicImports:true}}}})
const html=fs.readFileSync('dist/index.html','utf8').replace(/<script type="module"[^>]+src="([^"]+)"><\/script>/,(_,src)=>'<script type="module">'+fs.readFileSync('dist/'+src,'utf8').replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('Void Survivor.html',html)
