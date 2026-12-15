import {Hono} from 'hono'
import {bodyLimit} from 'hono/body-limit'
const app=new Hono()
const assets=ASSETS
const cms='https://clinic-cms-example.joripspace.run'
app.get('/',c=>c.html(PAGE,200,{'Cache-Control':'max-age=0, must-revalidate'}))
app.get('/api/:key',async c=>{
 const key=c.req.param('key')
 if(!['events','treatments','clinic','reviews','consultation'].includes(key))return c.notFound()
 const path=key==='consultation'?'forms/consultation':'boards/'+key+'/posts?pageSize=24'
 const res=await fetch(cms+'/api/cms/v1/'+path)
 return new Response(res.body,{status:res.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
})
app.post('/api/consultation',bodyLimit({maxSize:8192}),async c=>{
 if(c.req.header('Origin')!==new URL(c.req.url).origin||c.req.header('Content-Type')!=='application/json')return c.body(null,403)
 const res=await fetch(cms+'/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{Origin:cms,'Content-Type':'application/json','Idempotency-Key':c.req.header('Idempotency-Key')||''},body:await c.req.text()})
 return new Response(res.body,{status:res.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
})
app.get('*',c=>{
 const a=assets[c.req.path]
 if(!a)return c.notFound()
 const etag='"'+a.version+'"'
 c.header('Cache-Control',c.req.query('v')===a.version?'public, max-age=31536000, immutable':'no-cache')
 c.header('ETag',etag)
 if(c.req.header('If-None-Match')===etag)return c.body(null,304)
 c.header('Content-Type',a.type)
 return c.body(Uint8Array.from(atob(a.data),ch=>ch.charCodeAt(0)))
})
export default app
