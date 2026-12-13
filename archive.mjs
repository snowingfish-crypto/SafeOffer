import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

// Never acknowledge a durable write on Railway's ephemeral filesystem.
const directory=process.env.RAILWAY_VOLUME_MOUNT_PATH ||
  (process.env.RAILWAY_ENVIRONMENT_ID||process.env.RAILWAY_PUBLIC_DOMAIN||process.env.RENDER==='true' ? null : '.')
let db
const rate=new Map()
export async function archiveApi(req,res,fail){
  if(!directory)return fail(503,'Storage unavailable')
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1]
  if(!token)return fail(401,'Unauthorized')
  const owner=createHash('sha256').update(token).digest('hex')
  const now=Date.now()
  for(const [key,v] of rate)if(v.until<now)rate.delete(key)
  const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1)
  const counter=rate.get(ip)||{n:0,until:now+60000}
  rate.set(ip,counter)
  if(++counter.n>60)return fail(429,'Slow down')
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){
    body+=chunk
    if(body.length>262144)return fail(413,'Too large')
  }
  let data
  try{data=JSON.parse(body)}catch{return fail(400,'Invalid JSON')}
  const {action,id,payload}=data||{}
  if(!db){
    const connection=new DatabaseSync(join(directory,'reports.sqlite'))
    connection.exec('CREATE TABLE IF NOT EXISTS reports(owner TEXT, id TEXT, payload TEXT NOT NULL, PRIMARY KEY(owner,id))')
    db=connection
  }
  const send=value=>res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(value))
  if(action==='list')return send(db.prepare('SELECT id,payload FROM reports WHERE owner=? ORDER BY rowid DESC').all(owner))
  if(typeof id!=='string'||!/^[-a-f0-9]{36}$/.test(id))return fail(400,'Invalid id')
  if(action==='remove')db.prepare('DELETE FROM reports WHERE owner=? AND id=?').run(owner,id)
  else if(action==='save'&&typeof payload==='string'&&/^[A-Za-z0-9+/]{38,}={0,2}$/.test(payload)){
    if(db.prepare('SELECT count(*) n FROM reports WHERE owner=?').get(owner).n>=200)return fail(409,'Archive full')
    db.prepare('INSERT OR REPLACE INTO reports VALUES (?,?,?)').run(owner,id,payload)
  }else return fail(400,'Invalid action')
  send({ok:true})
}
