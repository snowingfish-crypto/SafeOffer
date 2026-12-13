import {DatabaseSync} from 'node:sqlite'
import {createHmac,randomBytes} from 'node:crypto'
import {join} from 'node:path'

const week=7*86400000
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ')
function verified(value,source){
 const s=normalize(value)
 return s.length>=2&&s.length<=120&&!/未提供|不详|未知|未说明|未明确|unknown|not provided|^n\/a$|@/.test(s)&&source.includes(s)?s:''
}
function contactOf(sender,info,source){
 if(sender?.email)return normalize(sender.email)
 const contact=normalize(info[3])
 const match=contact.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:telegram|微信|wechat)\s*[:：]?\s*@?[\w.-]{4,}|(?:\+?\d[\d ()-]{6,}\d)/i)?.[0]
 if(!match||!source.includes(match))return ''
 if(/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/.test(match))return match
 if(/^(?:telegram|微信|wechat)/.test(match))return match.replace(/^微信/,'wechat').replace(/[\s:@]/g,'')
 return match.replace(/[ ()-]/g,'')
}

// Compare one explicit base rate only. Do not infer a currency from a bare dollar sign.
export function salaryOf(quote,source){
 const s=normalize(quote)
 if(!s||s.length>120||!normalize(source).includes(s))return null
 const numbers=s.match(/\d+(?:,\d+)*(?:\.\d+)?/g)
 if(numbers?.length!==1||!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(numbers[0]))return null
 const currency=[['CNY',/cny|rmb|人民币|(?:\d|万)\s*元/],['USD',/usd|us\$|美元/],
  ['EUR',/eur|€|欧元/],['GBP',/gbp|£|英镑/],['HKD',/hkd|港元/],['SGD',/sgd|新加坡元/],['CAD',/cad|加拿大元/],['AUD',/aud|澳元/]]
 const periods=[['year',/年薪|年收入|\/年|每年|annual|year|annum/],['month',/月薪|月收入|\/月|每月|month/],
  ['week',/周薪|\/周|每周|week/],['day',/日薪|每天|\/天|daily|day/],['hour',/时薪|\/小时|每小时|hour|\/hr/]]
 const units=currency.filter(([,re])=>re.test(s)),rates=periods.filter(([,re])=>re.test(s))
 const amount=Number(numbers[0].replaceAll(',',''))*(/\d\s*万/.test(s)?10000:/\dk\b/.test(s)?1000:1)
 if(units.length!==1||rates.length!==1||amount<=0||amount>1e9)return null
 return {amount,unit:units[0][0]+'/'+rates[0][0]}
}

export function openSignals(path=':memory:'){
 const db=new DatabaseSync(path)
 db.exec('CREATE TABLE IF NOT EXISTS secret(id INTEGER PRIMARY KEY, salt BLOB);'+
  'CREATE TABLE IF NOT EXISTS observations(company TEXT, browser TEXT, contact TEXT, domain TEXT, channel TEXT, role TEXT, unit TEXT, amount REAL, seen INTEGER, PRIMARY KEY(company,browser,contact,role,unit));'+
  'CREATE INDEX IF NOT EXISTS expiry ON observations(seen)')
 db.prepare('INSERT OR IGNORE INTO secret VALUES(1,?)').run(randomBytes(32))
 const {salt}=db.prepare('SELECT salt FROM secret WHERE id=1').get()
 const hash=(...parts)=>createHmac('sha256',salt).update(JSON.stringify(parts)).digest('hex')
 const purge=now=>db.prepare('DELETE FROM observations WHERE seen<=?').run(now-2*week)
 function summarize(r,input,submission={},now=Date.now()){
  purge(now)
  if(r.mode!=='job'||r.example)return null
  const source=normalize(input),name=verified(r.info[0],source)
  if(!name)return {missing:true}
  const company=hash(name),key=s=>s?hash(company,s):''
  const contact=contactOf(r.sender,r.info,source)
  const email=contact.match(/^[^\s@]+@([a-z0-9.-]+\.[a-z]{2,})$/)?.[1]||''
  const role=key(verified(r.info[1],source))
  const pay=role&&salaryOf(r.salaryQuote,input)
  const channel=['email','linkedin','board','chat','campus','agency','website'].includes(submission.channel)?submission.channel:''
  if(submission.consent===true&&typeof submission.browser==='string'&&/^[a-f0-9]{32}$/.test(submission.browser)&&(contact||pay)){
   db.prepare('INSERT OR REPLACE INTO observations VALUES(?,?,?,?,?,?,?,?,?)')
    .run(company,key(submission.browser),key(contact),key(email),channel,role,pay?.unit||'',pay?.amount??null,now)
  }
  const stats={contact:contact?0:null,mail:null,pay:pay?{}:null}
  if(contact){
   const {n}=db.prepare('SELECT count(DISTINCT browser) n FROM observations WHERE company=? AND contact=?').get(company,key(contact))
   if(n>=3)stats.contact=n
  }
  const mail=db.prepare("SELECT count(DISTINCT browser) n,count(DISTINCT domain) domains,count(DISTINCT nullif(channel,'')) channels FROM observations WHERE company=? AND domain<>''").get(company)
  if(mail.n>=3)stats.mail=mail
  if(pay){
   const range=db.prepare('SELECT count(DISTINCT browser) n,min(amount) low,max(amount) high FROM observations WHERE company=? AND role=? AND unit=?').get(company,role,pay.unit)
   if(range.n>=3)stats.pay={...range,unit:pay.unit,spread:Math.round(100*(range.high/range.low-1))}
  }
  return stats
 }
 return {summarize,purge,close:()=>db.close()}
}

let store
export function companySignals(r,input,submission){
 if(!store){
  const dir=process.env.RAILWAY_VOLUME_MOUNT_PATH
  store=openSignals(dir?join(dir,'signals.sqlite'):process.env.RAILWAY_ENVIRONMENT_ID||process.env.RENDER==='true'?':memory:':'signals.sqlite')
  setInterval(()=>store.purge(Date.now()),3600000).unref()
 }
 return store.summarize(r,input,submission)
}
