import assert from 'node:assert/strict'
import test from 'node:test'
import {judge} from './judgment.mjs'
import {destination} from './destination.mjs'

test('模型给出整体评分，剔除重复证据，按影响力排序',async()=>{
 const report={issues:[['语言','泛称','Dear applicant'],['资金','要求汇款','转给个人'],['重复','重复','转给个人']]}
 const value={score:81,targetedScore:89,weights:[5,96,0],reason:'私人收款是主因'}
 let calls=0
 const result=await judge(report,'',async()=>++calls===1?{...value,weights:[]}:value)
 assert.equal(result.score,81)
 assert.deepEqual(result.issues.map(r=>r[4]),[96,5])
 assert.equal(result.targetedScore,89)
 await assert.rejects(judge(report,'',async()=>({...value,score:120})))
})
test('地名歧义时不发起无依据的地区查询',async()=>{
 const result=await destination('市中心',()=>assert.fail(),async()=>({country:''}))
 assert.ok(result.error)
})
test('全国通报不能当作城市证据',async()=>{
 const output=await destination('去曼谷工作安全吗？',async code=>{
  assert.equal(code,'THA')
  return {areaText:'National advisory only.',advice:{title:'Thailand'}}
 },async (_,input)=>typeof input==='string'?{place:'泰国曼谷',country:'THA',locality:'Bangkok'}:{national:'全国提示',local:'无依据'})
 assert.equal(output.localSummary,undefined)
 assert.equal(output.national,'全国提示')
})
