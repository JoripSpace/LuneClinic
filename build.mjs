import sharp from 'sharp'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const assets={}
let page=readFileSync('index.html','utf8')
function add(name,bytes,type){
 const version=createHash('sha1').update(bytes).digest('hex').slice(0,10)
 assets['/'+name]={type,version,data:bytes.toString('base64')}
 page=page.replaceAll('/'+name,'/'+name+'?v='+version)
}
for(const [i,name] of ['serum','silk','doctor','lobby','hero'].entries()){
 const photo=i===4?sharp('assets/hero.png'):sharp('assets/editorial.png').extract({left:i%2*627+2,top:Math.floor(i/2)*627+2,width:623,height:623})
 add(name+'.webp',await photo.webp({quality:88}).toBuffer(),'image/webp')
}
add('site.css',readFileSync('site.css'),'text/css; charset=utf-8')
add('app.js',readFileSync('app.js'),'text/javascript; charset=utf-8')
await build({entryPoints:['worker.js'],bundle:true,format:'esm',outfile:'dist/worker.js',define:{PAGE:JSON.stringify(page),ASSETS:JSON.stringify(assets)}})
