import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const signals={
 '押金':/押金|保证金|订金|定金|refundable deposit/i,
 '入职收费':/入职费|上岗前收取|入职前.{0,8}(收费|缴费|付款)|上岗前.{0,8}(收费|支付|付款)|资料管理费|体检费|安置费|入职套装|入职包/,
 '收费培训':/招转培|培训贷|培训包押金|收费培训|培训费|实训费|training fee/i,
 '贷款':/贷款|微贷|小贷|借贷|培训贷|分期付款/,
 '退款争议':/可退|承诺.{0,8}(返还|退还)|拒退|不退还|refundable/i,
 '设备采购':/礼品卡购买入职套装|购.{0,8}(设备|套装|入职包)|设备.{0,6}(采购|购买|垫付)|purchase.{0,15}equipment/i,
 '品牌仿冒':/品牌仿冒|仿冒域名|模仿.{1,18}品牌|冒用.{1,15}(公司|品牌)/,
 '银行资料':/银行.{0,5}(账户|账号|号|资料|信息|卡)|直存信息|direct.deposit|bank (account|routing)/i,
 '身份证明':/身份证|社保号|社会安全号|驾照|护照(资料|信息|扫描|复印)|\bSSN\b/i,
 '账户控制':/网银|银行密码|银行令牌|控制权|账户密码|账户授权|银行验证码/,
 '代收代付':/代收.{0,8}(款|付|转)|代转|个人账户.{0,12}(收款|转账)|返还差额|超额付款返还/,
 '转款要求':/转账|转帐|电汇|转款|汇款|转出|返还差额|超额付款返还|wire transfer/i,
 '预寄支票':/支票|汇票|send.{0,8}check/i,
 '转寄包裹':/转寄|转运包裹|包裹转运|reship/i,
 '扣留证件':/(扣留|扣押|保管|交出|没收).{0,10}(身份证|证件|护照)|护照.{0,6}(上交|保管|扣留)/,
 '限制自由':/限制.{0,6}(出入|自由)|禁止离开|限制行动/,
 '违规出境':/偷渡|非法出境|非法越境|绕过边检/,
 '异地转岗':/异地转岗|转至外地|临时.{0,8}(转移|改到|出境)|地点.{0,5}(变更|不符|不一致)/,
 '岗位不符':/岗位.{0,6}(不符|不一致)|职责.{0,6}(不符|变化)|强迫.{0,6}诈骗|到达后.{0,8}转岗/,
 '未签合同':/未签|无合同|未提供.{0,4}合同|后签合同|合同.{0,8}(再签|后签|后才签)/,
 '高薪诱导':/高薪|报酬过高|薪资异常高|保证收益/,
 '境外工作':/境外|出境|海外|跨境|派驻|先入境/,
 '远程岗位':/远程|居家|remote/i,
 '熟人介绍':/熟人介绍|亲友介绍/
}
// Generic context alone must never produce a case match.
const context=new Set(['远程岗位','高薪诱导','境外工作','熟人介绍','未签合同','退款争议','身份证明','银行资料','转款要求','贷款','岗位不符'])
const weight=t=>context.has(t)?1:3
const data=JSON.parse(readFileSync(new URL('./historical-cases.json',import.meta.url),'utf8'))
const db=new DatabaseSync(fileURLToPath(new URL('./cases.sqlite',import.meta.url)))
db.exec('CREATE TABLE IF NOT EXISTS history (url TEXT PRIMARY KEY, metadata TEXT NOT NULL)')
const save=db.prepare('INSERT OR REPLACE INTO history VALUES (?,?)')
db.exec('BEGIN')
try{
  // Rebuild only this managed index, leaving legacy sources and other tables intact.
  db.exec('DELETE FROM history')
  for(const record of data){
    if(!record.tags.every(t=>Object.hasOwn(signals,t))||!record.url.startsWith('https://'))throw Error(record.title)
    save.run(record.url,JSON.stringify(record))
  }
  db.exec('COMMIT')
}catch(error){db.exec('ROLLBACK');throw error}
export function caseCount(){return db.prepare('SELECT COUNT(*) AS n FROM history').get().n}

export async function findOfficialCases(issues){
  const evidence=new Map()
  for(const [tag,pattern] of Object.entries(signals)){
    const row=issues.find(issue=>pattern.test(issue.slice(0,2).join(" ")))
    if(row)evidence.set(tag,row[1])
  }
  const total=[...evidence.keys()].reduce((sum,t)=>sum+weight(t),0)
  const matches=[]
  for(const {metadata} of db.prepare('SELECT metadata FROM history ORDER BY rowid').all()){
    const record=JSON.parse(metadata)
    const tags=record.tags.filter(t=>evidence.has(t))
    const identityPair=tags.includes('银行资料')&&tags.includes('身份证明')
    if(!identityPair&&!tags.some(t=>!context.has(t)))continue
    const common=tags.reduce((n,t)=>n+weight(t),0)
    const possible=record.tags.reduce((n,t)=>n+weight(t),0)
    const similarity=Math.round(200*common/(possible+total))
    matches.push({...record,similarity,tags,other:record.tags.filter(t=>!evidence.has(t)),evidence:tags.map(t=>evidence.get(t))})
  }
  return matches.sort((a,b)=>b.similarity-a.similarity||b.tags.length-a.tags.length).slice(0,3)
}
