const modal=document.querySelector('dialog'), main=document.querySelector('main')
const icon=name=>'<i data-lucide="'+name+'"></i>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const title=(name,label,sub='')=>`<h2>${icon(name)}${label}<small>${sub}</small></h2>`
const refs=`<h3>${icon('link')}参考来源</h3><a target="_blank" rel="noreferrer" href="https://www.ic3.gov/PSA/2023/psa230522">FBI 2023 安全警示 · 虚假招聘与强迫劳动 ${icon('external-link')}</a><a target="_blank" rel="noreferrer" href="https://www.ic3.gov/PSA/2020/PSA200121">FBI 2020 安全警示 · 招聘与身份信息 ${icon('external-link')}</a>`
const reports=[], saved=new Set()
let report
function similarity(m){
 return Number.isFinite(m.similarity)&&m.similarity>=0&&m.similarity<=100?m.similarity+'%':'—'
}
function officialCaseSection(matches,count){
 const rows=matches.map((m,i)=>`<tr><td>${i+1}</td><th scope="row">${esc(m.title)}</th><td><strong>${similarity(m)}</strong></td>
 <td>${m.tags.slice(0,3).map(t=>'<span>'+esc(t)+'</span>').join('')}</td>
 <td><button onclick="caseDetail(${i})" aria-label="查看案例 ${esc(m.title)}">查看案例 ›</button></td></tr>`).join('')
 return `<article class="history">${title('layers','相似诈骗案例','历史库共 '+count+' 起 · 匹配 '+matches.length+' 起')}
 ${rows?'<div><table><thead><tr><th>#</th><th>案例名称</th><th>相似度</th><th>关键特征</th><th>详情</th></tr></thead><tbody>'+rows+'</tbody></table></div><small>相似度按风险特征重合度计算，不代表诈骗概率。</small>':'当前案件库没有足够相似的记录，仍需独立核实。'}</article>`
}
function caseDetail(i){
 const m=report.officialCases[i]
 popup(esc(m.title),`<small>${esc(m.source)} · ${esc(m.date)}</small><h3>案件经过</h3><p>${esc(m.summary)}</p>
 <h3>相似点 · ${similarity(m)}</h3><ul>${m.tags.map((tag,k)=>'<li><b>'+esc(tag)+'</b> — '+esc(m.evidence?.[k]??"—")+'</li>').join('')}</ul>
 ${m.other?.length?'<p>仅历史案件中标记的特征：'+m.other.map(esc).join('、')+'</p>':''}
 <small>核心手法权重 3，背景特征权重 1。两倍共有权重除以两边特征总权重，四舍五入到百分比。案例名为简述。</small>
 <a target="_blank" rel="noreferrer" href="${esc(m.url)}">查看官方原文 ↗</a>`)
}
function verification(r){
 if(!r.company)return ''
 const {status,records=[]}=r.company
 return `${r.mode==="study"?'':`<article id="company">${title('building-2','机构联网核验')}<b>${esc(status)}</b>
 ${records.map(v=>`<a target="_blank" rel="noreferrer" href="https://search.gleif.org/#/record/${encodeURIComponent(v.id)}">${esc(v.name)} · ${esc(v.country)} · ${esc(v.status)} · ${v.exact?'同名':'近似'} ${icon('external-link')}</a>`).join('')}
 <p><small>GLEIF 仅覆盖具有法律实体识别码的机构。查不到不能说明公司不存在，同名记录也不能证明发件方身份。</small></p></article>`}
 <article id="writing">${title('spell-check','称呼与语言检查')}
 ${r.review.map(v=>`<p><b>${esc(v.label)} · ${esc(v.state)}</b><br>${esc(v.reason)}</p>`).join('')}</article>`
}
function archiveSection(r){
 const a=r.archiveReview
 if(!a)return ''
 const messages={empty:'没有同类的已存报告，本次未调整。',none:'没有符合加分条件的历史记录，本次未调整。',unavailable:'安全档案读取失败，本次未使用历史记录。'}
 const match=a.status==='matched'
 return `<article>${title('folder-open','安全档案比对')}
 ${match?`<p>同一发件邮箱再次出现以下风险</p><b>${esc(a.category)}</b>
 <p><span>历史报告</span> · ${esc(a.time)} · ${esc(a.previousScore)}/100</p>
 <p><span>本次风险分</span> <strong>${esc(a.before)} → ${esc(r.score)}</strong> (+${r.score-a.before})</p>`:`<p>${messages[a.status]}</p>`}
 <small>仅在此浏览器比对。不同原文、同类录用信、相同发件邮箱和相同风险同时满足，且旧报告在档案调整前至少为 60 分，才上调最多 5 分，不叠加。邮箱可能被冒用。</small></article>`
}
function show(r){
 document.body.className=''
 scrollTo(0,0)
 report=r
 addTranslations(r.en)
 modal.close()
 const {score,info,issues,example:sample}=r
 const study=r.mode==="study"
 const level=score>=60?'高风险':score>=30?'中风险':'低风险'
 const metrics=['high','medium','low'].map((s,i)=>[['triangle-alert','search','info'][i],['高危信号','中等影响','一般疑点'][i],issues.filter(a=>a[3]===s).length+' 项'])
 main.innerHTML=`<div class="hero">${icon('file-text')}<div><h1>${study?'大学录取':'求职'}风险评估报告</h1>${sample?'<button onclick="examples()">示例 '+sample+' · 切换示例 ›</button>':'DeepSeek 文本分析'}</div><button class="return" onclick="home()">${icon("house")}回到首页</button><button class="primary" onclick="start()">${icon('plus')}新建核验</button></div>
 <div class="grid"><article class="summary" style="--tone:${score>=60?'#df3020':score>=30?'#c36a02':'#00816a'}">
 <div class="ring" style="--score:${score}%"><div><strong>${score}</strong>/100<span>${level}</span></div></div>
 <div class="grow"><h2>综合风险分<button aria-label="评分说明" onclick="explain()">${icon('info')}</button></h2>
 <div class="warning">${icon('triangle-alert')}${score>=60?'建议暂停付款或签约，独立核实机构与联系人':score>=30?'请先核实以下疑点，再决定是否接受 Offer':'文本风险较低，仍需独立核实发件方身份'}</div>
 <div class="metrics">${metrics.map(([i,t,v])=>`<div>${icon(i)}${t}<strong>${v}</strong></div>`).join('')}</div></div></article>
 <article class="facts">${title('briefcase-business','本次核验对象')}<button class="view-original" onclick="original()">查看原文 ↗</button>${[...info,r.time].map((v,i)=>`<div>${(study?['学校名称','录取项目','校区地点','联系方式','提交时间']:['公司名称','招聘岗位','工作地点','联系方式','提交时间'])[i]}<span>${['','',icon('map-pin'),icon('send'),icon('calendar')][i]}${esc(v)}</span></div>`).join('')}</article>
 <div class="stack">
 <article>${title('scale','DeepSeek 评分依据')}<p>${esc(r.reason)}</p><small>各项权重表示证据影响力，满值 100，不相加。</small></article>
 ${r.timeline?.length?`<article>${title("calendar","时间线核对")}${r.timeline.map(t=>"<p>"+esc(t)+"</p>").join("")}</article>`:""}
 ${r.sender?`<article class="sender">${title('mail','发件人邮箱')}<b>${esc(r.sender.email||'未识别')}</b> · ${esc(r.sender.status)}${r.sender.free?'（辅助信号）':''}</article>`:''}
 ${officialCaseSection(r.officialCases??[],r.caseCount)}
 ${groupSection(r)}
 <article>${title('search','关键核验发现','发现 '+issues.length+' 项疑点')}
 ${issues.map(([tag,t,v,severity,weight],i)=>`<div class="finding"><span>${icon(['map-pin','briefcase-business','coins','users'][i]||'flag')}${esc(tag)}</span>${icon('triangle-alert')}<div><b>权重 ${esc(weight)} · ${esc(t)}：</b>${esc(v)}</div></div>`).join('')||'未识别明显风险，仍需核实原始资料。'}</article>
 </div>
 <div class="stack">${archiveSection(r)}${verification(r)}${r.context?`<article>${title("user-round","画像评分依据")}基础判断 ${r.baseScore} 分 · 结合场景 ${r.archiveReview?.before??r.score} 分<p>${r.context.map(esc).join("；")||"没有匹配的风险场景"}</p></article>`:""}<article id="detail"></article>${regionSection(r)}
 <footer><button onclick="start()">${icon('search')}继续核验</button><button onclick="window.print()">${icon('download')}导出报告</button><button onclick="share()">${icon('share-2')}分享给家人</button><button class="primary" onclick="archive()">${icon('folder')}${saved.has(r)?'移出安全档案':'加入安全档案'}</button></footer></div></div>`
 if(r.place)lookupRegion(main.querySelector(".region form"))
 document.querySelector('#detail').innerHTML=title('clipboard-check','下一步核验建议')+'<ul>'+r.checks.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+(r.tips?.length?'<hr><h3>结合你的求职画像</h3><ul>'+r.tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+refs
 lucide.createIcons()
}
async function examples(){
 popup('选择示例报告','正在加载…')
 try{
  const list=await (await fetch('/examples')).json()
  modal.querySelector('section').innerHTML='<h2>选择示例报告</h2><small>Detector Test · 12 封虚构招聘信，预先分析，点击查看原文与报告。</small><div class="examples">'+list.map(r=>'<button><b>Offer '+esc(r.example)+'</b>'+esc(r.info[0])+'</button>').join('')+'</div>'
  modal.querySelectorAll('.examples button').forEach((btn,i)=>btn.onclick=()=>{if(!reports.length)remember(list[i]);show(list[i])})
 }catch{modal.querySelector('section').textContent='示例加载失败，请刷新重试。'}
}
function popup(name,html){
 modal.querySelector('section').innerHTML='<h2>'+name+'</h2>'+html
 if(!modal.open)modal.showModal()
}
function explain(){popup('评分说明','DeepSeek 综合判断金额、收款方、隐私暴露及证据关联度。单项权重表示影响强弱，不直接相加。30 分起中风险，60 分起高风险。分数不代表诈骗概率。')}
const storageNotice='历史记录仅在本页保留。加入安全档案后，报告和原文会加密存到服务器。密钥仅存于此浏览器，清除网站数据后无法恢复。请勿在公用设备保存。'
function notice(){popup('安全档案',storageNotice)}
let archiveBusy=false
async function archive(){
 if(archiveBusy)return
 const current=report,remove=saved.has(current)
 const message=remove?'确定从服务器删除这份报告？':storageNotice
 if(!confirm(isEnglish()?translate(message):message))return
 archiveBusy=true
 try{
   await vault.change(current,remove)
   if(remove)saved.delete(current)
   else saved.add(current)
   if(report===current)show(current)
 }catch(e){
   popup('安全档案',e.message==='503'?'服务器尚未挂载持久存储，请先导出报告。':e.message==='409'?'已达到 200 份上限，请先移出一份报告。':'未能更新档案，请检查网络和浏览器存储后重试。')
 }finally{archiveBusy=false}
}
async function records(archive){
 if(archive){
   popup('安全档案','正在加载…')
   try{
     const rows=await vault.load()
     saved.clear()
     for(const row of rows){
       addTranslations(row.en)
       saved.add([report,...reports].find(r=>r?.archiveId===row.archiveId)||row)
     }
   }catch{return popup('安全档案','无法读取档案，请检查网络和浏览器存储后重试。')}
   if(!modal.open)return
 }
 const list=archive?[...saved]:reports
 popup(archive?'安全档案':'历史记录',(list.map((r,i)=>`<button class="record" data-id="${i}">${esc(r.info[0])} · ${esc(r.score)} 分 · ${esc(r.time)}</button>`).join('')||'暂无记录')+'<p>'+storageNotice+'</p>')
 modal.querySelectorAll('.record').forEach(b=>b.onclick=()=>show(list[b.dataset.id]))
}
function original(){
 popup(report.example?'示例原文 · 模拟招聘信息':'查看原文', '<pre class="original"></pre>')
 modal.querySelector('pre').textContent=report.original
}
async function share(){
 const lines=[(report.example?'【模拟示例】':'')+'SafeOffer 录取核验',report.info[0]+' · '+report.info[1],'风险分 '+report.score+'/100','','重点核实',...report.issues.map((a,i)=>(i+1)+'. '+a[1])]
 if(!report.issues.length)lines.push('未发现明显疑点，仍需核实。')
 const summary=lines.join('\n')+'\n\n请和我一起核实发件方身份。'
 const text=isEnglish()?[report.example?'SafeOffer sample':'SafeOffer check',report.info.slice(0,2).map(translate).join(' · '),'Risk score '+report.score+'/100','','What to verify',...(report.issues.length?report.issues.map((a,i)=>(i+1)+'. '+translate(a[1])):['No obvious concerns found. Independent verification is still needed.']),'','Please help me verify the sender.'].join('\n'):summary
 const preview='<pre class="original">'+esc(text)+'</pre>'
 try{await navigator.clipboard.writeText(text);popup('分享摘要已复制','请确认内容后粘贴给家人。'+preview)}catch{popup('请复制分享摘要',preview)}
}
function groupSection(r){
 if(r.mode==='study'||r.example)return ''
 const s=r.signals
 const heading=title('network','群体异常警报','同名公司 · 近 14 天')
 if(!s||s.unavailable||s.missing)return '<article>'+heading+'<small>'+(s?.missing?'无法从原文确认公司名，未合并统计。':'这份报告没有群体统计数据。')+'</small></article>'
 const card=(iconName,label,alert,value,note)=>`<div class="${alert?'flagged':''}">${icon(iconName)}<span>${label}</span><strong>${value}</strong><small>${note}</small></div>`
 const {contact,mail,pay}=s
 const few='样本不足'
 const number=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2})
 const repeat=contact>=3
 const multiple=mail?.domains>=3
 const variable=pay?.spread>=100
 const channel=mail?.channels?'<b>'+mail.channels+'</b> <span>个已知渠道</span>':'渠道未知'
 const units={month:'月',year:'年',week:'周',day:'天',hour:'小时'}
 const [currency,period]=(pay?.unit||'').split('/')
 return `<article class="group-report">${heading}<p>${esc(r.info[0])}</p><div class="alerts">
 ${card('users','相同联系方式',repeat,repeat?contact:contact===null?'未识别':few,repeat?'不同浏览器查询过该联系方式':'按浏览器去重')}
 ${card('mail','发件邮箱域名',multiple,mail?mail.domains:few,mail?channel:'仅统计可识别的发件邮箱')}
 ${card('trending-up','同岗位薪资',variable,pay?.unit?number(pay.low)+'–'+number(pay.high)+' '+esc(currency)+' / <span>'+esc(units[period])+'</span>':pay?few:'无法比较',
 pay?.unit?'<span>高低差幅</span> '+pay.spread+'%':'需明确岗位、币种和计薪周期')}
 </div><small>每项至少需要 3 个浏览器。相同联系方式被查询 3 次、域名达到 3 个或最高薪资达到最低的 2 倍时标红。公司可能被冒用，统计仅供核实，不计入风险分。</small></article>`
}
function regionSection(r){
 return `<article class="region">${title('globe','目的地安全动态')}
 <form onsubmit="event.preventDefault();lookupRegion(this)"><input type="text" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="目的地" placeholder="例如：去曼谷工作，近期治安怎么样？" maxlength="100" required value="${esc(r.place||'')}"><button class="primary">查询</button></form>
 <small>可直接用自然语言提问。DeepSeek 根据政府警示与灾害通报整理摘要。地区信息不计入风险分。</small>
 <div class="result">未识别到明确目的地，可直接用中文或英文提问。</div></article>`
}
const places=new Map()
async function lookupRegion(form){
 const box=form.parentElement.querySelector('.result'),query=form.elements[0].value.trim()
 if(!query)return
 box.textContent='正在识别目的地并查询最新通报…'
 form.elements[1].disabled=true
 form.elements[0].readOnly=true
 try{
   let cached=places.get(query)
   if(!cached||cached.until<Date.now()){
     const response=await fetch('/destination',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query})})
     if(!response.ok)throw Error()
     const value=await response.json()
     addTranslations(value.en)
     if(value.error){box.textContent=value.error;return}
     cached={value,until:Date.now()+600000}
     if(value.advice||value.disasters)places.set(query,cached)
   }
   const {place,advice:a,disasters:d,local,localSummary,mentions,national,events}=cached.value
   const time=t=>esc(new Date(t).toLocaleString('en-GB',{hour12:false}))
   box.innerHTML='<h3>'+esc(place)+'</h3>'+(local?
    (mentions.length?'<p>'+esc(localSummary||mentions[0])+'</p><details><summary>当地通报原文</summary>'+mentions.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'已获取的资料未明确提到该省市，不能据此判断当地安全。'):'')
    +'<h3>国家或地区旅行警示</h3>'+(a?
    `<p>${esc(national||a.summary)}</p>
    <small>来源更新 ${esc(a.date?.slice(0,10))} · 获取 ${time(a.fetched)}</small>
    <a target="_blank" rel="noreferrer" href="${esc(a.url)}">${a.url.startsWith('https://www.gov.uk/')?'英国政府':'美国国务院'} · 核对警示原文 ↗</a>`:'暂无对应警示或来源不可用。')
    +'<h3>全国范围 · 近 30 天更新的灾害警报</h3>'
    +(d?((d.items.map(([date,level,name],i)=>'<p>'+esc(date)+' · '+(level.toLowerCase()==='red'?'红色':'橙色')+' · '+esc(events?.[i]||name)+'</p>').join('')||'没有匹配的红色或橙色警报，不能据此排除风险。')+'<br><small>获取 '+time(d.fetched)+'</small>'):'灾害数据暂不可用。')
    +'<a href="https://www.gdacs.org/" target="_blank" rel="noreferrer">GDACS 全球灾害警报 ↗</a>'
 }catch{box.textContent='地区查询未完成，请检查网络或稍后重试。'}
 finally{form.elements[1].disabled=false;form.elements[0].readOnly=false}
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
 ['book-open','相似诈骗案例','按风险特征匹配历史案件，查看案件经过、相似点与官方出处。']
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
 <select id="q${i}">${['不愿透露',...options,'其他'].map(s=>'<option value="'+s+'">'+s+'</option>').join('')}</select>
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
const mode=document.querySelector('#mode'),meter=form.querySelector('progress')
const contribute=form.querySelector('#contribute'),channel=form.querySelector('#channel')
contribute.onchange=()=>form.querySelector('#channelField').hidden=!contribute.checked
function contribution(){
 if(mode.value!=='job'||!contribute.checked)return undefined
 const key='safeoffer-group-id'
 let browser=localStorage.getItem(key)
 if(!browser){
  browser=crypto.randomUUID().replaceAll('-','')
  localStorage.setItem(key,browser)
 }
 return {browser,consent:true,channel:channel.value}
}
mode.onchange=()=>{
 const study=mode.value==='study'
 form.querySelector('#groupOptions').hidden=study
 document.querySelector('#jobProfile').hidden=document.querySelector('#companyOption').hidden=study
 profile.querySelectorAll('select,input').forEach(el=>el.disabled=study||el.hidden)
 form.querySelector('h2').textContent=study?'大学录取信核验':'分析你的 Offer'
 form.querySelector('h2+p').textContent=study?'检查录取条件、奖学金、学费、签证和报到安排。':'粘贴中英文招聘原文，或从 PDF 提取文字。'
 form.querySelector('[for=offer]').textContent=study?'录取信原文':'招聘原文'
 field.placeholder=study?'粘贴大学录取邮件、缴费通知或入学条件…':'粘贴招聘原文…'
}
function stage(n,msg){
 meter.hidden=false
 meter.value=n
 statusBox.textContent=msg+'（'+n+'/3）'
}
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
 stage(1,'材料检查完成，正在分析风险')
 try{
   const res=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:field.value,email:email.value,mode:mode.value,submission:contribution(),lookup:mode.value==="job"&&form.querySelector("#lookup").checked})})
   if(!res.ok)throw Error(await res.text())
   let data,buffer=''
   const reader=res.body.pipeThrough(new TextDecoderStream()).getReader()
   while(true){
     const {value,done}=await reader.read()
     if(done)break
     buffer+=value
     const rows=buffer.split('\n')
     buffer=rows.pop()
     for(const row of rows){
       const msg=JSON.parse(row)
       if(msg.error)throw Error(msg.error)
       if(msg.stage===2)stage(2,'风险分析完成，正在匹配案例与核验资料')
       else data=msg
     }
   }
   if(!data)throw Error('报告传输中断，请重试')
   stage(3,'正在本机比对安全档案')
   data.original=field.value
   const {applyContext,applyArchive}=await import('/logic.mjs')
   if(mode.value==="job")applyContext(data,choices.map(s=>s.value))
   applyArchive(data,await vault.load().catch(()=>null))
   data.tips=mode.value==='job'?personalTips():[]
   data.time=new Date().toLocaleString('zh-CN',{hour12:false})
   reports.unshift(data)
   contribute.checked=false
   channel.value=''
   contribute.onchange()
   remember(data)
   field.value=email.value=statusBox.textContent=''
   show(data)
 }catch(e){statusBox.textContent=e.message}finally{meter.hidden=true;busy(false)}
}
function remember(r){
 const gauge=document.querySelector('.gauge')
 gauge.style.setProperty('--last',r.score+'%')
 gauge.querySelector('b').textContent=r.score
 gauge.nextElementSibling.textContent=r.example?'示例 '+r.example:'最近核验'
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
