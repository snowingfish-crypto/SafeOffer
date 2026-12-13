import {ask} from './judgment.mjs'

// Only translate generated findings. Originals and local profile answers stay out of this step.
export async function englishReport({info,issues,checks,review,timeline,reason,place,national,localSummary,events},request=ask){
 const entries=[info,issues?.map(a=>a.slice(0,3)),checks,review?.flatMap(a=>[a.label,a.state,a.reason]),timeline,reason,place,national,localSummary,events]
 const keys=[...new Set(entries.flat(3).filter(v=>typeof v==='string'&&/[一-鿿]/.test(v)).map(v=>v.trim()))]
 if(!keys.length)return []
 try{
  const result=await request('Translate each string to English faithfully for a risk report. Preserve numbers, names, uncertainty and quotations. Return a JSON object with identical numeric keys and string values.',{...keys})
  return keys.flatMap((k,i)=>typeof result[i]==='string'&&result[i].trim()&&!/\p{Script=Han}/u.test(result[i])?[[k,result[i]]]:[])
 }catch{return []}
}
