import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {openSignals,salaryOf} from './signals.mjs'

test('Company, consent, contact, channel, pay and 14-day isolation',()=>{
 const db=openSignals()
 const input='Alpha Ltd Developer 月薪 8,000 元'
 const report={mode:'job',info:['Alpha Ltd','Developer'],sender:{email:'HR@alpha.test'},salaryQuote:'月薪 8,000 元'}
 const submit=(id,channel='email',r=report,src=input)=>db.summarize(r,src,{consent:true,browser:id.repeat(32),channel},0)
 assert.equal(submit('a','email',{...report,mode:'study'}),null)
 assert.equal(submit('a','email',{...report,example:'G'}),null)
 assert.ok(submit('a','email',report,'Unrelated').missing)
 submit('a')
 submit('a')
 db.summarize(report,input,{browser:'c'.repeat(32)},0)
 assert.equal(submit('b').mail,null)
 const high={...report,salaryQuote:'月薪 30,000 元'}
 const stats=submit('c','linkedin',high,input.replace('8,000','30,000'))
 assert.equal(stats.contact,3)
 assert.equal(stats.mail.domains,1)
 assert.equal(stats.mail.channels,2)
 assert.deepEqual(stats.pay,{n:3,unit:'CNY/month',low:8000,high:30000,spread:275})
 for(const id of ['d','e','f'])submit(id,'campus',{...report,sender:{email:'hr@'+id+'.test'}})
 const current=db.summarize(report,input,{},1)
 assert.equal(current.mail.domains,4)
 assert.equal(current.mail.channels,3)
 assert.equal(current.contact,3)
 assert.equal(db.summarize({...report,info:['Beta Ltd','Developer']},input.replace('Alpha','Beta'),{},1).mail,null)
 assert.equal(db.summarize({...report,info:['Alpha Ltd','Analyst']},input.replace('Developer','Analyst'),{},1).pay.n,undefined)
 for(const quote of ['年薪 8,000 元','USD 8,000 per month']){
  assert.equal(db.summarize({...report,salaryQuote:quote},input+' '+quote,{},1).pay.n,undefined)
 }
 assert.equal(db.summarize(report,input,{},14*86400000).mail,null)
 db.close()
})
test('Pay requires a supported unambiguous quote from the offer',()=>{
 for(const q of ['$1,000/month','月薪 8000–30000 元','8000 RMB','USD 1,000 per month or year'])assert.equal(salaryOf(q,q),null)
 assert.equal(salaryOf('USD 5,500/month','not in text'),null)
 assert.equal(salaryOf('USD 5,500/month','USD 5,500/month').amount,5500)
})
test('Community report and destination field render without uppercase conversion',()=>{
 const read=f=>readFileSync(f,'utf8')
 const js=read('app.js')
 const {groupSection,regionSection}=runInNewContext(js.slice(js.indexOf('function groupSection'),js.indexOf('const places='))+';({groupSection,regionSection})',{esc:String,title:()=>'',icon:()=>''})
 const r={info:['Alpha'],signals:{contact:3,mail:{channels:3,domains:4},pay:{unit:'CNY/month',low:8000,high:30000,spread:275}}}
 const html=groupSection(r)
 assert.equal(html.match(/flagged/g).length,3)
 assert.match(html,/8,000–30,000/)
 assert.match(html,/275%/)
 assert.equal(groupSection({...r,example:'A'}),'')
 assert.doesNotMatch(groupSection({...r,signals:{contact:null,mail:null,pay:null}}),/undefined|NaN|flagged/)
 assert.match(regionSection({place:'beiJing'}),/autocapitalize="none".*value="beiJing"/)
 assert.match(read('style.css'),/\.region h2,\.region form input\{text-transform:none/)
})
