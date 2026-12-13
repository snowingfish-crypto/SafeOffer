import {destination} from './destination.mjs'
import {analyze} from './analyze.mjs'
import {lookupCompany} from './verification.mjs'
import http from 'node:http'
import {checkSender} from './sender.mjs'
import {readFile} from 'node:fs/promises'
import {findOfficialCases,caseCount} from './case-sources.mjs'

const files = new Map([['/','index.html'],['/style.css','style.css'],['/app.js','app.js'],['/icons.js','node_modules/lucide/dist/umd/lucide.min.js']])
files.set('/logic.mjs','logic.mjs')
files.set('/pdf.mjs','node_modules/pdfjs-dist/build/pdf.min.mjs')
files.set('/pdf.worker.mjs','node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  const fail=(code,msg)=>res.writeHead(code,{'Content-Type':'text/plain;charset=utf-8'}).end(msg)
  try{
    if(req.method==='GET'&&/^\/cmaps\/[\w-]+\.bcmap$/.test(req.url)){
      return res.end(await readFile(new URL('node_modules/pdfjs-dist'+req.url,import.meta.url)))
    }
    if(req.method==='GET'&&req.url==='/examples'){
      const examples=JSON.parse(await readFile(new URL('./examples.json',import.meta.url),'utf8'))
      for(const r of examples){
        r.caseCount=caseCount()
        r.officialCases=await findOfficialCases(r.issues,async()=>({ok:false}))
      }
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(examples))
    }
    if(req.method==='GET'&&files.has(req.url)){
      const file=files.get(req.url)
      const data=await readFile(new URL(file,import.meta.url))
      res.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','mjs':'text/javascript','css':'text/css'})[file.split('.').pop()]+';charset=utf-8'})
      return res.end(data)
    }
    if(req.method!=='POST'||!['/analyze','/destination'].includes(req.url))return fail(404,'Not found')
    if(!['http://127.0.0.1:3180','http://localhost:3180'].includes(req.headers.origin)||req.headers['content-type']!=='application/json')return fail(403,'请通过本机页面提交')
    let body=''
    req.setEncoding('utf8')
    for await(const chunk of req){body+=chunk;if(body.length>60000)return fail(413,'文本过长')}
    if(req.url==='/destination'){
      const {query}=JSON.parse(body)
      if(typeof query!=='string'||!query.trim()||query.length>100)return fail(400,'请输入地名')
      const result=await destination(query.trim())
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(result))
    }
    const {input,email,lookup=true,mode}=JSON.parse(body)
    if(typeof input!=='string'||!input.trim()||input.length>12000)return fail(400,'请输入 1–12000 字')
    if(!process.env.DEEPSEEK_API_KEY)return fail(503,'请在 .env 配置 DEEPSEEK_API_KEY 并重启')
    const sender=checkSender(input,email)
    if(!sender)return fail(400,'请检查发件人邮箱格式')
    const result=await analyze(input,sender,mode==='study'?'study':'job')
    res.writeHead(200,{'Content-Type':'application/x-ndjson'})
    res.write(JSON.stringify({stage:2})+'\n')
    const [officialCases,company]=await Promise.all([
      findOfficialCases(result.issues),lookupCompany(result.info[0],input,lookup===true)
    ])
    Object.assign(result,{officialCases,company,caseCount:caseCount()})
    res.end(JSON.stringify(result)+'\n')
  }catch(e){
    if(res.headersSent)return res.end(JSON.stringify({error:"资料查询失败，请重试"})+"\n")
    fail(502,({'401':'密钥无效','402':'余额不足','429':'请求过于频繁'})[e.message]||'分析失败，请检查网络或稍后重试')
  }
}).listen(3180,'127.0.0.1',()=>console.log('http://127.0.0.1:3180'))
