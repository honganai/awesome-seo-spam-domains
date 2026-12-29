import {readFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {hostname} from '../assets/match.mjs'
const rows=JSON.parse(readFileSync(new URL('../data/domains.json',import.meta.url),'utf8'))
const db=new Map(rows.map(r=>[r.domain,r.category]))
for await(const line of createInterface({input:process.stdin})){
  const host=hostname(line)
  console.log(host+'\t'+(host?(db.get(host)||'not_listed'):'invalid'))
}
