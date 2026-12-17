'use strict';
(()=>{
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)], say=(id,t)=>$(id).textContent=t;
const from=new URLSearchParams(location.search).get('from');
if(/^(27|28|29|30|31)$/.test(from)){$('return').href='../lessons/'+from+'.html';say('return','← 返回第 '+from+' 课')}
function show(){
 const tab=['wire','trip','blocks'].find(k=>location.hash==='#'+k)||'wire';
 for(let link of all('nav a')){const on=link.hash==='#'+tab;$(link.hash.slice(1)).hidden=!on;if(on)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}
}
addEventListener('hashchange',show);show();
const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
function save(name,txt,type='text/plain'){
 const a=make('a','保存'),uri=URL.createObjectURL(new Blob([txt],{type:type+';charset=utf-8'}));
 a.href=uri;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),4000)
}
const pressed=b=>b.getAttribute('aria-pressed')==='true',press=(b,on)=>b.setAttribute('aria-pressed',String(on));
function updateWires(){
 let n=0;
 all('.cable').forEach((line,i)=>{const on=pressed(line.lastChild);n+=Number(on);line.classList.toggle('on',on);line.firstChild.textContent=on?'Client '+(i+1):'空槽 '+(i+1)});
 say('count',n+' / 3');say('wireStatus',n===3?'三个独立服务，三个客户端。一个服务可以提供多个工具。':'主机里已有 '+n+' 位专属联络员。');
 const local=$('local').checked;
 say('mode',local?'本地运行':'远程运行');
 $('reach').setAttribute('points',local?'170,45 290,204 52,203':'170,142 290,204 157,158');
 $('reach').setAttribute('stroke',local?'#ad4a12':'#1f6e5c');
 say('scope',local?'假设本地进程没有隔离，可能读到当前用户能访问的文件和传入的环境变量。先核实来源与隔离范围。':'远端程序不会因为连接就直接获得本机文件和环境变量。仍要检查获准读取的日历和传出的内容。');
 $('getmap').disabled=true;say('notes','');say('mapmsg','')
}
;['本地文件夹','日历与邮件','旅行预订'].forEach((v,i)=>{
 const div=make('div',''),b=make('button',v);div.className='cable';b.className='pick';press(b,false);b.onclick=()=>{press(b,!pressed(b));updateWires()};
 div.append(make('b',''),make('i',''),b);$('lines').append(div);
 const label=make('label','专线 0'+(i+1)),input=document.createElement('input');input.type='text';input.maxLength=44;input.placeholder=['资料库 · 查场地手册','日历 · 查空档','地图 · 查路线'][i];input.oninput=updateWires;label.append(input);$('custom').append(label)
});
$('local').onchange=updateWires;updateWires();
$('map').onclick=()=>{
 if(all('.cable.on').length!==3){say('mapmsg','先点亮三个客户端。');return}
 const list=all('#custom input').map(x=>x.value.trim()||x.placeholder);
 say('notes','我的规划 · 空栏采用示例\n'+list.map((x,i)=>'主机 → Client '+(i+1)+' → '+x).join('\n')+'\n每一项都要另行核实支持情况和权限。');
 $('getmap').disabled=false;say('mapmsg','规划已生成，未连接真实软件。')
};
$('getmap').onclick=()=>save('我的接线图.txt',$('notes').textContent);
let tripID=0;const sleep=t=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?12:t));
function clearTrip(){
 ++tripID;for(let x of ['log','receipt','red'])say(x,'');$('pay').hidden=true;$('book').disabled=$('diagram').disabled=true;
 $('form').close();$('insurance').checked=false;$('seat').selectedIndex=$('bed').selectedIndex=0
}
$('travel').onclick=()=>{clearTrip();$('request').disabled=false;say('log','你选了旅行模板。请核对日期和预算，再勾选只读资料。')};
$('request').onchange=clearTrip;
$('search').onclick=async()=>{
 clearTrip();let id=tripID;
 if(!$('dates').checked||!$('prefs').checked){say('log','先选择六月日历与旅行偏好。');return}
 if($('date').selectedIndex){say('log','日期冲突，请改选 15–22 日。');return}
 if(!$('budget').value||!$('budget').validity.valid){say('log','请输入 1 到 99999 的整数预算。');return}
 let msg='资料就绪。'+($('old').checked?'避开已去过的老城。':'');
 for(let line of ['航班服务 → 往返 1,800 美元','酒店服务 → 七晚 1,200 美元','天气服务 → 模拟周三有雨，安排室内建筑参观，其余时间看海。']){
  if(id!==tripID)return;msg+='\n'+line;say('log',msg);await sleep(530)
 }
 if(id!==tripID)return;
 const ok=+$('budget').value>=3000;
 say('log',msg+'\n'+(ok?'合计 3,000 美元。等待你核对。':'超出预算，停止预订。'));$('book').disabled=!ok
};
const price=()=>3000+($('insurance').checked?150:0);
function amount(){
 const over=price()>+$('budget').value;
 say('sum','合计 '+price()+' 美元。'+(over?'已超预算，取消附加项或返回重新规划。':'可继续核对。'));
 $('agree').disabled=over
}
$('book').onclick=()=>{say('red','');say('receipt','');$('pay').hidden=true;$('diagram').disabled=true;amount();$('form').showModal()};
$('insurance').onchange=amount;
function abort(){say('receipt','已取消。没有发出订单或扣款。');$('form').close()}
$('cancel').onclick=abort;$('form').oncancel=abort;
$('agree').onclick=()=>{
 amount();if($('agree').disabled)return;
 $('form').close();say('receipt',[$('seat').value,$('bed').value,$('insurance').checked?'含保险':'无保险',price()+' 美元'].join(' · ')+'。未付款。');$('pay').hidden=false
};
$('chat').onclick=()=>{$('diagram').disabled=true;$('red').className='alert warning';say('red','停止。密码、验证码和银行卡信息都不应填进对话或普通偏好表单。')};
$('safe').onclick=()=>{$('diagram').disabled=false;$('red').className='alert good';say('red','正确。核实域名和收款方后，在银行自己的页面完成敏感步骤。此次没有打开银行页面，没有付款。')};
$('restart').onclick=()=>{clearTrip();$('request').disabled=true;$('date').selectedIndex=0;$('budget').value=3000;for(let k of ['dates','prefs','old'])$(k).checked=false};
$('diagram').onclick=()=>{
 const doc='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MCP 工作原理</title><style>body{max-width:710px;padding:6vw;margin:auto;background:#F7F4EE;color:#141413;font:18px/1.7 system-ui}li{padding:14px;border-bottom:1px solid #ddd6c8;animation:enter .5s both}li:nth-child(2){animation-delay:.5s}li:nth-child(3){animation-delay:1s}li:nth-child(4){animation-delay:1.5s}li:nth-child(5){animation-delay:2s}b{color:#1f6e5c}@keyframes enter{from{opacity:0;transform:translateY(10px)}}@media(prefers-reduced-motion:reduce){li{animation:none}}</style><h1>MCP · 谁来按键？</h1><p>主机 → 每个客户端各连一个服务端</p><ol><li><b>你选模板</b>　巴塞罗那之旅</li><li><b>应用附资料</b>　六月日历和偏好</li><li><b>模型选工具</b>　航班 → 酒店 → 天气</li><li><b>表单征询</b>　'+$('receipt').textContent+'</li><li><b>URL 模式</b>　敏感步骤留在核实过的官网</li></ol><p>虚构演练 · 未付款 · AI通识课 · Produced by Aaron</p></html>';
 save('MCP动态图解.html',doc,'text/html')
};
const modes=['单次对话','提示词串联','路由','分片并行','投票并行','总控分包','生成评审循环','自主智能体'];
const flows=['读取任务|一次答复','核实原稿|改写|三语翻译|逐项核对','识别意图|分到专组|异常转人工','拆成不同视角|各自评审|汇集意见','同题独立判定|统计分歧|汇集票数','列初步问题|按发现分派|整合证据','初稿|按标准审稿|修改|复核','观察页面|选择下一步|核对结果|停下待批'];
const cards=[
 ['产品稿变三语推文','先统一卖点，改写后再译成中、英、日三版。交稿前检查数字和专名。',1,[0],'前后依赖明确，翻译前要有合格的改写稿。'],
 ['分流 200 条私信','按话题分别交给售后、合作和内容组，分不清的交人复核。',2,[1],'不同类别走不同路径，拿不准时交给人。'],
 ['公关稿上线前检查','从法律、品牌和读者三个不同角度同时检查，汇总后由负责人批准。',3,[0,1],'分工检查不同方面。投票适合同一问题的独立复判。'],
 ['研究一家奶茶连锁店','根据找到的线索拆出选址、租金、客流等新问题。只整理证据，限两轮，不做投资决定。',5,[0,2],'哪些分支需要深入取决于前一轮发现。核验资料且限制轮次。'],
 ['打磨一篇英文演讲','按忠实度、节奏和听感反复改稿。达标或三轮后停止。',6,[0,2],'有清楚的好坏标准，适合反复点评与改稿。'],
 ['跨五个网站筛选讲座','在授权的模拟页面里按空档筛选讲座。每站路径不同，允许根据反馈选择下一步。只预填，最多五站，提交前交给人。',7,[1,2],'路径不确定，按反馈调整。限定范围，达到上限立即停，提交交人。']
];
const guards=['质检门','人工审批','停止条件'];
let deck=[],index=0,wins=new Map(),round=0;
modes.forEach((m,i)=>$('path').add(new Option(m,i)));
const choices=()=>all('#switches button').map(pressed);
function invalidate(){
 ++round;say('route','待试跑');say('feedback','');$('feedback').className='';$('bar').style.width='0';$('result').replaceChildren();
 const a=choices();say('drop',guards.filter((_,i)=>a[i]).join('　＋　')||'尚未添加')
}
guards.forEach((v,i)=>{
 let b=make('button',v);b.className='pick';b.draggable=true;press(b,false);b.onclick=()=>{press(b,!pressed(b));invalidate()};
 b.ondragstart=e=>e.dataTransfer.setData('text/plain','guard'+i);$('switches').append(b)
});
$('drop').ondragover=e=>e.preventDefault();
$('drop').ondrop=e=>{e.preventDefault();let k=e.dataTransfer.getData('text/plain');if(/^guard[012]$/.test(k)){press($('switches').children[+k.slice(-1)],true);invalidate()}};
function task(){
 const i=deck[index];say('ticket','任务 '+(index+1)+' / 6'+(wins.has(i)?'　已通过':''));say('task',cards[i][0]);say('detail',cards[i][1]);
 $('path').selectedIndex=0;all('#switches button').forEach(b=>press(b,false));invalidate()
}
function deal(){
 deck=cards.map((_,i)=>i);
 for(let i=5;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[j],deck[i]]=[deck[i],deck[j]]}
 index=0;wins.clear();say('wins','0 / 6');$('card').disabled=true;task()
}
$('path').onchange=invalidate;$('shuffle').onclick=deal;$('next').onclick=()=>{index=(index+1)%6;task()};
function meter(ok,cost,risk,step){
 const values=[ok?'94%':risk?'43%':'67%',(step*3)+' 分钟',cost+' 点',ok?'较低':risk?'高':'需复核'];
 $('result').replaceChildren(...['模拟准确率','模拟耗时','模拟花费','翻车风险'].map((k,i)=>{let e=make('span',k);e.append(make('b',values[i]));return e}))
}
$('run').onclick=async()=>{
 invalidate();let id=round,k=deck[index],q=cards[k],m=$('path').selectedIndex,g=choices();
 const lacks=q[3].filter(n=>!g[n]),risk=m===7&&(!g[1]||!g[2]),correct=m===q[2]&&!lacks.length;
 const costs=[1,2,2,4,4,7,6,12],flow=flows[m].split('|');
 if(risk&&!g[2])flow.splice(2,2,'又回到第一页','再次打开网页','重复查询','演练强制中断');
 else if(risk)flow.splice(-1,1,'无人审批，模拟拦截');
 else {if(g[0])flow.push('质检');if(g[2])flow.push('到限停下');if(g[1])flow.push('交人确认')}
 $('bar').className=risk?'fail':'';
 for(let i=0;i<flow.length;i++){
  if(id!==round)return;
  say('route',flow.slice(0,i+1).join(' → '));$('bar').style.width=100*(i+1)/flow.length+'%';
  meter(i===flow.length-1&&correct,Math.ceil(costs[m]*(i+1)/flow.length),risk,i+1);await sleep(280)
 }
 if(id!==round)return;
 const msg=[];
 if(k===0&&m===7)msg.push('小题大做！模拟花费是串联的 6 倍，步骤还更难控制。');
 if(risk&&!g[2])msg.push('没有停止条件，循环耗尽预算。');
 if(risk&&!g[1])msg.push('缺人工审批，不能放心提交。');
 if(m!==q[2])msg.push('本题建议用'+modes[q[2]]+'。');
 else if(lacks.length)msg.push('还缺'+lacks.map(i=>guards[i]).join('、')+'。');
 if(correct){
  wins.set(k,guards.filter((_,i)=>g[i]).join('、'));say('wins',wins.size+' / 6');$('card').disabled=wins.size!==6;msg.push(wins.size===6?'六题通过，可以下载速查卡。':'本题通过。')
 }
 $('feedback').className=correct?'alert good':'alert warning';say('feedback',msg.join('')+q[4])
};
$('card').onclick=()=>save('个人场景与积木选型速查卡.txt','AI通识课 · Produced by Aaron\n我的六次试跑\n\n'+cards.map((c,i)=>c[0]+' → '+modes[c[2]]+'\n'+wins.get(i)+'。'+c[4]).join('\n\n')+'\n\n简单任务先试一次对话。同题多次独立判断可考虑投票并行，投票不能代替事实核查。');
deal();
})();
