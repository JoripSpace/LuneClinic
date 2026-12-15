import {Hono} from 'hono'
const app=new Hono()
const assets=ASSETS
app.get('/',c=>c.html(PAGE,200,{'Cache-Control':'max-age=0, must-revalidate'}))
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

