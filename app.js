const modal=document.querySelector('dialog'), main=document.querySelector('main')
const icon=name=>'<i data-lucide="'+name+'"></i>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const title=(name,label,sub='')=>`<h2>${icon(name)}${label}<small>${sub}</small></h2>`
const demo={demo:true,score:82,time:'2026-12-13 01:42',info:['Golden Future HR','海外客服专员','泰国 / 边境区域','Telegram: @hr_linda88'],
 issues:[['地点','工作地点前后不一致','招聘广告写“曼谷”，Offer 附件显示“湄索周边园区”。'],['岗位','岗位职责异常','职位名为“客服”，面试沟通中多次出现“话术脚本”与“转化率考核”。'],['薪酬','薪资承诺缺乏依据','月薪 28,000 RMB，未说明底薪、绩效占比及发放条件。'],['录用标准','录用门槛过低','无相关经验、无语言要求，却承诺快速入职与包食宿。']]}
const cases=[
 ['柬埔寨客服高薪招聘案',86,['高薪诱导','出境后转岗','扣留证件'],'以“海外客服、高薪包食宿”为诱饵，招聘人员通过 Telegram 等渠道联系求职者，安排前往柬埔寨。到达后被要求从事与承诺不符的工作，并被扣留护照、限制人身自由。',['招聘岗位均为“客服”，承诺高薪。','以出境工作、包机票、包食宿为卖点快速推进入职。','岗位涉及话术、转化类工作，实际职责需要核实。','招聘与沟通主要通过 Telegram 等即时通讯工具。']],
 ['缅甸技术支持岗诈骗案',79,['免经验','包机票','边境转运'],'招聘人员以零经验技术支持岗位吸引毕业生，承诺报销机票。抵达后临时变更接送地点，要求乘车前往边境。',['录用门槛低，承诺承担差旅。','工作地点靠近边境，具体地址不明确。']],
 ['泰国电商运营 Offer 案',68,['面试草率','合同模糊','实际地点不符'],'求职者通过聊天软件完成简短面试，合同未注明办公地址。出发前，对方临时通知将从曼谷转往其他园区。',['招聘地点与最终安排不同。','工作职责不清，录用流程过快。']]]
const alerts=[['users','近14天内，相同联系方式关联 <b>17</b> 次独立查询','较上周 +183% ↗'],['mail','同一企业在 <b>3</b> 个渠道使用 <b>4</b> 种不同邮箱域名','较上月 +100% ↗'],['trending-up','同岗位薪资承诺在 8,000–30,000 RMB 间剧烈波动','薪资波动幅度 +275% ↗'],['message-square-more','<b>2</b> 名历史用户反馈：到达后与原承诺岗位不符','相关反馈累计 2 条']]
const refs=`<h3>${icon('link')}参考来源</h3><a target="_blank" rel="noreferrer" href="https://www.ic3.gov/PSA/2023/psa230522">FBI 2023 安全警示 · 虚假招聘与强迫劳动 ${icon('external-link')}</a><a target="_blank" rel="noreferrer" href="https://www.ic3.gov/PSA/2020/PSA200121">FBI 2020 安全警示 · 招聘与身份信息 ${icon('external-link')}</a>`
const reports=[], saved=new Set()
let report
function officialCaseSection(matches){
 const entries=matches.map(({source,kind,title:name,date,url,summary,tags,excerpt})=>`
  <li>
   <a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(name)}${icon('external-link')}</a>
   <small>${esc(source)} · ${esc(kind)} · ${esc(date)}</small>
   <p>${esc(summary)}</p>
   <p>与本次疑点匹配 · ${tags.map(esc).join('、')}</p>
   ${excerpt?`<blockquote lang="${source==='中国就业网'?'zh-CN':'en'}">${esc(excerpt)}</blockquote>`:'<small>本次未取到原文片段，可点击标题查看来源。</small>'}
  </li>`).join('')
 return `<article>${title('layers','相关官方案例与预警')}
  ${entries?`<ul class="official-cases">${entries}</ul><small>相似手法仅供参考，未用于评分或核实招聘方身份。</small>`:'<p>在当前官方来源中未匹配到相关案例。</p>'}</article>`
}
function verification(r){
 if(!r.company)return ''
 const {status,records=[]}=r.company
 return `<article id="company">${title('building-2','公司联网核验')}<b>${esc(status)}</b>
 ${records.map(v=>`<a target="_blank" rel="noreferrer" href="https://search.gleif.org/#/record/${encodeURIComponent(v.id)}">${esc(v.name)} · ${esc(v.country)} · ${esc(v.status)} · ${v.exact?'同名':'近似'} ${icon('external-link')}</a>`).join('')}
 <p><small>GLEIF 仅覆盖具有法律实体识别码的机构。查不到不能说明公司不存在，同名记录也不能证明招聘方身份。</small></p></article>
 <article id="writing">${title('spell-check','称呼与语言检查')}
 ${r.review.map(v=>`<p><b>${esc(v.label)} · ${esc(v.state)}</b><br>${esc(v.reason)}</p>`).join('')}</article>`
}
function show(r){
 document.body.className=''
 scrollTo(0,0)
 report=r
 modal.close()
 const {score,info,issues,demo:sample}=r
 const level=score>=60?'高风险':score>=30?'中风险':'低风险'
 const metrics=sample?[['layers','案例匹配','86%'],['shield-check','信息核验','78%'],['users','群体异常','91%']]:['high','medium','low'].map((s,i)=>[['triangle-alert','search','info'][i],['高危信号','实质矛盾','一般疑点'][i],issues.filter(a=>a[3]===s).length+' 项'])
 main.innerHTML=`<div class="hero">${icon('file-text')}<div><h1>求职风险评估报告</h1>${sample?'示例报告 · 案例、评分与群体数据均为模拟':'DeepSeek 文本分析 · 未联网核实企业身份'}</div><button class="primary" onclick="start()">${icon('plus')}新建核验</button></div>
 <div class="grid"><article class="summary" style="--tone:${score>=60?'#df3020':score>=30?'#c36a02':'#00816a'}">
 <div class="ring" style="--score:${score}%"><div><strong>${score}</strong>/100<span>${level}</span></div></div>
 <div class="grow"><h2>综合风险分<button aria-label="评分说明" onclick="explain()">${icon('info')}</button></h2>
 <div class="warning">${icon('triangle-alert')}${score>=60?'建议暂停赴约、进一步核实企业与联系人身份':score>=30?'请先核实以下疑点，再决定是否接受录用':'文本风险较低，仍需独立核实招聘方身份'}</div>
 <div class="metrics">${metrics.map(([i,t,v])=>`<div>${icon(i)}${t}<strong>${v}</strong></div>`).join('')}</div></div></article>
 <article class="facts">${title('briefcase-business','本次核验对象')}${[...info,r.time].map((v,i)=>`<div>${['公司名称','招聘岗位','工作地点','联系方式','提交时间'][i]}<span>${['','',icon('map-pin'),icon('send'),icon('calendar')][i]}${esc(v)}</span></div>`).join('')}</article>
 <div class="stack">
 ${r.sender?`<article class="sender">${title('mail','发件人邮箱')}<b>${esc(r.sender.email||'未识别')}</b> · ${esc(r.sender.status)}${r.sender.free?'（一般疑点 +6 分）':''}</article>`:''}
 ${sample?`<article>${title('layers','相似诈骗案例','3 个模拟案例 · 点击查看对比')}
 <div class="row head"><span>#</span><span>案例名称</span><span>相似度</span><span>关键特征</span></div>
 ${cases.map(([name,num,tags],i)=>`<button class="row" onclick="detail(${i},true)"><em>${i+1}</em><b>${name}</b><strong>${num}%</strong><span>${tags.map(t=>'<label>'+t+'</label>').join('')}</span><span>查看案例 ›</span></button>`).join('')}</article>`:officialCaseSection(r.officialCases??[])}
 <article>${title('search','关键核验发现','发现 '+issues.length+' 项疑点')}
 ${issues.map(([tag,t,v],i)=>`<div class="finding"><span>${icon(['map-pin','briefcase-business','coins','users'][i]||'flag')}${esc(tag)}</span>${icon('triangle-alert')}<div><b>${esc(t)}：</b>${esc(v)}</div></div>`).join('')||'未识别明显风险，仍需核实原始资料。'}</article>
 <article>${title('network','群体异常警报',sample?'模拟群体情报 · 发现 4 项异常信号':'暂无数据')}
 ${sample?`<div class="alerts">${alerts.map(([i,v,t])=>`<div>${icon(i)}<div>${v}</div><small>${icon('chart-no-axes-column-increasing')}${t}</small></div>`).join('')}</div>`:'暂无群体举报数据。本次评分仅基于提交文本。'}</article></div>
 <div class="stack">${verification(r)}<article id="detail"></article>
 <footer><button onclick="start()">${icon('search')}继续核验</button><button onclick="window.print()">${icon('download')}导出报告</button><button onclick="share()">${icon('share-2')}分享给家人</button><button class="primary" onclick="archive()">${icon('folder')}${saved.has(r)?'移出安全档案':'加入安全档案'}</button></footer></div></div>`
 if(sample)detail(0)
 else document.querySelector('#detail').innerHTML=title('clipboard-check','下一步核验建议')+'<ul>'+r.checks.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+(r.tips?.length?'<hr><h3>结合你的求职画像</h3><ul>'+r.tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+refs
 lucide.createIcons()
}
function detail(i,jump=false){
 const [name,n,,desc,points]=cases[i]
 document.querySelectorAll('button.row').forEach((b,j)=>b.classList.toggle('selected',i===j))
 const box=document.querySelector('#detail')
 box.innerHTML=title('file-text','案例详情')+`<h2>${name}<label>相似度 ${n}%</label></h2><h3>${icon('file-text')}案例简介</h3>${desc}<hr><h3>${icon('target')}相似点（与本次招聘信息对比）</h3><ul>${points.map(p=>'<li>'+p+'</li>').join('')}</ul><hr>${refs}<small>模拟情境，仅供演示。链接为相关风险预警。</small>`
 lucide.createIcons()
 if(jump&&innerWidth<980)box.scrollIntoView({behavior:'smooth'})
}
function popup(name,html){
 modal.querySelector('section').innerHTML='<h2>'+name+'</h2>'+html
 if(!modal.open)modal.showModal()
}
function explain(){popup('评分说明',report.demo?'当前为设计示例，分数与百分比均为模拟。':'高危信号每项 60 分，实质矛盾 18 分，一般疑点 6 分，上限 100 分。30 分起中风险，60 分起高风险。分数不代表诈骗概率。')}
function notice(){popup('本地会话','历史记录和安全档案仅在当前页面保留，刷新后清空。请及时导出需要的报告。')}
function archive(){saved.has(report)?saved.delete(report):saved.add(report);show(report)}
function records(archive){
 const list=archive?[...saved]:reports
 popup(archive?'安全档案':'历史记录',(list.map((r,i)=>`<button class="record" data-id="${i}">${esc(r.info[0])} · ${r.score} 分 · ${r.time}</button>`).join('')||'暂无记录')+'<p>仅本次会话有效，刷新即清空。</p>')
 modal.querySelectorAll('.record').forEach(b=>b.onclick=()=>show(list[b.dataset.id]))
}
async function share(){
 const text=(report.demo?'【模拟示例】':'')+'SafeOffer 求职核验 · '+report.score+'/100\n'+report.issues.map(a=>a[1]).join('、')+'\n请一起核实招聘方身份。'
 try{await navigator.clipboard.writeText(text);popup('分享摘要已复制','请确认内容后粘贴给家人。<p>'+esc(text)+'</p>')}catch{popup('请复制分享摘要',esc(text))}
}
const topics=[
 ['building-2','公司联网核验','在 GLEIF 查询法律实体名称和登记地区。未收录或仅同名都需要进一步核实。'],
 ['spell-check','称呼和行文','检查正式录用信中含糊的称呼、未替换的姓名、明显不正式的措辞和反复出现的语法错误。'],
 ['mail','发件人身份','识别邮件头里的发件地址，提示常见免费邮箱及疑似仿冒域名。'],
 ['calendar-days','时间与面试流程','核对申请截止日、入职日期，以及“免面试”和面试安排是否冲突。'],
 ['map-pin','地点与职责','对比远程办公、到岗地点、临时出境要求和实际工作内容。'],
 ['calculator','薪资与工时','对照时薪、每周工时和承诺年薪，找出金额换算疑点。'],
 ['wallet','入职费用','检查押金、培训贷款、指定采购和礼品卡付款要求。'],
 ['fingerprint','个人资料','区分防骗提醒与实际索取身份证件、银行卡或账户权限的请求。'],
 ['book-open','官方案例与预警','根据发现的疑点匹配公开材料，提供摘要及原文链接，供你独立核对。']
]
document.querySelector('#topics').innerHTML=topics.map(([i,t,d])=>`<div>${icon(i)}<div><b>${t}</b><br>${d}</div></div>`).join('')
const questions=[
 ['年龄段','未满 18 岁','18–24 岁','25–34 岁','35–44 岁','45–54 岁','55 岁及以上'],
 ['性别','女','男','非二元'],
 ['最高学历','初中及以下','高中 / 中专','大专','本科','硕士','博士'],
 ['所在国家或地区','中国大陆','中国香港','中国澳门','中国台湾','美国','加拿大','英国','澳大利亚','新加坡','日本','韩国','印度','马来西亚','泰国','德国','法国'],
 ['求职阶段','在校实习','应届求职','在职跳槽','待业求职','自由职业'],
 ['工作安排','本地工作','远程工作','异地搬迁','跨境工作','尚未确定']
]
const form=document.querySelector('#analysis')
const profile=document.querySelector('#profile')
profile.innerHTML=questions.map(([label,...options],i)=>`<div><label for="q${i}">${label}</label>
 <select id="q${i}">${['不愿透露',...options,'其他'].map(s=>'<option>'+s+'</option>').join('')}</select>
 <input hidden disabled maxlength="60" required pattern=".*\\S.*" aria-label="其他${label}" placeholder="请填写${label}"></div>`).join('')
const choices=[...profile.querySelectorAll('select')]
for(const select of choices)select.onchange=()=>{
 const custom=select.nextElementSibling
 custom.disabled=custom.hidden=select.value!=='其他'
 if(!custom.hidden)custom.focus()
 else custom.value=''
}
function personalTips(){
 const [age,,education,country,stage,work]=choices.map(s=>s.value==='其他'?s.nextElementSibling.value.trim():s.value)
 const tips=[]
 if(age==='未满 18 岁')tips.push('签约或赴约前，请让监护人一起核对岗位和用工要求。')
 if(education!=='不愿透露')tips.push('对照招聘公告确认学历要求及验证渠道，询问是否需要付费认证。')
 if(country!=='不愿透露')tips.push('从你所在的'+country+'出发，核对签约主体与实际用工地点，确认适用的工作许可要求。')
 if(['在校实习','应届求职'].includes(stage))tips.push('请学校就业中心协助核实招聘方，尤其留意收费内推和培训贷款。')
 if(work==='远程工作')tips.push('确认设备由谁提供，警惕先垫付采购款再报销的安排。')
 if(['跨境工作','异地搬迁'].includes(work))tips.push('出发前取得书面办公地址，确认行程安排、住宿和证件保管方式。')
 return tips
}
const email=form.querySelector('#email'),field=form.querySelector('textarea'),statusBox=form.querySelector('[role=status]')
const controls=form.querySelector('fieldset'),back=document.querySelector('#back')
function busy(on){controls.disabled=back.disabled=on}
function start(){
 document.body.className='editing'
 lucide.createIcons()
 scrollTo(0,0)
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(!field.value.trim()){statusBox.textContent='请输入招聘信息';field.focus();return}
 if(field.value.length>12000){statusBox.textContent='请将原文精简至 12000 字以内';return}
 busy(true)
 statusBox.textContent='DeepSeek 正在分析，请稍候…'
 try{
   const res=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:field.value,email:email.value,lookup:form.querySelector("#lookup").checked})})
   if(!res.ok)throw Error(await res.text())
   const data=await res.json()
   data.tips=personalTips()
   data.time=new Date().toLocaleString('zh-CN',{hour12:false})
   reports.unshift(data)
   field.value=email.value=statusBox.textContent=''
   show(data)
 }catch(e){statusBox.textContent=e.message}finally{busy(false)}
}
function home(){
 document.body.className='home'
 lucide.createIcons()
 scrollTo(0,0)
}
document.querySelector('#pdf').onchange=async function(){
 const file=this.files[0]
 if(!file)return
 this.value=''
 const status=statusBox
 if(file.size>10485760){status.textContent='请选择小于 10 MB 的 PDF';return}
 busy(true)
 status.textContent='正在本机读取 PDF…'
 let task
 try{
   const pdf=await import('/pdf.mjs')
   pdf.GlobalWorkerOptions.workerSrc='/pdf.worker.mjs'
   task=pdf.getDocument({data:await file.arrayBuffer(),cMapUrl:'/cmaps/',cMapPacked:true,isEvalSupported:false})
   const doc=await task.promise
   if(doc.numPages>30){status.textContent='超过 30 页，请手动粘贴相关内容';return}
   const pages=[]
   for(let i=1;i<=doc.numPages;i++){
     const page=await doc.getPage(i)
     const {items}=await page.getTextContent()
     pages.push(items.map(t=>t.str+(t.hasEOL?'\n':'')).join(''))
   }
   const extracted=pages.join('\n').trim()
   if(!extracted){status.textContent='扫描件请手动粘贴文字。';return}
   field.value=[field.value,extracted].filter(Boolean).join('\n')
   status.textContent=field.value?'已提取 '+field.value.length+' 字，请检查原文和发件人后提交。':'未提取到文字，扫描件请手动粘贴。'
 }catch{status.textContent='PDF 无法读取，请使用未加密的文字版 PDF 或直接粘贴。'}
 finally{busy(false);await task?.destroy()}
}
home()
