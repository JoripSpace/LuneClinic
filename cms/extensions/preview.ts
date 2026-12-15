import {Hono} from 'hono'
import {html} from 'hono/html'
import {getSignedCookie,setSignedCookie,deleteCookie} from 'hono/cookie'
import type {AppEnv} from '../../src/types.ts'
import {decryptJson,isSameOrigin} from '../../src/security.ts'
import cms from '../../src/index.ts'

const app=new Hono<AppEnv>()
const site='/'
const day=86400000
const midnight=()=>Math.floor((Date.now()+9*3600000)/day)*day-9*3600000
const cookie='__Host-lune-preview'
const shell=(body:ReturnType<typeof html>)=>html`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>루네의원 | JoripCMS 체험</title><link rel="stylesheet" href="/assets/admin.css"><style>
body{margin:0;background:#f5f6f8;color:#1f2834;font:16px/1.6 system-ui,sans-serif;word-break:keep-all}
header,nav,article{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
header{background:#17212e;color:white;justify-content:space-between;padding:18px 6%}
header a,header button{color:white;background:none;border:0;font:inherit;cursor:pointer}
main{max-width:1050px;width:90%;margin:48px auto}
section{padding:24px;background:white;border:1px solid #dae0e5;border-radius:12px;margin:24px 0}
article{justify-content:space-between;padding:18px 0;border-bottom:1px solid #e2e6eb}
p{margin:16px 0}h1{font-size:28px}h2{font-size:21px}
button, a{font-size:16px}nav a{color:#174c87}small{font-size:14px}
</style></head><body><header><b>JoripCMS　/　루네의원</b><a href="${site}">사이트 보기 ↗</a></header><main>${body}</main></body></html>`
app.use('*',async(c,next)=>{
 const host=new URL(c.req.url).hostname
 if(c.req.path==='/jobs/cleanup' && host!=='joripspace-cron.internal')return c.notFound()
 await next()
 if(c.req.path.startsWith('/admin'))c.header('Cache-Control','no-store')
 if(c.req.path.startsWith('/admin'))c.header('X-Frame-Options','DENY')
})


app.get('/admin',async c=>{
 const valid=await getSignedCookie(c,c.env.SESSION_HASH_SALT,cookie)
 if(valid!==String(midnight()))return c.html(shell(html`<section><h1>관리자 체험</h1><p>루네의원의 가상 상담 내역과 공개 콘텐츠를 읽기 전용으로 확인합니다.<br>신청 내역과 체험 세션은 매일 00:00(한국 시간)에 초기화됩니다.</p><form method="post"><button class="button">체험 관리자로 로그인</button></form></section>`))
 const db=c.env.DB
 const page=Math.min(1000,Math.max(1,Number.parseInt(c.req.query('page')||'1')||1))
 const rows=await db.prepare("SELECT payload_cipher,created_at FROM form_submissions WHERE form_id='consultation' AND created_at>=? ORDER BY created_at DESC,id DESC LIMIT 11 OFFSET ?").bind(midnight(),(page-1)*10).all<{payload_cipher:string,created_at:number}>()
 const entries=await Promise.all(rows.results.slice(0,10).map(async row=>{
  const v=await decryptJson<Record<string,string>>(row.payload_cipher,c.env.DATA_ENCRYPTION_KEY)
  return html`<article><b>${v.name}</b><span>${v.phone}</span><span>${v.interest}</span><time>${new Date(row.created_at+32400000).toISOString().slice(11,16)} 접수</time></article>`
 }))
 const posts=await db.prepare("SELECT category,title FROM posts WHERE board IN ('events','treatments','clinic') AND deleted_at IS NULL AND approval_status='approved' AND visibility='public' AND status='published' AND (published_at IS NULL OR published_at<=?) ORDER BY board,display_order,id LIMIT 24").bind(Date.now()).all<{title:string,category:string}>()
 return c.html(shell(html`<nav><h1>상담 신청 내역</h1><form action="/admin/exit" method="post"><button class="button">체험 종료</button></form></nav><p>읽기 전용 · 오늘 접수된 가상 정보만 표시합니다. 매일 00:00(한국 시간)에 초기화됩니다.</p><section>${entries.length?entries:'오늘 접수된 상담이 없습니다.'}<nav>${page>1?html`<a href="?page=${page-1}">이전</a>`:''}${rows.results.length>10?html`<a href="?page=${page+1}">다음</a>`:''}<a href="/#consult">상담 신청 체험 ↗</a></nav></section><h2>공개 콘텐츠</h2><section>${posts.results.map(p=>html`<article><small>${p.category}</small><b>${p.title}</b></article>`)}</section>`))
})
app.post('/admin',async c=>{
 if(!isSameOrigin(c))return c.notFound()
 const start=midnight()
 await setSignedCookie(c,cookie,String(start),c.env.SESSION_HASH_SALT,{secure:true,httpOnly:true,sameSite:'Lax',path:'/',expires:new Date(start+day)})
 return c.redirect('/admin',303)
})
app.post('/admin/exit',c=>{
 if(!isSameOrigin(c))return c.notFound()
 deleteCookie(c,cookie,{path:'/',secure:true})
 return c.redirect('/admin',303)
})
app.on(['GET','POST'],'/jobs/cleanup',async c=>{
 const result=await c.env.DB.prepare("DELETE FROM form_submissions WHERE form_id='consultation' AND created_at<?").bind(midnight()).run()
 return c.json({deleted:result.meta.changes})
})
for(const path of ['/','/site.css','/app.js','/hero.webp','/serum.webp','/silk.webp','/doctor.webp','/lobby.webp','/assets/admin.css','/api/cms/v1/forms/consultation',...['events','treatments','clinic','reviews'].map(k=>'/api/cms/v1/boards/'+k+'/posts')]){
 app.get(path,c=>cms.fetch(c.req.raw,c.env,c.executionCtx))
}

app.post('/api/cms/v1/forms/consultation/submissions',c=>cms.fetch(c.req.raw,c.env,c.executionCtx))
export default app

