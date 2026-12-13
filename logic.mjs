function parseDay(value){
  const text=String(value||'').trim().replace(/年|月/g,'-').replace(/日$/,'')
  if(!/^(?:\d{4}-\d{1,2}-\d{1,2}|[a-z]+ \d{1,2},? \d{4})$/i.test(text))return
  const date=new Date(text.includes('-')?text+'T00:00:00Z':text+' UTC')
  if(Number.isFinite(+date))return date.toISOString().slice(0,10)
}

export function checkLogic(input,details,issues,today=new Date().toLocaleDateString('sv-SE'),mode='job'){
  const labeled=label=>input.match(new RegExp('(?:'+label+')\\s*[:：]\\s*([a-z]+ \\d{1,2},? \\d{4}|\\d{4}[-年]\\d{1,2}[-月]\\d{1,2}日?)','i'))?.[1]
  const start=parseDay(labeled('start date|入职日期|到岗日期'))||parseDay(details?.start)
  const end=parseDay(labeled('response deadline|application deadline|回复截止日期|申请截止日期'))||parseDay(details?.deadline)
  const timeline=[]
  if(start&&end){
    const gap=(Date.parse(start)-Date.parse(end))/86400000
    const dates='截止 '+end+'，入职 '+start+'。'
    timeline.push(dates)
    if(gap<0)issues.push(['时间','入职早于截止日',dates+'请确认是否存在分批录用或日期错误。','medium'])
    else if(gap<=7)issues.push(['时间','入职准备期较短',dates+'仅相隔 '+gap+' 天，请核实签约与到岗安排。','low'])
    else timeline.push('截止日至入职相隔 '+gap+' 天。')
  }
  if(end&&end<today)timeline.push('截止日 '+end+' 已过，请确认是否仍有效。')
  if(start&&start<today)timeline.push('入职日 '+start+' 已过，请确认是否为历史材料。')
  const domains=label=>input.match(new RegExp('^(?:'+label+')[ \\t]*[:：][^\\r\\n@]*@([a-z0-9.-]+)','im'))?.[1].toLowerCase()
  const from=domains('From|发件人'),reply=domains('Reply-To|回复地址')
  const listed=re=>issues.some(row=>re.test(row[0]+row[1]))
  if(from&&reply&&from!==reply&&!listed(/回复地址|回复域名|回信|签回|reply-to|邮箱不一致/i))
    issues.push(['邮件','回复地址与发件域名不同',from+' → '+reply+'，请通过独立渠道确认收件人。','medium'])
  if(/entry[- ]level|初级岗位/i.test(input)&&/(?:[3-9]|[1-9]\d+)(?:[–-]\d+)?\s*(?:years?|年).{0,60}(?:preferred|优先)/i.test(input)&&!listed(/经验|年限/))
    issues.push(['岗位','初级岗位偏好多年经验','请确认经验要求及岗位级别。优先考虑不等于硬性门槛。','low'])
  const explicit=input.match(/(?:we(?: will|'ll| shall)|the company will) (?:send|mail|pay|give|wire|transfer|issue) (?:you |to you )?(?:an? |the )?(?:advance|check|cheque|upfront payment|prepayment|equipment funds)|(?:我们|公司|雇主)(?:会|将)?(?:先|提前|预先)(?:给你|向你|为你)?(?:打款|转账|寄支票|支付|汇款|付款)/i)?.[0]
  const candidate=typeof details?.advance==='string'?details.advance:''
  const incoming=/\b(?:we|company|employer|our team)\b.{0,40}\b(?:send|mail|pay|give|wire|transfer|issue|provide)\b|you (?:will|shall) receive|(?:公司|雇主|我们|我方).{0,12}(?:打款|寄送|转账|支付|汇款)|你将收到/i
  const quote=incoming.test(candidate)&&input.includes(candidate)&&!/\b(?:never|not)\b|不会|无需/i.test(candidate)?candidate:explicit
  if(mode==='job'&&typeof quote==='string'&&quote.trim()&&input.includes(quote)){
    issues.push(['预付款','入职前提供资金或支票','“'+quote+'” 请先核实款项来源和用途，即使尚未要求转账或返款。','medium'])
  }
  if(mode==='study'){
    for(const row of issues)if(row[0]==='时间')for(const i of [1,2])row[i]=row[i].replaceAll('入职','入学')
    return timeline.map(s=>s.replaceAll('入职','入学'))
  }
  return timeline
}

// Only amplify an existing, relevant issue. Never award points for demographic traits alone.
export function applyContext(data,values){
  const [,,,,stage,work]=values
  const evidence=data.issues.map(a=>a.slice(0,3).join(' ')).join('\n')
  const rules=[
    [['在校实习','应届求职'].includes(stage),/培训贷|付费培训|收费内推|实习押金|招转培/,'初次求职遇到收费培训或内推'],
    [stage==='待业求职',/催促|限时|施压|立即付款|紧迫/,'待业求职时遭遇限时施压'],
    [work==='远程工作',/设备|支票|预付款|现场同步|现场出席|线下到岗|现场办公|到场|到办公室|到岗|线下会议/,'远程求职遇到设备、预付款或到场要求'],
    [['跨境工作','异地搬迁'].includes(work),/护照|签证|扣证|出境|边境|异地转运/,'迁移安排涉及证件或跨境异常'],
    [work==='本地工作',/出境|境外转岗|跨境转运/,'本地求职遇到临时出境要求']
  ]
  data.baseScore=data.score
  const reasons=rules.filter(([selected,re])=>selected&&re.test(evidence)).map(r=>r[2])
  for(const reason of reasons)data.issues.push(['画像匹配',reason,'求职阶段或工作安排与已发现的风险相符。','low'])
  data.score=Math.min(100,data.score+6*reasons.length)
  data.context=reasons
}
