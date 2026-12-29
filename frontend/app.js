const $=s=>document.querySelector(s)
function node(tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 return el
}
function menu(open){
 $('#links').classList.toggle('show',open)
 $('#menu').setAttribute('aria-expanded',open)
 $('#menu').setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')
 $('#menu').textContent=open?'×':'☰'
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('show'))
$('#links').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const api='/api/cms/v1/'
const first=JSON.parse($('#first-load')?.textContent||'{}')
async function read(path){
 if(Object.hasOwn(first,path))return first[path]
 const res=await fetch(api+path)
 if(!res.ok)throw Error(path)
 return (await res.json()).data
}
const load=key=>read(key==='consultation'?'forms/consultation':'boards/'+key+'/posts?pageSize=24')
function unavailable(target){$(target).textContent='지금은 정보를 불러올 수 없습니다. 잠시 후 다시 확인해 주세요.'}
load('events').then(items=>{
 $('#events').hidden=!items.length
 items.forEach((item,i)=>{
  const card=$('#event').content.firstElementChild.cloneNode(true)
  card.querySelector('img').src=$('#photos').content.children[i%2].src
  for(const [tag,value] of [['small',item.category],['h3',item.title],['p',item.excerpt]])card.querySelector(tag).textContent=value
  $('#offers').append(card)
 })
}).catch(()=>unavailable('#offers'))
function pick(category){
 const field=$('[name=interest]')
 if(field&&[...field.options].some(o=>o.value===category))field.value=category
}
function photo(src){
 const image=node('img','')
 image.src=src
 image.alt=''
 image.loading='lazy'
 return image
}
function priceTag(price){
 const tag=node('p','','price')
 const m=price.match(/^(.*?)\s*([\d,.]+)\s*(원.*)$/)
 if(!m){tag.textContent=price;return tag}
 if(m[1])tag.append(node('span',m[1]+' '))
 tag.append(node('b',m[2]),node('span',m[3]))
 return tag
}
load('treatments').then(items=>{
 const list=$('#filters')
 const view=$('#cards')
 const looks=$('#looks').content.children
 items.forEach((item,i)=>{
  const [text,price='']=item.excerpt.split('|').map(s=>s.trim())
  const src=looks[i%looks.length].src
  const button=node('button','')
  button.type='button'
  button.append(photo(src),node('span',item.title))
  button.onclick=()=>{
   for(const b of list.children)b.setAttribute('aria-pressed',b===button)
   const link=node('a','상담 신청 →')
   link.href='#consult'
   link.onclick=()=>pick(item.category)
   const panel=node('div','','panel')
   panel.append(node('small',item.category),node('h3',item.title),node('p',text),link)
   view.replaceChildren(photo(src),panel)
  }
  list.append(button)
  if(price){
   const card=node('article','')
   const bar=node('div','','bar')
   bar.append(node('h3',item.title),priceTag(price))
   card.append(photo(src),bar)
   $('#price-list').append(card)
  }
 })
 $('#prices').hidden=!$('#price-list').children.length
 list.firstChild?.click()
}).catch(()=>unavailable('#cards'))
load('clinic').then(items=>{
 for(const id of ['doctor','space','location']){
  const item=items.find(i=>i.slug===id)
  if(!item){$('#'+id).hidden=true;continue}
  const target=$('#'+id+'>div:last-child')
  if(id!=='location')target.append(node('div',item.category,'eyebrow'))
  target.append(node(id==='location'?'h3':'h2',item.title),node('p',item.excerpt.replaceAll(' / ','\n')))
  if(id==='location')$('#hours').textContent=item.excerpt.replaceAll(' / ','\n')
 }
}).catch(()=>['doctor','space','location'].forEach(id=>unavailable('#'+id+'>div:last-child')))
load('reviews').then(items=>{
 $('#reviews').hidden=!items.length
 for(const item of items){
  const card=node('article','')
  if(item.imageKey){
   const image=node('img','')
   image.src='/media/'+item.imageKey.split('/').map(encodeURIComponent).join('/')
   image.alt=item.imageAlt||item.title
   card.append(image)
  }
  card.append(node('h3',item.title),node('p',item.excerpt))
  $('#reviews .grid').append(card)
 }
}).catch(()=>{})
load('consultation').then(data=>{
 if(data.state!=='open')throw Error()
 const form=$('form')
 $('#notice').textContent=data.description
 for(const field of data.fields){
  const label=node('label',field.label)
  const el=node(field.type==='select'?'select':field.type==='textarea'?'textarea':'input','')
  if(field.type==='select'){
   el.add(new Option('선택해 주세요',''))
   field.options.forEach(value=>el.add(new Option(value,value)))
  }else if(el.tagName==='INPUT')el.type=field.type
  el.name=field.key
  el.required=field.required
  label.append(el)
  $('#fields').append(label)
 }
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.oninput=()=>{key=crypto.randomUUID();$('#result').textContent=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  const btn=$('form button')
  btn.disabled=true
  $('#result').textContent='접수 중입니다.'
  try{
   const res=await fetch(api+'forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values:Object.fromEntries(new FormData(form))})})
   if(!res.ok||!(await res.json()).ok)throw Error()
   form.reset()
   key=crypto.randomUUID()
   $('#result').textContent='상담 신청이 접수되었습니다.'
  }catch{$('#result').textContent='접수 여부를 확인하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.'}
  finally{btn.disabled=false}
 }
}).catch(()=>$('#notice').textContent='현재 온라인 상담 신청을 받지 않습니다.')
