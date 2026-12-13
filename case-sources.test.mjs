import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {caseCount,findOfficialCases} from './case-sources.mjs'
const examples=JSON.parse(readFileSync('examples.json','utf8'))
assert.equal(caseCount(),10)
for(const item of examples){
 const cases=await findOfficialCases(item.issues)
 assert.ok(cases.length<=3)
 for(const [i,c] of cases.entries()){
  assert.ok(c.summary&&c.tags.length&&c.url.startsWith('https://')&&!c.title.includes('预警'))
  assert.ok(c.similarity>0 && c.similarity<=(cases[i-1]?.similarity??100))
 }
 if(item.example==='D')assert.ok(cases.every(c=>!c.tags.includes('入职收费')))
 if(item.example==='G')assert.equal(cases.length,3)
}
assert.deepEqual(await findOfficialCases([['地点','远程高薪境外工作']]),[])
assert.equal((await findOfficialCases([['地点','缅北高薪诱导，出境后扣留证件并限制自由']]))[0].title,'缅北高薪务工扣证案')
