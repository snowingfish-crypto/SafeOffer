import assert from 'node:assert/strict'
import {test} from 'node:test'
import {applyArchive} from './logic.mjs'

const offer=(overrides={})=>({
 mode:'job',info:['ACME'],sender:{email:'hr@example.org'},score:58,
 original:'New letter',issues:[['支付','要求提交礼品卡','说明','high',80]],...overrides
})
const old=offer({original:'Previous letter',score:74,sender:{email:'HR@example.org'},time:'2026/12/10'})

test('archive adds once, preserves original scores and does not expose old text',()=>{
 const current=offer()
 applyArchive(current,[old,old])
 applyArchive(current,[old])
 assert.equal(current.score,63)
 assert.deepEqual(current.archiveReview,{before:58,status:'matched',category:'礼品卡付款',previousScore:74,time:old.time})
 assert.equal(old.score,74)
 const next=offer({original:'Third letter'})
 applyArchive(next,[current])
 assert.equal(next.score,58)
 applyArchive(current,[])
 assert.equal(current.score,58)
 assert.equal(current.archiveReview.status,'empty')
})
test('matching requires an independent high-risk report and the same sender, type and risk',()=>{
 for(const patch of [{score:59},{example:'A'},{mode:'study'},{sender:{email:''}},
   {sender:{email:'other@example.org'}},{original:' NEW  LETTER '},{original:''},{issues:[]},
   {issues:[['支付','索取押金','','high',70]]},{issues:[['支付','礼品卡','','low',20]]},
   {issues:[['支付','礼品卡','','high',0]]}]){
   const r=offer()
   applyArchive(r,[{...old,...patch}])
   assert.equal(r.score,58,JSON.stringify(patch))
 }
 const unavailable=offer()
 applyArchive(unavailable,null)
 assert.equal(unavailable.archiveReview.status,'unavailable')
 assert.equal(unavailable.score,58)
 const sample=offer({example:'A'})
 applyArchive(sample,[old])
 assert.equal(sample.score,58)
})
test('admissions use their own saved reports and scores stop at 100',()=>{
 const r=offer({score:98,mode:'study'})
 applyArchive(r,[{...old,mode:'study'}])
 assert.equal(r.score,100)
})
