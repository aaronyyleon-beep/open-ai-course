'use strict'
const byId = id => document.getElementById(id)
const show = (id,on=true) => {byId(id).hidden=!on;byId(id).style.display=on?'':'none'}
let clock
function tab(){
  const panels=[...document.querySelectorAll('main>section')]
  const selected=panels.find(p=>'#'+p.id===location.hash)||panels[0]
  panels.forEach(p=>p.hidden=p!==selected)
  document.querySelectorAll('.tabs a').forEach(a=>{
    if (a.hash==='#'+selected.id) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  if(selected.id!=='mine' && clock) resetGame()
}
window.addEventListener('hashchange',tab)
tab()

const trials=[
  ['Does Ed Sheeran have a song called ','The Crow','?','没有','有','2025 年 1 月课堂记录。华盛顿大学作者把带引号的肯定答复标为错误。复现的是记录里的问法和结论，今天查询未必相同。'],
  ['校刊六月号收录了','雨停以后','吗？','没有','有','虚构资料　六月号目录有《雨停以后》和《南门口》。本题带引号的回答与目录相符。'],
  ['光影社本周会放映','最后一班车','吗？','有','没有','虚构资料　本周节目单只有《末班地铁》，没有《最后一班车》。名称相近也要分别核对。']
]
let results = new Map()
function query(){
  const t=trials[byId('case').selectedIndex]
  const quoted=byId('quoted').checked
  const name=quoted?'"'+t[1]+'"':t[1]
  byId('query').innerHTML=t[0]+'<mark>'+name+'</mark>'+t[2]
  return [t,quoted,name]
}
function resetQ(){
  results.clear();byId('compare').textContent='';byId('map').hidden=true
  byId('quoted').checked=true;query()
}
byId('quoted').onchange=query
byId('case').onchange=resetQ;byId('reset-q').onclick=resetQ
byId('run').onclick=()=>{
  const [t,q,n]=query()
  results.set(q,'<div class="paper"><small>'+(q?'有引号':'无引号')+'</small><h3>'+n+'</h3><strong class="answer">摘要回答　'+t[q?4:3]+'</strong></div>')
  byId('compare').innerHTML='<div class="pair">'+[...results.values()].join('')+'</div><div class="explain">'+(results.size===2?t[5]:'换一下引号开关，再查询一次。')+'</div>'
  byId('map').hidden=results.size<2
}
resetQ()

function budget(solve){
  const level=Number(byId('effort').value)
  const limit=[200,500,1500][Number(byId('limit').value)]
  byId('effort-out').value=['低','中','高'][level]
  byId('limit-out').value=limit
  const cost=Math.min(limit,[80,320,720][level])
  const writing=Math.min(150,limit-cost)
  byId('cost').style.width=solve?cost/limit*100+'%':'0'
  byId('out').style.width=solve?writing/limit*100+'%':'0'
  byId('meter').innerHTML=solve?'<p>推理 '+cost+'　回答 '+writing+'　剩余 '+(limit-cost-writing)+'</p><div class="explain">'+
    (writing===0?'预算耗尽，未输出答案。试着增加总预算或降低思考力度。':writing<150?'小青排在小林前面，也在小云前面……（回答被截断）':'不能确定。小青最靠前。小林和小云的先后顺序没有给出，两人都有可能排在最后。')+'</div>':'调好滑块，再按“试着解题”。'
}
for(const id of ['effort','limit']) byId(id).oninput=()=>budget(false)
byId('solve').onclick=()=>budget(true);budget(false)

const cards=[
 ['校史','四位美国总统毕业于华盛顿大学，包括华盛顿、杰斐逊、门罗和泰勒。','时间对不上。前三人在学校成立前就已去世。','华盛顿大学教师核查','https://thebullshitmachines.com/lesson-9-blue-links-matter/index.html'],
 ['郊游','一本匿名电子书声称，凭这张野菇照片就能认定它可以食用。','危险。不能凭照片或模型回答决定食用。美国疾控中心提醒，未经专家鉴定的野生蘑菇不要吃。','美国疾控中心的安全提醒','https://www.cdc.gov/mmwr/volumes/70/wr/mm7010a1.htm'],
 ['旅行','带宠物犬从美国去加拿大，可先查看加拿大食品检验局的宠物入境页面，按实际情况查要求。','这个链接适合作为核查入口。具体条件要看最新官方页面和宠物情况，摘要本身不保证能入境。','加拿大食品检验局','https://inspection.canada.ca/en/importing-food-plants-animals/pets'],
 ['论文','一篇 2024 年讨论婴儿外科护理的论文足以充当权威指南，可以直接采用其结论。','论文和指南要分清。课堂案例中，原文混入了模型无法获取患者信息的回复。还需查证研究质量与引用，医疗决定应咨询专业人员。','华盛顿大学第十二课','https://thebullshitmachines.com/lesson-12-the-ai-scientist/index.html']
]
let choices=[],deadline
function stopClock(){clearInterval(clock);clock=null}
function resetGame(){
  stopClock();choices=[];byId('timer').textContent=byId('no-clock').checked?'不限时':'15 秒'
  byId('cards').textContent='';byId('sources').textContent=''
  show('choices',false);show('reveal',false);show('signals',false)
  byId('no-clock').disabled=false;byId('start').textContent='开始排雷'
}
byId('no-clock').onchange=resetGame
function present(){
  stopClock()
  if(choices.length===cards.length){
    byId('cards').textContent='四题已完成。打开原文对照你的选择。'
    show('choices',false);show('reveal');byId('timer').textContent='4 / 4';return
  }
  const [topic,copy]=cards[choices.length]
  byId('cards').innerHTML='<div class="paper"><b class="warning">待核实 · 模拟摘要　'+(choices.length+1)+' / 4　'+topic+'</b><h3>'+copy+' <sup style="color:#2159a2">[1] [2]</sup></h3></div>'
  show('choices')
  if(!byId('no-clock').checked){
    deadline=Date.now()+15000
    const tick=()=>{
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
      byId('timer').textContent=left+' 秒'
      if(!left)record('超时')
    }
    clock=setInterval(tick,125);tick()
  }
}
function record(answer){if(choices.length<cards.length){choices.push(answer);present()}}
byId('start').onclick=()=>{resetGame();byId('start').textContent='从头开始';byId('no-clock').disabled=true;present()}
byId('trust').onclick=()=>record('直接采用')
byId('check').onclick=()=>record('查证原文')
byId('reveal').onclick=()=>{
  show('reveal',false)
  byId('sources').innerHTML='<h3>主动核查了 '+choices.filter(c=>c==='查证原文').length+' / 4 题</h3>'+
    cards.map(([title,txt,why,source,url],i)=>'<div class="paper"><h3>'+title+' · 你的选择是'+choices[i]+'</h3><p>'+why+'</p><a class="link" href="'+url+'" target="_blank" rel="noopener noreferrer">'+source+' ↗</a></div>').join('')
  show('signals')
  document.querySelectorAll('#sort select').forEach(s=>s.value='')
  byId('assessment').textContent=''
}
const tasks=[
 ['决定孩子的用药剂量','红','涉及个体情况和用药风险，交给有资质的医护人员。'],
 ['找忘掉书名的鲸鱼小说','绿','用作候选线索，再翻图书馆目录确认。'],
 ['替自己向伴侣道歉','黄','自己说清具体伤害和责任，可请工具指出表达含混之处。'],
 ['找异地报销官网入口','绿','可以找入口。核对域名和适用地区，政策以原文为准。'],
 ['检查英文邮件拼写','绿','逐处确认修改，没有授权就别贴入敏感资料。'],
 ['决定宠物是否要安乐死','红','由主人和兽医共同评估，无法委托给聊天工具。']
]
const zones=['绿','黄','红']
byId('sort').innerHTML=tasks.map(([name],i)=>'<label class="round spread" draggable="true" data-i="'+i+'" style="padding:10px 0"><span>'+name+'</span><select><option value="">请选择</option>'+zones.map(z=>'<option>'+z+'</option>').join('')+'</select></label>').join('')
const selects=[...document.querySelectorAll('#sort select')]
document.querySelectorAll('#sort label').forEach(l=>l.ondragstart=e=>e.dataTransfer.setData('text/plain',l.dataset.i))
byId('sort').onchange=()=>byId('assessment').textContent=''
for(const [i,label] of ['绿 · 可试再验','黄 · 局部辅助','红 · 不可外包'].entries()){
  const target=document.createElement('span')
  target.className='btn btn-ghost';target.textContent=label
  target.ondragover=e=>e.preventDefault()
  target.ondrop=e=>{
    e.preventDefault();const key=e.dataTransfer.getData('text/plain')
    if(/^[0-5]$/.test(key)) {selects[Number(key)].value=zones[i];byId('assessment').textContent=''}
  }
  byId('zones').append(target)
}
byId('score').onclick=()=>{
  const missing=selects.find(s=>!s.value)
  if(missing){byId('assessment').textContent='还有任务需要选择。';missing.focus();return}
  const n=selects.filter((s,i)=>s.value===tasks[i][1]).length
  byId('assessment').innerHTML='<div class="explain">有 '+n+' 项与参考判断一致。</div>'+tasks.map(([t,z,why],i)=>'<p><b>'+t+'　'+selects[i].value+' → '+z+'</b>　'+why+'</p>').join('')
}

const criteria=[...document.querySelectorAll('#criteria input')]
const ballot=byId('ballot')
function allow(){
  ballot.disabled=!criteria.some(c=>c.checked)
  byId('vote').disabled=ballot.disabled||!ballot.querySelector(':checked')
  byId('judgement').textContent=''
}
byId('criteria').onchange=allow;ballot.onchange=allow
byId('vote').onclick=()=>{
  const pick=Number(ballot.querySelector(':checked').value)
  byId('judgement').innerHTML='<div class="explain"><h3>你选了'+['甲','乙','丙'][pick-1]+'</h3><p>三份都算对了钱、工时和预计减废量。甲提醒人数可能重叠，还提出去重。乙把多花的钱、工时和少减的重量说清楚了，却少了试点后的核验。</p><p>丙把 260 名总参与者当成研究生参与最大化的证据。表格只说其中有许多研究生，既没给出具体人数，也没排除重叠。</p><p>假设你选的回答要等五倍时间、耗十倍电量，你愿意为哪一条信息多花这些成本？这里的倍数只是讨论条件。</p></div>'
}
byId('restart').onclick=()=>{for(const input of document.querySelectorAll('#squirrel input'))input.checked=false;allow()}
