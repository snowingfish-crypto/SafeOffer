const toggle=document.querySelector('#language')
const originals=new WeakMap()
const isEnglish=()=>document.documentElement.lang==='en'
const extra=new Map()
function addTranslations(pairs){
 for(const [key,value] of pairs||[])if(!han.test(value))extra.set(key,value)
}
const han=/\p{Script=Han}/u
Object.assign(english,{
 '分析你的 Offer':'Analyse your job offer',
 '加入安全档案':'Save report','移出安全档案':'Remove saved report','相似点':'Overlap','切换示例 ›':'Switch example ›',
 '仅历史案件中标记的特征':'Features unique to the historical case','辅助信号':'Supporting signal',
 '起诉书第 7 页':'Indictment, page 7','祁阳市政府':'Qiyang Municipal Government','祁阳融媒体中心':'Qiyang Media Center',
 '你的 Offer':'Is your offer ','安全吗？':'safe?','避开陷阱，离梦想更近一步。':'One step closer to your dreams—trap-free.',
 'English / 中文':'Switch language','匹配':'Matches','结合场景':'With context','核对警示原文 ↗':'Read the original advisory ↗',
 '未提供邮箱/电话':'No email or phone provided','信件标注':'Letter marked','核对警示原文':'Read the original advisory',
 '历史记录仅在本页保留。加入安全档案后，报告和原文会加密存到服务器。密钥仅存于此浏览器，清除网站数据后无法恢复。请勿在公用设备保存。':'History lasts until you reload. Saving encrypts the report and original text on this device and stores them on the server. Only this browser holds the key. Clearing site data permanently removes access. Avoid saving on shared devices.',
 '确定从服务器删除这份报告？':'Delete this report from the server?',
 '服务器尚未挂载持久存储，请先导出报告。':'Persistent storage is unavailable. Export the report before leaving.',
 '已达到 200 份上限，请先移出一份报告。':'You have 200 saved reports. Remove one to save another.',
 '未能更新档案，请检查网络和浏览器存储后重试。':'Could not update saved reports. Check your connection and browser storage.',
 '无法读取档案，请检查网络和浏览器存储后重试。':'Could not load saved reports. Check your connection and browser storage.',
 '分析服务尚未配置':'Analysis is not configured yet.','密钥无效':'Invalid API key.','余额不足':'Insufficient API credit.',
 '无法确认提交来源，请在浏览器中重新打开 SafeOffer 后重试':'Reopen SafeOffer in your browser and try again.',
 '提交格式应为 JSON':'Please submit JSON.','请输入 1–12000 字':'Enter 1–12,000 characters.',
 '查询过于频繁，请一分钟后再试':'Too many requests. Try again in one minute.',
 '资料查询失败，请重试':'Lookup failed. Please retry.','分析失败，请检查网络或稍后重试':'Analysis failed. Check your connection or retry later.',
 '请检查发件人邮箱格式':'Check the sender email address.','请求过于频繁':'Too many requests.','报告传输中断，请重试':'Report transfer interrupted. Please retry.',
 '回到首页':'Home','最近核验':'Last check','求职风险评估报告':'Job offer risk report','大学录取风险评估报告':'Admission risk report',
 '安全档案':'Saved','风险核验':'Check','历史记录':'History','新建核验':'New check','高危信号':'High','中等影响':'Medium','一般疑点':'Low',
 '权重':'Weight','项':'','分':'pts','发现':'Found','项疑点':'flags','示例':'Example','起':'cases','历史库共':'Library','起 · 匹配':'cases · Matches',
 '相似点 ·':'Overlap ·','请和我一起核实发件方身份。':'Please help me verify the sender.',
 '申请人称呼':'Applicant greeting','其他':'Other','请填写':'Enter','· 切换示例 ›':'· Switch example ›'
})
const terms=Object.keys(english).filter(k=>/[\u3400-\u9fff]/.test(k)).sort((a,b)=>b.length-a.length)
const phrase=new RegExp(terms.map(k=>k.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')).join('|'),'g')
function translate(raw){
 const translated=translateParts(raw)
 return han.test(translated)?'English translation unavailable.':translated
}
function translateParts(raw){
 const key=raw.trim()
 if(!key||!han.test(key))return raw
 if(/^历史库共 \d+ 起 · 匹配 \d+ 起$/.test(key))return key.replace(/^历史库共 (\d+) 起 · 匹配 (\d+) 起$/,'Library: $1 cases · Matches: $2')
 if(/^基础判断 \d+ 分 · 结合场景 \d+ 分$/.test(key))return key.replace(/^基础判断 (\d+) 分 · 结合场景 (\d+) 分$/,'Baseline: $1 pts · With context: $2 pts')
 if(Object.hasOwn(english,key))return english[key]
 if(extra.has(key))return extra.get(key)
 if(key.startsWith('— '))return ' — '+translate(key.slice(2))
 if(key.startsWith('· '))return ' · '+translate(key.slice(2))
 if(key.endsWith('：'))return translate(key.slice(0,-1))+': '
 if(key.includes(' · '))return key.split(' · ').map(translate).join(' · ')
 const expanded=key.replace(phrase,k=>' '+english[k]+' ').replace(/\s+/g,' ').trim()
 if(!han.test(expanded))return expanded.replaceAll('、',', ').replaceAll('；','; ').replaceAll('（',' (').replaceAll('）',')').replace(/\s+([,;)])/g,'$1').replace(/\(\s+/g,'(').replace(/\s+/g,' ')
 const parts=key.split(/( · | — |、|；|：|（|）)/)
 if(parts.length>1)return parts.map(t=>({' · ':' · ',' — ':' — ','、':', ','；':'; ','：':': ','（':' (','）':')'})[t]??translate(t)).join('')
 return expanded
}
function localize(root){
 const en=isEnglish()
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 do{
  const node=walker.currentNode
  if(node.nodeType===3){
   if(node.parentElement?.closest('textarea,script,svg,style'))continue
   const original=originals.get(node)??node.data
   if(!han.test(original))continue
   originals.set(node,original)
   node.data=!en?original:node.parentElement?.closest('pre')?'Switch to Chinese (ZH) to read the original text.':translate(original)
  }else if(node.nodeType===1){
   if(node.matches('.region input')&&node.value===node.defaultValue&&han.test(node.defaultValue)&&en){
    const value=translate(node.defaultValue)
    node.value=value.includes('translation unavailable')?'':value
    originals.set(node,node.value)
   }else if(!en&&node.matches('.region input')&&node.value===originals.get(node))node.value=node.defaultValue
   for(const name of ['placeholder','aria-label','title']){
    const attr=node.getAttributeNode(name)
    if(!attr)continue
    if(han.test(attr.value))originals.set(attr,attr.value)
    const original=originals.get(attr)
    if(original){const value=en?translate(original):original;if(value!==attr.value)attr.value=value}
   }
  }
 }while(walker.nextNode())
}
function switchLanguage(lang=isEnglish()?'zh-CN':'en'){
 document.documentElement.lang=lang
 toggle.textContent=isEnglish()?'EN / ZH':'ZH / EN'
 localize(document)
 try{localStorage.setItem('safeoffer-lang',lang)}catch{}
}
new MutationObserver(changes=>{
 if(!isEnglish())return
 for(const c of changes){
  if(c.type==='attributes'&&han.test(c.target.getAttribute(c.attributeName)))localize(c.target)
  for(const node of c.addedNodes)if(node.isConnected)localize(node)
 }
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})
let initial='zh-CN'
try{if(localStorage.getItem('safeoffer-lang')==='en')initial='en'}catch{}
switchLanguage(initial)
