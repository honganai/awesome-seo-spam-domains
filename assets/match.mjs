// The matcher never connects to submitted hosts. See docs/methodology.md.
export function hostname(raw) {
  const value = String(raw ?? '').trim()
  if (!value || value.length > 8192 || /[\s\\\x00-\x1f\x7f]/.test(value)) return ''
  const bare = value.replace(/^(?:https?:)?\/\//i, '')
  const authority = bare.split(/[/?#]/, 1)[0]
  if (!authority || /[@%]/.test(authority) || /:(?!\d+$)/.test(authority)) return ''
  try {
    const host = new URL('https://' + bare).hostname.replace(/\.$/, '').replace(/^www\./, '')
    if (host.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?$/.test(host)) return ''
    return host
  } catch { return '' }
}

export function decode(bytes) {
  const [a,b] = new Uint8Array(bytes).subarray(0,2)
  const enc = a === 255 && b === 254 || b === 0 ? 'utf-16le' : a === 254 && b === 255 || a === 0 ? 'utf-16be' : 'utf-8'
  return new TextDecoder(enc,{fatal:true}).decode(bytes)
}

const key = s => s.trim().toLowerCase().replace(/[\s_-]+/g,' ')
const sourceHeaders = [
  'referring page url','referring url','source url','source page url','referring page','backlink url',
  'referring domain','source domain','refdomain','来源网址','来源网址 url','来源 url','来源页面 url','引荐页面网址','引荐域名','来源域名','来源页面','源网址','url','domain','域名','网址'
]

function readCSV(text, sep, column, first = false) {
  let out = [], field='', quoted=false, index=0, value='', row=false, cells=0
  function push() {
    if (first) out.push(field)
    else if (index===column) value=field
    if (field.trim()) row=true
    if (++cells>2000000) throw Error('large')
    index++
    field=''
  }
  for (let i=0;i<=text.length;i++) {
    const ch=text[i]
    if (quoted) {
      if (ch===undefined) throw Error('csv')
      if (ch==='"') {
        if(text[i+1]==='"') {field+='"';i++}
        else quoted=false
      } else field+=ch
    } else if (ch==='"' && !field) quoted=true
    else if(ch===sep) push()
    else if(ch==='\n'||ch==='\r'||ch===undefined) {
      push()
      if (first) return out
      if (row) out.push(value)
      if (out.length>50001) throw Error('large')
      if (ch==='\r' && text[i+1]==='\n') i++
      index=0;value='';row=false
    } else field+=ch
  }
  return out
}

export function columns(text) {
  let header=[''],sep=','
  for(const candidate of ['\t',',',';']) {
    const cells=readCSV(text,candidate,0,true)
    if(cells.length>header.length || header[0]==='') {header=cells;sep=candidate}
  }
  const keys=header.map(key)
  const column=sourceHeaders.map(s=>keys.indexOf(s)).find(i=>i!==-1)
  return {header,sep,column}
}

export function parse(text, selected, skip) {
  text=text.trim()
  if(!text) return []
  const {header,sep,column}=columns(text)
  if (column==null && selected==null && header.length>1) throw Error('column')
  const values=readCSV(text,sep,selected??column??0)
  if (skip??(column!=null)) values.shift()
  return values
}

export function check(values, records) {
  const domains=new Set()
  let invalid=0
  for(const value of values) {
    const host=hostname(value)
    if(host) domains.add(host)
    else invalid++
  }
  const found=[],other=[]
  for(const domain of domains) {
    const record=records.get(domain)
    if(record) found.push(record)
    else other.push({domain})
  }
  return {found,other,invalid,duplicates:values.length-invalid-domains.size}
}

export function exportCSV(items) {
  // No raw input, filenames, cell formulas or original URL paths are echoed.
  const cell = s => '"' + String(s).replace(/^[\s=+@-]/,"'$&").replaceAll('"','""') + '"'
  return '\uFEFFdomain,result,category,observed,source,evidence\r\n'+items.map(r=>
    [r.domain,r.category?'listed':'not_listed',r.category||'',r.observed||'',r.source||'',r.evidence||''].map(cell).join(',')
  ).join('\r\n')+'\r\n'
}
