import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {englishReport} from './translate.mjs'

const read=name=>readFileSync(name,'utf8')
const source=read('locale.js').split('function localize(')[0]
const {translate,english,addTranslations}=runInNewContext(read('en.js')+'\n'+source+'\n;({translate,english,addTranslations})',{document:{querySelector(){}}})
for(const value of Object.values(english))assert.doesNotMatch(value,/\p{Script=Han}/u)
assert.equal(translate('你的 Offer ')+translate('安全吗？'),'Is your offer safe?')
assert.equal(translate('分析你的 Offer'),'Analyse your job offer')
assert.equal(read('index.html').split('分析你的 Offer').length-1,2)
assert.match(read('app.js'),/study\?'大学录取信核验':'分析你的 Offer'/)
assert.equal(translate('避开陷阱，离梦想更近一步。'),'One step closer to your dreams—trap-free.')
assert.equal(translate('历史库共 10 起 · 匹配 0 起'),'Library: 10 cases · Matches: 0')
assert.equal(translate('基础判断 8 分 · 结合场景 8 分'),'Baseline: 8 pts · With context: 8 pts')
assert.match(translate('英国政府 · 核对警示原文 ↗'),/Read the original advisory/)
const contact='Mark Floyd, CEO（未提供邮箱/电话；信件标注 Via Email）'
assert.match(translate(contact),/No email or phone provided/)
addTranslations(await englishReport({info:['Cyan','CFO','CA',contact]},async(_,data)=>{
 assert.equal(data[0],contact)
 return {0:'Mark Floyd, CEO (via email)'}
}))
assert.equal(translate(contact),'Mark Floyd, CEO (via email)')
assert.doesNotMatch(translate('未知动态文案'),/\p{Script=Han}/u)
for(const r of JSON.parse(read('examples.json'))){
 for(const field of [...r.info,r.reason,...r.checks,...r.issues.flatMap(a=>a.slice(0,3))]){
   assert.doesNotMatch(translate(field),/\p{Script=Han}|translation unavailable/u,field)
 }
}
