import test from 'node:test'
import assert from 'node:assert/strict'
import app from '../cms/extensions/preview.ts'
import { memoryD1 } from './support/sqlite.ts'

test('관리자 체험은 JoripCMS 조회 계정으로 가상 상담을 읽고 로그아웃한다', async () => {
  const { db, sqlite, close } = memoryD1(true)
  try {
    const env = { DB: db, SESSION_HASH_SALT: crypto.randomUUID(), DATA_ENCRYPTION_KEY: crypto.randomUUID() }
    const origin = 'https://example.test'
    const ctx = { waitUntil() {} }
    let cookie = ''
    const request = (path:string,method='GET',body?:object) => app.request(origin+path, {
      method, headers:{ Origin:origin, Cookie:cookie, 'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID() },
      body:body && JSON.stringify(body),
    },env,ctx as ExecutionContext)
    const login = await request('/admin','POST')
    assert.equal(login.status,303)
    cookie = login.headers.get('set-cookie')!.split(';')[0]
    assert.equal(sqlite.prepare('SELECT role FROM admin_accounts').get().role,'viewer')
    const {data} = await (await request('/api/cms/v1/forms/consultation')).json()
    const result = await request('/api/cms/v1/forms/consultation/submissions','POST',{
      version:data.version, consent:true, values:Object.fromEntries(data.fields.map(f=>[f.key,f.options[0]])),
    })
    assert.equal(result.status,201)
    const {id} = await result.json()
    const forms = await (await request('/admin/forms')).text()
    assert.match(forms,/admin-nav/)
    assert.doesNotMatch(forms,/양식 추가/)
    assert.equal((await request('/admin/boards/events')).status,200)
    const detail = await (await request('/admin/forms/submissions/'+id)).text()
    assert.match(detail,/조립의원 고객 A/)
    assert.doesNotMatch(detail,/data-submission-form/)
    assert.equal((await request('/api/admin/forms/submissions/'+id,'POST',{status:'completed'})).status,404)
    assert.equal((await request('/api/admin/logout','POST')).status,200)
    assert.equal((await request('/admin/forms')).status,302)
  } finally { close() }
})
