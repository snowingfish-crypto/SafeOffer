const categories=['求职者称呼','行文正式程度','语法与拼写']
const normalize=s=>s.normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase()

export function reviewWriting(input,writing,issues){
  const review=[]
  for(const [i,label] of categories.entries()){
    const row=writing?.[i]
    const [state,quote,why]=Array.isArray(row)?row:[]
    const valid=typeof quote==='string'&&typeof why==='string'&&why.trim()&&
      ['正常','疑点','无法判断'].includes(state)&&
      (state!=='疑点'||(quote.trim()&&normalize(input).includes(normalize(quote))))
    const reason=valid?why:'没有足够的原文依据'
    review.push({label,state:valid?state:'无法判断',reason})
    if(valid&&state==='疑点')issues.push([label,label+'存在疑点','“'+quote+'” — '+why,'low'])
  }
  return review
}

export async function lookupCompany(name,input,enabled,request=fetch){
  const company=name.trim()
  if(!enabled)return {status:'已关闭联网查询'}
  if(company.length<2||company.length>100||/未提供|未知|不详|不明确|未说明|未提及|^(unknown|n\/a|none|null)$|[@\r\n:/]|\d{7}/i.test(company)||
    !normalize(input).includes(normalize(company)))return {status:'未识别到可查询的原文公司名'}
  const url=new URL('https://api.gleif.org/api/v1/lei-records')
  url.search=new URLSearchParams({'filter[entity.legalName]':company,'page[size]':'10'})
  try{
    const r=await request(url,{signal:AbortSignal.timeout(15000),redirect:'error'})
    if(!r.ok)throw Error()
    const {data}=await r.json()
    const records=data.map(({id,attributes:{entity}})=>({
      id,name:entity.legalName.name,country:entity.legalAddress?.country||'未提供',
      status:entity.status||'未知',exact:normalize(entity.legalName.name)===normalize(company)
    })).filter(x=>/^[A-Z0-9]{20}$/.test(x.id)).sort((a,b)=>Number(b.exact)-Number(a.exact)).slice(0,3)
    return {status:records.some(r=>r.exact)?'查到同名法律实体':records.length?'仅查到近似名称':'未查到匹配记录',records}
  }catch{return {status:'查询失败或超时，请稍后重试'}}
}

