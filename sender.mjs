const providers = new Set(('gmail.com googlemail.com outlook.com hotmail.com hotmail.co.uk live.com msn.com yahoo.com yahoo.co.uk yahoo.co.jp ymail.com icloud.com me.com aol.com proton.me protonmail.com gmx.com mail.com qq.com foxmail.com 163.com 126.com yeah.net sina.com sohu.com 139.com 189.cn aliyun.com').split(' '))
const address = /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

export function checkSender(input,manual=''){
  if(typeof manual!=='string')return null
  let email=manual.trim()
  if(!email){
    const line=input.match(/^[ \t]*(?:from|sender|发件人(?:邮箱)?|寄件人)[ \t]*[:：]([^\r\n]*)/im)?.[1]||''
    const candidate=line.match(/<([^<>]+)>/)?.[1]||line.split(/\s+/).find(s=>s.includes('@'))
    if(candidate&&address.test(candidate.trim()))email=candidate.trim()
  }
  if(!email)return {email:'',free:false,status:'未提供，无法判断'}
  if(email.length>254||!address.test(email))return null
  const domain=email.split('@')[1].toLowerCase()
  const free=providers.has(domain)
  return {email,free,status:free?'常见免费邮箱，可信度降低':'未命中免费邮箱名单，身份未核实'}
}

export function scoreReport(issues,sender){
  const findings=issues.slice()
  if(sender.free)findings.unshift(['发件人邮箱','使用常见免费邮箱',sender.email+' 无法证明招聘方身份。请通过公司官网公布的联系方式确认。仅此一项不代表诈骗。','low'])
  const score=Math.min(100,findings.reduce((n,a)=>n+({high:60,medium:18,low:6})[a[3]],0))
  return {issues:findings,score,sender}
}
