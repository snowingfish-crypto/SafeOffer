const disasters='https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?alertlevel=Orange%3BRed'
const advisories='https://cadataapi.state.gov/api/TravelAdvisories'
const usa='https://www.gov.uk/api/content/foreign-travel-advice/usa/safety-and-security'
const cache=new Map()
async function feed(url){
  const now=Date.now()
  if(cache.get(url)?.until>now)return cache.get(url).promise
  const promise=fetch(url,{signal:AbortSignal.timeout(20000)}).then(async r=>{
    if(!r.ok)throw Error()
    return {data:await r.json(),fetched:new Date().toISOString()}
  }).catch(e=>{cache.delete(url);throw e})
  cache.set(url,{promise,until:now+600000})
  return promise
}
export async function regional(code,get=feed){
  const [travel,hazards]=await Promise.allSettled([get(code==='USA'?usa:advisories),get(disasters)])
  const result={code}
  if(travel.status==='fulfilled'){
    const {data,fetched}=travel.value
    if(code==='USA'){
      const text=String(data.details.parts?.find(p=>p.slug==='safety-and-security')?.body||data.details.body||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
      const topics=[['犯罪',/crime|theft|robbery/i],['骚乱或示威',/protests?|demonstrations?|unrest/i],['恐怖活动',/terroris/i],['战争或武装冲突',/armed conflict|warfare/i]]
      result.areaText=text.slice(0,50000)
      result.advice={title:'美国 · 英国外交部安全指南',date:data.public_updated_at,summary:text.slice(0,300)||data.details.change_description,tags:topics.filter(([,re])=>re.test(text)).map(([name])=>name),url:usa.replace('/api/content',''),fetched}
    }else{
      const entry=data.find(a=>a.Link?.endsWith('/destination.'+code.toLowerCase()+'.html')&&a.Link.startsWith('https://travel.state.gov/'))
      if(entry){
        const plain=entry.Summary.replace(/<[^>]*>/g,' ').replace(/&nbsp;|\s+/g,' ').trim()
        const tags=[['战争或武装冲突',/armed conflict|warfare|military conflict|\bwar\b/i],['骚乱或示威',/unrest|riot|demonstration|protest/i],['犯罪',/crime|robbery|kidnapping|theft/i],['恐怖活动',/terroris/i]]
        result.areaText=plain.slice(0,50000)
        result.advice={title:entry.Title,date:entry.Updated||entry.Published,url:entry.Link,summary:plain.slice(0,320),tags:tags.filter(([,re])=>re.test(plain)).map(([name])=>name),fetched}
      }
    }
  }
  if(hazards.status==='fulfilled'){
    const {data,fetched}=hazards.value
    result.disasters={fetched,items:data.features.map(f=>f.properties).filter(p=>
      (p.iso3===code||p.affectedcountries?.some(c=>c.iso3===code))&&
      ['orange','red'].includes(p.alertlevel?.toLowerCase())&&
      Date.parse(p.datemodified)>=Date.now()-30*86400000
    ).sort((a,b)=>b.datemodified.localeCompare(a.datemodified)).slice(0,5).map(p=>[p.datemodified.slice(0,10),p.alertlevel,p.name])}
  }
  return result
}
