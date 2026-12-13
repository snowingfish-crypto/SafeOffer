import assert from 'node:assert/strict'
import {reviewWriting,lookupCompany} from './verification.mjs'
import {findOfficialCases} from './case-sources.mjs'
import {senderFindings} from './sender.mjs'
const issues=[]
const review=reviewWriting('Dear Applicant, yo dude! You is hired.',[
 ['疑点','Dear Applicant','泛称'],['疑点','yo dude','随意'],['疑点','You is hired','语法错误']
],issues)
assert.equal(review.length,3)
assert.equal(senderFindings(issues,{free:false}).issues.length,3)
assert.equal(reviewWriting('Dear Tom',[['疑点','Dear Applicant','泛称']],[])[0].state,'无法判断')
const mock=async()=>({ok:true,json:async()=>({data:[{id:'HWUPKR0MPOU8FGXBT394',attributes:{entity:{legalName:{name:'Apple Inc.'}}}}]})})
assert.equal((await lookupCompany('Apple Inc.','Apple Inc.',true,mock)).records[0].exact,true)
assert.equal((await lookupCompany('Apple','Apple',true,mock)).records[0].exact,false)
assert.match((await lookupCompany('Apple','Apple',false,mock)).status,/关闭/)
assert.match((await lookupCompany('Apple','Apple',true,async()=>({ok:false}))).status,/失败/)
assert.match((await lookupCompany('Apple','Apple',true,async()=>({ok:true,json:async()=>({data:[]})}))).status,/未查到/)
assert.equal((await findOfficialCases([['培训贷','','']],async()=>({ok:false})))[0].source,'中国就业网')
