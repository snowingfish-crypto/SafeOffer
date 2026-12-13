import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {englishReport} from './translate.mjs'
const read=f=>readFileSync(f,'utf8')
const inputs=read('Detector Test.md').split(/^## Offer [A-L].*$/m).slice(1)
const list=JSON.parse(read('examples.json'))
assert.equal(inputs.length,12)
assert.equal(list.length,12)
for(const [i,r] of list.entries()){
 assert.equal(r.original,inputs[i].trim())
 assert.equal(r.example,String.fromCharCode(65+i))
 assert.ok(Number.isInteger(r.score)&&r.score>=0&&r.score<=100)
 assert.ok(r.info[0]&&r.info[0]!=='未提供')
}
assert.equal(list[8].info[0],'Private Family Office')
assert.deepEqual(await englishReport({reason:'风险',original:'隐私'},(_,data)=>{
 assert.deepEqual(data,{0:'风险'})
 return {0:'Risk'}
}),[['风险','Risk']])
