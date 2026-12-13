// The server gets a derived access token and encrypted snapshots, never the browser key.
const vault=(()=>{
 const encode=s=>new TextEncoder().encode(s)
 const bytes=n=>crypto.getRandomValues(new Uint8Array(n))
 const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')
 const storageKey='safeoffer-vault-v1'
 async function credentials(create){
   let secret=localStorage.getItem(storageKey)
   if(!secret&&!create)return null
   if(!secret){
     secret=hex(bytes(32))
     localStorage.setItem(storageKey,secret)
   }
   const raw=new Uint8Array(secret.match(/../g).map(h=>parseInt(h,16)))
   const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
   const token=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)))
   return {key,token}
 }
 async function request(token,data){
   const response=await fetch('/archive',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data),signal:data.action==='list'?AbortSignal.timeout(15000):undefined})
   if(!response.ok)throw Error(String(response.status))
   return response.json()
 }
 async function load(){
   const auth=await credentials(false)
   if(!auth)return []
   const rows=await request(auth.token,{action:'list'})
   return Promise.all(rows.map(async({id,payload})=>{
     const raw=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:encode(id)},auth.key,raw.slice(12))
     return {...JSON.parse(new TextDecoder().decode(plain)),archiveId:id}
   }))
 }
 async function change(r,remove){
   const {key,token}=await credentials(!remove)
   const id=r.archiveId||crypto.randomUUID()
   if(remove)return request(token,{action:'remove',id})
   const iv=bytes(12)
   const buffer=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(id)},key,encode(JSON.stringify(r)))
   const payload=btoa(Array.from([...iv,...new Uint8Array(buffer)],n=>String.fromCharCode(n)).join(''))
   await request(token,{action:'save',id,payload})
   r.archiveId=id
 }
 return {load,change}
})()
