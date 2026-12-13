import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {createServer} from 'node:http'
import {once} from 'node:events'

test('encrypted archive survives a new browser context and database connection',async t=>{
 const folder=mkdtempSync(join(tmpdir(),'safeoffer-test-'))
 process.env.RAILWAY_VOLUME_MOUNT_PATH=folder
 let {archiveApi}=await import('./archive.mjs')
 const server=createServer((req,res)=>archiveApi(req,res,(status,msg)=>res.writeHead(status).end(msg)))
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const client=(storage=new Map())=>runInNewContext(readFileSync('vault.js','utf8')+';vault',{
   crypto,TextEncoder,TextDecoder,btoa,atob,AbortSignal,
   localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
   fetch:(url,opts)=>fetch('http://127.0.0.1:'+server.address().port+url,opts)
 })
 const browser=new Map(),r={score:13,original:'Private letter 原文'}
 await client(browser).change(r,false)
 assert.equal(readFileSync(join(folder,'reports.sqlite')).includes('Private letter'),false)
 archiveApi=(await import('./archive.mjs?restart')).archiveApi
 const [copy]=await client(browser).load()
 assert.deepEqual({...copy},r)
 const other=client()
 await other.change({score:99},false)
 await other.change(copy,true)
 assert.equal((await other.load()).length,1)
 assert.equal((await client(browser).load()).length,1)
 await client(browser).change(copy,true)
 assert.equal((await client(browser).load()).length,0)
})
