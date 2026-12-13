import {DatabaseSync} from 'node:sqlite'
import {fileURLToPath} from 'node:url'
// 官方材料按诈骗手法索引。只向固定官方链接发请求，招聘原文和模型输出仅用于本地匹配。
const seed = [
  {
    source: 'FBI IC3', kind: '官方预警', date: '2024-06-04',
    title: '虚假远程工作与任务充值',
    url: 'https://www.ic3.gov/PSA/2024/PSA240604',
    summary: '诈骗者以简单的远程任务招人，要求求职者用加密货币解锁任务，界面显示的收益无法提现。',
    signals: [
      ['任务充值或刷单', /刷单|做单|任务充值|解锁任务|任务.*(?:充值|提现)|task scam|product boosting|unlock (?:new |more )?(?:work|tasks)/i],
      ['以加密货币付款', /加密货币|虚拟货币|比特币|\bUSDT\b|\bcrypto(?:currency)?\b|\bbitcoin\b/i],
    ],
    excerpt: /cryptocurrency payments|fake interface|unlock.{0,12}work/i,
  },
  {
    source: 'FBI IC3', kind: '官方预警', date: '2020-01-21',
    title: '冒充招聘人员索取个人资料',
    url: 'https://www.ic3.gov/PSA/2020/PSA200121',
    summary: '虚假招聘者冒充公司招聘人员，通过看似正规的流程索取敏感个人信息或钱款。',
    signals: [
      ['冒充招聘方', /品牌仿冒|回复地址与发件域名不同|冒充|仿冒|仿造|近似域名|邮箱域名.{0,10}不符|impersonat|spoof|lookalike domain/i],
      ['招聘中索取敏感信息', /SSN|敏感信息|直存信息|银行账号|身份证件|验证码|网银密码|银行卡密码|身份证.{0,12}手持|人脸识别|社保号码|verification code|bank password|social security number/i],
    ],
    excerpt: /request PII|impersonate personnel|false interviews/i,
  },
  {
    source: 'FBI IC3', kind: '官方预警', date: '2023-05-22',
    title: '虚假跨境招聘与强迫劳动风险',
    url: 'https://www.ic3.gov/PSA/2023/PSA230522',
    summary: '虚假海外工作广告可能掩盖实际工作地点和内容，并伴随扣押证件、限制行动等风险。',
    signals: [
      ['可能扣押证件或限制行动', /扣留|扣押|没收.{0,8}(?:护照|证件)|限制.{0,6}(?:人身|行动)|withhold.{0,12}passport|confiscat.{0,12}passport/i],
      ['实际出境安排异常', /工作许可|跨境转运|商务签|临时.{0,12}(?:出境|转运|改到.{0,6}境外)|旅游签.{0,12}(?:工作|上班)|tourist visa.{0,24}work|changed.{0,24}(?:border|country)/i],
    ],
    excerpt: /confiscat|labor trafficking|forced to/i,
  },
  {
    source: '美国 DOJ', kind: '官方执法通报', date: '2022-11-09',
    title: '虚假远程岗位与包裹转寄',
    url: 'https://www.justice.gov/usao-edmo/pr/17-domain-names-linked-online-scams-seized-and-frozen',
    summary: '司法部通报了诱导求职者代收并转寄赃物和诱导使用个人信用卡采购的骗局。',
    apiTitle: '17 Domain Names Linked to Online Scams Seized and Frozen',
    signals: [
      ['代收或转寄包裹', /(?:代收|转寄|转运).{0,12}(?:快递|包裹|货物)|(?:快递|包裹|货物).{0,12}(?:转寄|转运)|reship|repackage.{0,12}package/i],
      ['用个人资金采购', /设备垫付|指定商家|指定供应商|个人信用卡.{0,12}(?:采购|购买)|(?:采购|设备|电脑).{0,12}(?:先垫|自费|报销)|personal credit card|(?:purchase|buy).{0,24}equipment.{0,24}reimburs/i],
    ],
    excerpt: /reshipping those items|personal credit cards/i,
  },
  {
    source: '中国就业网', kind: '官方典型案例', date: '2026-05-18',
    title: '以实训和分期贷款为条件的招转培案例',
    url: 'https://chinajob.mohrss.gov.cn/c/2026-05-18/543035.shtml',
    summary: '人社部门公布案例中，招聘方承诺岗位及薪资，随后要求求职者付费实训并诱导办理分期贷款。',
    signals: [
      ['以付费培训作为录用条件', /招转培|培训贷|(?:培训|实训|课程).{0,12}(?:付费|缴费|交费|收费|分期|贷款|学费)|(?:付费|缴费|交费|收费|分期|贷款|学费).{0,12}(?:培训|实训|课程)|pay.{0,12}(?:for training|training fee)|training loan/i],
      ['入职或培训前要求贷款', /(?:入职|录用|培训|实训).{0,20}(?:贷款|小贷|分期)|loan.{0,20}(?:training|onboarding)/i],
    ],
    excerpt: /签订《新媒体运营实训咨询服务协议》|诱导.{0,16}分期贷款/,
  },
]

// 仅保存公开资料。启动时按官方 URL 更新内置条目，保留其他来源。
const db=new DatabaseSync(fileURLToPath(new URL('./cases.sqlite',import.meta.url)))
db.exec('CREATE TABLE IF NOT EXISTS cases (url TEXT PRIMARY KEY, metadata TEXT NOT NULL);')
const save=db.prepare('INSERT INTO cases VALUES (?,?) ON CONFLICT(url) DO UPDATE SET metadata=excluded.metadata WHERE metadata<>excluded.metadata')
for(const {url,...record} of seed){
  save.run(url,JSON.stringify(record,(_,value)=>value instanceof RegExp?{pattern:value.source,flags:value.flags}:value))
}
const all=db.prepare('SELECT url,metadata FROM cases ORDER BY rowid')
function readCases(){
  return all.all().map(({url,metadata})=>({url,...JSON.parse(metadata,(_,value)=>
    value?.pattern?new RegExp(value.pattern,value.flags):value)}))
}

// 外站取不到正文时保留已审阅的摘要，并将本次状态标为仅提供链接。
const entities = {'&amp;':'&','&quot;':'"','&#39;':"'",'&apos;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '}
function plainText(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/&(?:amp|quot|apos|lt|gt|nbsp|#39);/g, match => entities[match])
    .replace(/\s+/g, ' ').trim()
}
function evidenceExcerpt(html, pattern) {
  for (const match of html.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const paragraph = plainText(match[2])
    const hit = paragraph.search(pattern)
    if (hit >= 0) {
      const start = Math.max(0, hit - 32)
      const end = start + 148
      return (start ? '…' : '') + paragraph.slice(start, end) + (paragraph.length > end ? '…' : '')
    }
  }
  return ''
}

async function loadEvidence(item, request, signal) {
  const options = {signal, redirect:'error'}
  if (item.apiTitle) {
    const api = new URL('https://www.justice.gov/api/v1/press_releases.json')
    api.search = new URLSearchParams({'parameters[title]':item.apiTitle, fields:'title,url,body', pagesize:'5'})
    try {
      const response = await request(api, {...options, signal:AbortSignal.any([signal, AbortSignal.timeout(1800)])})
      if (response.ok) {
        const {results} = await response.json()
        const row = Array.isArray(results) && results.find(result => result.url === item.url && typeof result.body === 'string')
        const excerpt = row && evidenceExcerpt(row.body, item.excerpt)
        if (excerpt) return excerpt
      }
    } catch {
      // API 无结果、不可用或超时时，使用同一案件的官方新闻稿页面。
    }
  }
  const response = await request(item.url, options)
  return response.ok ? evidenceExcerpt(await response.text(), item.excerpt) : ''
}

export async function findOfficialCases(issues, request = fetch) {
  // 仅匹配分析已标出的疑点，避免把无关正文或防骗提醒当作证据。
  const findings = issues.map(([category, title, evidence]) => [category, title, evidence].join(' '))
  const matches = readCases().map(item => ({
    item,
    tags:item.signals.filter(([, pattern]) => findings.some(finding => pattern.test(finding))).map(([tag]) => tag),
  })).filter(match => match.tags.length).sort((a, b) => b.tags.length - a.tags.length).slice(0, 3)

  return Promise.all(matches.map(async ({item, tags}) => {
    const {source, kind, title, date, url, summary} = item
    let excerpt = ''
    try {
      excerpt = await loadEvidence(item, request, AbortSignal.timeout(4200))
    } catch {
      // 单个来源失败不影响其他来源或招聘分析结果。
    }
    return {source, kind, title, date, url, summary, tags, excerpt}
  }))
}

export function caseCount(){return db.prepare('SELECT COUNT(*) AS n FROM cases').get().n}
