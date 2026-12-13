import {ask} from './judgment.mjs'
import {regional} from './region.mjs'

export async function destination(query,fetchRegion=regional,ai=ask){
 const location=await ai('从自然语言提问、出行计划或中英文地名中识别实际目的地，忽略出发地。保留用户关心的风险类型，focus 为简短中文关注点。解析中英文地名，返回 {"country":"ISO alpha-3 大写","place":"中文国家、省市名称","locality":"英文城市或省名，无则留空"}。地点模糊或不唯一时 country 留空。',query)
 if(!/^[A-Z]{3}$/.test(location.country)||typeof location.place!=='string'||!location.place)return {error:'地名不明确，请补充国家或省市。'}
 const data=await fetchRegion(location.country)
 const local=typeof location.locality==='string'?location.locality.trim():''
 const mentions=local?[...(data.areaText||'').split(/(?<=[.!?])\s+/),...(data.disasters?.items||[]).map(row=>row.join(' '))]
  .filter(s=>s.toLowerCase().includes(local.toLowerCase())).slice(0,5).map(s=>s.slice(0,600)):[]
 const result={place:location.place,local,mentions,advice:data.advice,disasters:data.disasters}
 if(data.advice||data.disasters?.items.length){
  try{
   const summary=await ai('优先回答 focus 所关注的风险，资料不支持就说明。仅概括输入的政府旅行警示和 GDACS 资料，中文。不要把全国情况归到具体城市，不补充常识、不猜测正在发生的事件。只在 mentions 提及当地时总结 local。按原顺序翻译每条灾害名称，不改变范围。返回 {"national":"全国警示重点，不超过120字","local":"当地摘要","events":["灾害名称"]}',{...result,focus:location.focus,officialText:data.areaText?.slice(0,5200)})
   if(typeof summary.national==='string'&&data.advice)result.national=summary.national
   if(mentions.length&&typeof summary.local==='string')result.localSummary=summary.local
   if(Array.isArray(summary.events)&&summary.events.length===data.disasters?.items.length&&summary.events.every(s=>typeof s==='string'))result.events=summary.events
  }catch{} // Retain source excerpts if the translation service fails.
 }
 return result
}
