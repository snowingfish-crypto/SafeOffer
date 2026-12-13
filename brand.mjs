const brands='microsoft google amazon apple facebook netflix paypal linkedin tesla adobe openai samsung walmart alibaba tencent harvard stanford oxford cambridge'.split(' ')
export function brandChecks(name,email){
 const hits=[]
 const domain=email?.split('@')[1]||''
 const parts=[...name.split(/[^\p{L}\d]+/u),...domain.split(/[.-]/)]
 for(const token of parts){
   const word=token.toLowerCase()
   const folded=word.normalize('NFKC').replaceAll('rn','m').replaceAll('vv','w').replace(/[0о]/g,'o').replace(/[а4]/g,'a').replace(/[е3]/g,'e').replace(/5/g,'s').replace(/р/g,'p').replace(/с/g,'c').replace(/і/g,'i')
   const brand=brands.find(b=>word!==b&&[folded.replace(/1/g,'l'),folded.replace(/1/g,'i')].includes(b))
   if(brand&&!hits.some(a=>a[1].endsWith(brand)))hits.push(['品牌仿冒','名称疑似模仿 '+brand,token+' 与 '+brand+' 字形相近，请独立核对官网和完整域名。','medium'])
 }
 return hits
}
