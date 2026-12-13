import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyContext,checkLogic} from './logic.mjs'
import {regional} from './region.mjs'
const sample=readFileSync('Detector Test.md','utf8').split('## Offer D')[1].split('## Offer E')[0]
const issues=[]
const timeline=checkLogic(sample,{},issues,'2026-12-13')
assert.ok(timeline.some(s=>s.includes('已过')))
assert.ok(issues.some(a=>a[2].includes('4 天')))
assert.ok(issues.some(a=>a[2].includes('outlook.com')))
assert.ok(issues.some(a=>a[1].includes('经验')))
assert.ok(!issues.some(a=>a[0]==='预付款'))
const run=input=>{const a=[];checkLogic(input,{},a);return a}
assert.equal(run('Start date: April 1, 2027\nResponse deadline: April 4, 2027')[0][3],'medium')
assert.equal(run('我们将先给你转账五千元。')[0][0],'预付款')
assert.equal(run('We will send you a check.')[0][0],'预付款')
assert.equal(run('We will never send you a check.').length,0)
for(const [work,expected] of [['远程工作',49],['不愿透露',18]]){
 const report={issues:run('We will send you a check.'),score:18,targetedScore:49}
 applyContext(report,[null,null,null,null,null,work])
 assert.equal(report.score,expected)
}
const region=await regional('THA',async url=>url.includes('gdacs')?{data:{features:[]}}:{data:[{Title:'Thailand',Summary:'armed conflict, crimes and protests',Link:'https://travel.state.gov/destination.tha.html'}]})
assert.equal(region.advice.tags.length,3)
assert.equal(region.disasters.items.length,0)

import {brandChecks} from './brand.mjs'
assert.equal(brandChecks('rnicrosoft','hr@goog1e.com').length,2)
assert.equal(brandChecks('Microsoft','hr@google.com').length,0)
const examples=JSON.parse(readFileSync('examples.json','utf8'))
assert.equal(examples.length,12)
for(const r of examples)assert.ok(r.original.includes('From:')&&r.score>=0&&r.score<=100)
assert.equal(checkLogic('Please wire a deposit',{advance:'Please wire a deposit'},[]).length,0)
const outgoing=[]
checkLogic('Please wire a deposit',{advance:'Please wire a deposit'},outgoing)
assert.deepEqual(outgoing,[])
