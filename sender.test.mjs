import assert from 'node:assert/strict'
import {checkSender,senderFindings} from './sender.mjs'
import {readFileSync} from 'node:fs'

const cases=readFileSync(new URL('Detector Test.md',import.meta.url),'utf8').split('## Offer ').slice(1)
assert.deepEqual(cases.map(c=>checkSender(c).free),[false,true,true,false,false,false,false,false,false,false,false,false])
const free=checkSender('发件人：招聘组 <Test@QQ.COM>')
assert.equal(senderFindings([],free).issues[0][0],'发件人邮箱')
assert.equal(senderFindings([['a','','','high'],['b','','','high']],free).issues.length,3)
assert.equal(checkSender('From: test@gmail.com','hr@company.com').free,false)
assert.equal(checkSender('To: applicant@gmail.com').email,'')
assert.equal(checkSender('From: hr@gmail.com.example.org').free,false)
assert.equal(checkSender('','not-an-email'),null)
assert.equal(senderFindings([],checkSender('')).issues.length,0)
