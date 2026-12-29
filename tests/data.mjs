import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {hostname,parse} from '../assets/match.mjs'
const data=name=>readFileSync(new URL('../data/'+name,import.meta.url),'utf8')
for(const line of data('SHA256SUMS').trim().split('\n')){
  const [expected,file]=line.split('  ')
  assert.equal(createHash('sha256').update(data(file)).digest('hex'),expected,file)
}
const rows=JSON.parse(data('domains.json'))
const hosts=rows.map(row=>row.domain)
const stats=JSON.parse(data('statistics.json'))
assert.deepEqual(hosts,[...new Set(hosts)].sort())
assert.deepEqual(hosts,data('domains.txt').trim().split('\n'))
assert.equal(stats.domains,hosts.length)
assert.equal(stats.latest_observation,rows.map(x=>x.observed).sort().at(-1))
const csv=data('domains.csv')
for(const [i,k] of ['domain','category','observed','source','evidence'].entries()){
  assert.deepEqual(parse(csv,i,true),rows.map(row=>row[k]))
}
const counts={}
for(const row of rows){
  const {domain,category,source,observed,pairs}=row
  assert.ok(domain&&hostname(source)===domain && hostname(domain)===domain)
  assert.match(observed,/^\d{4}-\d\d-\d\d$/)
  assert.equal(new Date(observed).toISOString().slice(0,10),observed)
  assert.ok(['link_generator','paid_links','repeated_links'].includes(category))
  counts[category]=(counts[category]||0)+1
  if(category==='repeated_links'){
    assert.equal(pairs.length,3)
    for(const field of ['source','comparison','destination_sha256'])assert.equal(new Set(pairs.map(p=>p[field])).size,3)
    for(const p of pairs){
      assert.equal(hostname(p.source),domain)
      assert.ok(hostname(p.comparison)&&hostname(p.comparison)!==domain)
      assert.match(p.destination_sha256,/^[\da-f]{64}$/)
    }
  }else assert.equal(pairs,undefined)
  for(const u of [source,...(pairs||[]).flatMap(p=>[p.source,p.comparison])]){
    assert.match(u,/^https?:\/\/[^#?@\s]+$/)
  }
}
assert.deepEqual(counts,stats.categories)
console.log('Verified snapshot, counts, proof fields and all download formats for',hosts.length,'domains.')
