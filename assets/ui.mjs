import {columns, decode, parse, check, exportCSV} from './match.mjs'
import {messages, product, version} from './locale.mjs'
const $ = id=>document.getElementById(id)
const lang = new URL(location.href).searchParams.get('lang') || navigator.language.split('-')[0]
let code=Object.hasOwn(messages,lang)?lang:'en'
let db, fileText=null, result, visible=[], page=0, seq=0, errorKey='', loadFailed=false
const t=k=>messages[code][k]||messages.en[k]
const fmt=n=>n.toLocaleString(code)
const size=30
function el(tag,text,cls='') {
  const e=document.createElement(tag)
  e.textContent=text
  e.className=cls
  return e
}
function error(key='') {
  errorKey=loadFailed?'load':key
  $('message').textContent=errorKey?t(errorKey):''
}
function localize(){
  document.documentElement.lang=code
  $('language').value=code
  document.title=t('title')+' · Open SEO Spam Domains'
  document.querySelectorAll('[data-t]').forEach(n=>{n.textContent=t(n.dataset.t)})
  $('search').placeholder=t('search')
  $('pitch').textContent=product.pitches[code]
  $('product').href=product.urls[code]
  error(errorKey)
  if(result)render()
}
$('language').onchange=()=>{
  code=$('language').value
  const u=new URL(location.href)
  u.search=''; u.searchParams.set('lang',code); history.replaceState({},'',u)
  localize()
}
function reset(){
  result=null
  visible=[]
  $('results').after(document.querySelector('aside'))
  $('results').hidden=true
  $('rows').replaceChildren()
  $('filter').value=''
  $('search').value=''
  page=0
  error()
}
function clear(){
  seq++
  fileText=null
  $('file').value=''
  $('domains').value=''
  $('domains').hidden=false
  $('name').textContent=''
  $('column').replaceChildren()
  $('picker').hidden=$('fileinfo').hidden=true
  $('go').disabled=!db
  reset()
}
$('clear').onclick=$('remove').onclick=()=>{clear();$('domains').focus()}
$('domains').oninput=reset
$('demo').onclick=()=>{
  clear()
  $('domains').value=[...['link_generator','paid_links','repeated_links'].map(k=>Array.from(db.values()).find(r=>r.category===k)?.domain).filter(Boolean),'example.org'].join('\n')
  $('domains').focus()
}
$('choose').onclick=()=>{$('file').value='';$('file').click()}
$('file').onchange=async()=>{
  const file=$('file').files[0]
  if(!file)return
  if(fileText!==null)clear()
  const key=++seq
  reset()
  $('go').disabled=true
  try{
    if(file.size>10*1024*1024)throw Error('large')
    const text=decode(await file.arrayBuffer()).trim()
    if(key!==seq)return
    if(!text)throw Error('empty')
    const {header,column}=columns(text)
    if(header.length>500)throw Error('csv')
    fileText=text
    $('name').textContent=file.name
    $('fileinfo').hidden=false
    $('domains').hidden=true
    $('column').replaceChildren()
    $('picker').hidden=header.length===1
    for(let i=0;i<header.length;i++)$('column').add(new Option((i+1)+' · '+header[i].slice(0,72),String(i)))
    $('column').selectedIndex=column??(header.length>1?-1:0)
    $('skip').checked=column!=null || (header.length>1&&!header.some(s=>s.includes('.')))
    if($('column').selectedIndex<0)error('chooseCol')
  }catch(err){
    if(key===seq)error(['large','empty'].includes(err.message)?err.message:'csv')
  }finally{if(key===seq)$('go').disabled=!db}
}
$('column').onchange=$('skip').onchange=reset
$('go').onclick=()=>{
  reset()
  try{
    if(fileText!==null&&$('column').selectedIndex<0)throw Error('chooseCol')
    const values=fileText===null?$('domains').value.split(/\r\n|\r|\n/).filter(s=>s.trim()):parse(fileText,Number($('column').value),$('skip').checked)
    if(values.length>50000)throw Error('large')
    if(!values.length)throw Error('empty')
    const answer=check(values,db)
    if(!answer.found.length&&!answer.other.length)throw Error('invalid')
    result=answer
    if(answer.found.length+answer.other.length>5)document.querySelector('.note').after(document.querySelector('aside'))
    $('results').hidden=false
    render()
    $('results').focus({preventScroll:true})
    $('results').scrollIntoView({block:'start'})
  }catch(err){error(['large','empty','chooseCol','invalid'].includes(err.message)?err.message:'csv')}
}
function render(){
  const {found,other,duplicates,invalid}=result
  $('summary').replaceChildren(el('span',fmt(found.length)+' · '+t('listed')),el('span',fmt(other.length)+' · '+t('other')))
  $('counts').textContent=t('duplicates')+' '+fmt(duplicates)+'  /  '+t('skipped')+' '+fmt(invalid)
  const filter=$('filter').value
  const term=$('search').value.trim().toLowerCase()
  visible=(filter==='listed'?found:filter==='other'?other:filter?found.filter(r=>r.category===filter):[...found,...other]).filter(r=>r.domain.includes(term))
  showPage()
}
function showPage(){
  $('rows').replaceChildren()
  for(const item of visible.slice(page*size,(page+1)*size)){
    const row=el('div','','row')
    row.append(el('strong',item.domain),el('span',t(item.category||'other'),item.category?'tag':'tag unknown'))
    if(item.category){
      const details=el('details','')
      details.append(el('summary',t('evidence')+' · '+item.observed),el('p',item.evidence))
      const urls=item.pairs?item.pairs.map((p,i)=>(i+1)+'. '+p.source+'\n   ↔ '+p.comparison).join('\n\n'):item.source
      details.append(el('code',urls))
      row.append(details)
    }
    $('rows').append(row)
  }
  $('prev').disabled=!page
  $('next').disabled=(page+1)*size>=visible.length
  $('page').textContent=visible.length?(page*size+1)+'–'+Math.min(visible.length,(page+1)*size)+' / '+fmt(visible.length):'0'
}
$('search').oninput=$('filter').onchange=()=>{page=0;render()}
function move(n){page+=n;showPage();$('results').scrollIntoView()}
$('prev').onclick=()=>move(-1)
$('next').onclick=()=>move(1)
$('save').onclick=()=>{
  const blob=new Blob([exportCSV([...result.found,...result.other])],{type:'text/csv;charset=utf-8'})
  const a=document.createElement('a')
  a.download='domain-check-'+version+'.csv'
  a.href=URL.createObjectURL(blob)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
localize()
error('loading')
try{
  const response=await fetch('./data/domains.json',{cache:'no-cache',credentials:'omit'})
  if(!response.ok)throw Error()
  const rows=await response.json()
  if(!rows.length||!rows.every(r=>r.domain&&r.category&&r.observed&&r.source))throw Error()
  db=new Map(rows.map(r=>[r.domain,r]))
  $('go').disabled=$('demo').disabled=false
  if(errorKey==='loading')error()
}catch{loadFailed=true;error('load')}
