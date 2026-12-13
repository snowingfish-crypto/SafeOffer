import {englishReport} from './translate.mjs'
import {archiveApi} from './archive.mjs'
import {companySignals} from './signals.mjs'
import {destination} from './destination.mjs'
import {analyze} from './analyze.mjs'
import {lookupCompany} from './verification.mjs'
import http from 'node:http'
import {checkSender} from './sender.mjs'
import {readFile} from 'node:fs/promises'
import {findOfficialCases,caseCount} from './case-sources.mjs'

const files = new Map([['/','index.html'],['/style.css','style.css'],['/app.js','app.js'],['/icons.js','node_modules/lucide/dist/umd/lucide.min.js']])
files.set('/en.js','en.js')
files.set('/locale.js','locale.js')
files.set('/vault.js','vault.js')
files.set('/logic.mjs','logic.mjs')
files.set('/pdf.mjs','node_modules/pdfjs-dist/build/pdf.min.mjs')
files.set('/pdf.worker.mjs','node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
const {RAILWAY_PUBLIC_DOMAIN,RAILWAY_ENVIRONMENT_ID,RENDER_EXTERNAL_URL,PORT}=process.env
const hosted=Boolean(RAILWAY_ENVIRONMENT_ID||RAILWAY_PUBLIC_DOMAIN||process.env.RENDER==='true')
const port=Number(PORT||3180)
const origins=hosted
  ? [RAILWAY_PUBLIC_DOMAIN && 'https://'+RAILWAY_PUBLIC_DOMAIN,RENDER_EXTERNAL_URL].filter(Boolean)
  : ['http://127.0.0.1:'+port,'http://localhost:'+port]

// A service-wide cap bounds usage even if a proxy supplies unreliable client IDs.
const requests=new Map()
let minute=-1,total=0
function allowRequest(req){
  if(!hosted)return true
  const now=Math.floor(Date.now()/60000)
  if(now!==minute){requests.clear();minute=now;total=0}
  const client=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1).trim()
  const count=requests.get(client)||0
  if(count>=6||total>=30)return false
  requests.set(client,count+1)
  total++
  return true
}
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  const fail=(code,msg)=>res.writeHead(code,{'Content-Type':'text/plain;charset=utf-8'}).end(msg)
  try{
    if(req.method==='GET'&&/^\/cmaps\/[\w-]+\.bcmap$/.test(req.url)){
      return res.end(await readFile(new URL('node_modules/pdfjs-dist'+req.url,import.meta.url)))
    }
    if(req.method==='GET'&&req.url==='/health'){
      return res.writeHead(caseCount()>0?200:503,{'Content-Type':'text/plain'}).end(caseCount()>0?'ok':'unavailable')
    }
    if(req.method==='GET'&&req.url==='/examples'){
      const examples=JSON.parse(await readFile(new URL('./examples.json',import.meta.url),'utf8'))
      for(const r of examples){
        r.caseCount=caseCount()
        r.officialCases=await findOfficialCases(r.issues)
      }
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(examples))
    }
    if(req.method==='GET'&&files.has(req.url)){
      const file=files.get(req.url)
      const data=await readFile(new URL(file,import.meta.url))
      res.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','mjs':'text/javascript','css':'text/css'})[file.split('.').pop()]+';charset=utf-8'})
      return res.end(data)
    }
    if(req.method!=='POST'||!['/analyze','/destination','/archive'].includes(req.url))return fail(404,'Not found')
    // A Railway domain can be assigned after this process starts.
    const {origin,host}=req.headers
    const railwaySameOrigin=RAILWAY_ENVIRONMENT_ID && host && origin==='https://'+host
    if(!railwaySameOrigin && !origins.includes(origin))return fail(403,'无法确认提交来源，请在浏览器中重新打开 SafeOffer 后重试')
    if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'提交格式应为 JSON')
    if(req.url==='/archive')return await archiveApi(req,res,fail)
    if(!allowRequest(req))return fail(429,'查询过于频繁，请一分钟后再试')
    let body=''
    req.setEncoding('utf8')
    for await(const chunk of req){body+=chunk;if(body.length>60000)return fail(413,'文本过长')}
    if(req.url==='/destination'){
      const {query}=JSON.parse(body)
      if(typeof query!=='string'||!query.trim()||query.length>100)return fail(400,'请输入地名')
      const result=await destination(query.trim())
      result.en=await englishReport(result)
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(result))
    }
    const {input,email,lookup=true,mode,submission}=JSON.parse(body)
    if(typeof input!=='string'||!input.trim()||input.length>12000)return fail(400,'请输入 1–12000 字')
    if(!process.env.DEEPSEEK_API_KEY)return fail(503,'分析服务尚未配置')
    const sender=checkSender(input,email)
    if(!sender)return fail(400,'请检查发件人邮箱格式')
    const result=await analyze(input,sender,mode==='study'?'study':'job')
    res.writeHead(200,{'Content-Type':'application/x-ndjson'})
    res.write(JSON.stringify({stage:2})+'\n')
    const [officialCases,company,en]=await Promise.all([
      findOfficialCases(result.issues),lookupCompany(result.info[0],input,lookup===true),englishReport(result)
    ])
    Object.assign(result,{officialCases,company,en,caseCount:caseCount()})
    if(result.mode==='job'){
      try{result.signals=companySignals(result,input,submission??{})}
      catch{result.signals={unavailable:true}}
    }
    delete result.salaryQuote
    res.end(JSON.stringify(result)+'\n')
  }catch(e){
    if(res.headersSent)return res.end(JSON.stringify({error:"资料查询失败，请重试"})+"\n")
    fail(502,({'401':'密钥无效','402':'余额不足','429':'请求过于频繁'})[e.message]||'分析失败，请检查网络或稍后重试')
  }
}).listen(port,hosted?'0.0.0.0':'127.0.0.1')
