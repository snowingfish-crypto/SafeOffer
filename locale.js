const toggle=document.querySelector('#language')
const originals=new WeakMap()
const isEnglish=()=>document.documentElement.lang==='en'
const extra=new Map()
function addTranslations(pairs){
 for(const [key,value] of pairs||[])extra.set(key,value)
}
Object.assign(english,{
 '回到首页':'Home','最近核验':'Last check','求职风险评估报告':'Job offer risk report','大学录取风险评估报告':'Admission risk report',
 '安全档案':'Saved','风险核验':'Check','历史记录':'History','新建核验':'New check','高危信号':'High','中等影响':'Medium','一般疑点':'Low',
 '权重':'Weight','项':'','分':'pts','发现':'Found','项疑点':'flags','示例':'Example','起':'cases','历史库共':'Library','起 · 匹配':'cases · Matches',
 '相似点 ·':'Overlap ·','请和我一起核实发件方身份。':'Please help me verify the sender.',
 '申请人称呼':'Applicant greeting','其他':'Other','请填写':'Enter','· 切换示例 ›':'· Switch example ›'
})
const terms=Object.keys(english).filter(k=>/[\u3400-\u9fff]/.test(k)).sort((a,b)=>b.length-a.length)
const phrase=new RegExp(terms.map(k=>k.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')).join('|'),'g')
function translate(raw){
 const key=raw.trim()
 if(!key||!/[一-鿿]/.test(key))return raw
 if(extra.has(key))return extra.get(key)
 if(Object.hasOwn(english,key))return english[key]
 const parts=key.split(/( · | — |、|；|：|（|）)/)
 if(parts.length>1)return parts.map(t=>({' · ':' · ',' — ':' — ','、':', ','；':'; ','：':': ','（':' (','）':')'})[t]??translate(t)).join('')
 return key.replace(phrase,k=>' '+english[k]+' ').replace(/\s+/g,' ').trim()
}
function localize(root){
 const en=isEnglish()
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 do{
  const node=walker.currentNode
  if(node.nodeType===3){
   if(node.parentElement?.closest('pre,textarea,script,svg,style'))continue
   const original=originals.get(node)??node.data
   if(!/[一-鿿]/.test(original))continue
   originals.set(node,original)
   node.data=en?translate(original):original
  }else if(node.nodeType===1){
   for(const name of ['placeholder','aria-label']){
    const attr=node.getAttributeNode(name)
    if(!attr)continue
    if(/[一-鿿]/.test(attr.value))originals.set(attr,attr.value)
    const original=originals.get(attr)
    if(original){const value=en?translate(original):original;if(value!==attr.value)attr.value=value}
   }
  }
 }while(walker.nextNode())
}
function switchLanguage(lang=isEnglish()?'zh-CN':'en'){
 document.documentElement.lang=lang
 toggle.textContent=isEnglish()?'EN / 中文':'ZH / EN'
 localize(document)
 try{localStorage.setItem('safeoffer-lang',lang)}catch{}
}
new MutationObserver(changes=>{
 if(!isEnglish())return
 for(const c of changes){
  if(c.type==='attributes'&&/[一-鿿]/.test(c.target.placeholder))localize(c.target)
  for(const node of c.addedNodes)if(node.isConnected)localize(node)
 }
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['placeholder']})
let initial='zh-CN'
try{if(localStorage.getItem('safeoffer-lang')==='en')initial='en'}catch{}
switchLanguage(initial)
