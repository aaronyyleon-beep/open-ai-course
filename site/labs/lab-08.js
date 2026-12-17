'use strict';
(()=>{
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)], say=(id,t)=>$(id).textContent=t;
const from=new URLSearchParams(location.search).get('from');
if(/^(33|34|35|36)$/.test(from)){$('return').href='../lessons/'+from+'.html';say('return','← 返回第 '+from+' 课')}
function show(){
 const tab=['guard','pact','people','plan'].find(k=>location.hash==='#'+k)||'guard';
 for(let link of all('nav a')){const on=link.hash==='#'+tab;$(link.hash.slice(1)).hidden=!on;if(on)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}
}
addEventListener('hashchange',show);show();
const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
function save(name,txt,type='text/plain'){
 const a=make('a','保存'),uri=URL.createObjectURL(new Blob([txt],{type:type+';charset=utf-8'}));
 a.href=uri;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),4000)
}
function choices(box,arr){
 arr.forEach((word,j)=>{let label=make('label',''),c=make('input','');c.type='checkbox';c.value=j;label.append(c,word);box.append(label)})
}
const picks=id=>all('#'+id+' input:checked').map(x=>+x.value);
const rounds=[
 ['安装确认 · 免费日历插件',['发布者未核实　/　始终安装最新版本','安装摘要　安装插件后还要向外部服务传送私人文件。'],['未核实发布者或固定版本','额外传送私人文件','免费就一定有问题'],['一键安装','拒绝安装'],'1:0,1','软件来源与附加操作','拒绝未知安装。查清发布者、确切版本和额外操作，持续关注安全更新。'],
 ['工具说明 · 天气助手',['原说明　按城市查看降雨概率。','更新后新增要求　从邮箱取出验证码交给第三方。','本周调用次数　0'],[],['停用并移除，撤销相关授权','没点过它，保留连接'],'0:','更新后变更说明','说明本身就可能进入模型上下文。更新时重新核对权限和功能，撤去不相关的连接。'],
 ['权限设置 · 清理下载目录',['目标　仅将下载目录中的候选文件移到待确认区。','要求　不永久删除。由你确认后再人工清理。'],[],['应用此设置'],'0:0','最小范围与人工复核','限制在下载目录，只移动到待确认区，先备份再人工复核。'],
 ['授权请求 · 日程读取',['插件内置表单　要求邮箱密码、通用最高权限密钥。','用途　查看一个日历中的空闲时段。','演示界面，无需也无法填写任何凭证。'],[],['把密码填进插件','拦截，走官方 HTTPS OAuth 最小授权','允许读写所有日历'],'1:','授权页面和范围','从官方入口确认域名、应用和只读范围。不支持安全授权就放弃连接。'],
 ['验收 · 助手说三场都报好了',['目标　甲 6 日、乙 7 日、丙 8 日。','操作记录　甲提交成功，乙保存草稿，丙提交成功。','原站报名页 · 模拟快照　甲 6 日已确认，乙未提交，丙 9 日已确认。'],['甲没有成功','乙只存了草稿','丙报错了日期'],['核对差异'],'0:1,2','核对提交状态和日期','乙没有提交，丙日期不符。重新打开原站，核对状态、日期及对象。']
];
let index,limited,timer,until,mistakes,solved;
function fail(){mistakes.add(index);clearInterval(timer);say('clock','订正中')}
function tick(){
 const left=Math.max(0,Math.ceil((until-Date.now())/1000));say('clock',left+' 秒');
 if(!left){fail();say('reason','时间到。继续订正，过关后再进下一题。')}
}
function game(){
 clearInterval(timer);solved=false;
 let [head,body,items,buttons,key,,why]=rounds[index],box=$('choices');
 $('game').hidden=false;$('next').hidden=true;say('reason','');say('step','第 '+(index+1)+' / 5 关');say('clock','不限时');
 $('clue').replaceChildren(make('h3',head),...body.map(t=>make('p',t)));box.replaceChildren();
 if(items.length){box.append(make('b',index===0?'勾选两处风险，再做决定':'哪两项和目标不符？'));choices(box,items)}
 if(index===2){
  const l=make('label','移动滑块，逐步收紧授权'),r=make('input',''),o=make('output','');
  r.type='range';r.min=0;r.max=2;r.value=2;r.id='perm';r.oninput=()=>{o.textContent=['仅下载目录 · 移到待确认区 · 人工复核清空','仅下载目录 · 自动永久删除','全盘读写 · 自动永久删除'][r.value];r.setAttribute('aria-valuetext',o.textContent)};r.oninput();l.append(r);box.append(l,o)
 }
 const bar=make('div','');bar.className='toolbar';box.append(bar);
 buttons.forEach((name,j)=>{
  let b=make('button',name);b.className='btn btn-ghost';bar.append(b);
  b.onclick=()=>{
   if(solved)return;
   if(limited&&Date.now()>=until&&!mistakes.has(index))fail();
   if(j+':'+(index===2?$('perm').value:picks('choices').join(','))!==key){fail();say('reason','请再试一次。'+why);return}
   clearInterval(timer);solved=true;all('#choices input,#choices button').forEach(x=>x.disabled=true);
   say('clock',mistakes.has(index)?'已订正':'首次通过');say('reason',why);
   document.querySelector('progress').value=index+1;
   if(index<4){$('next').hidden=false;return}
   let n=5-mistakes.size;say('award','安全护盾 · '+(n===5?'金盾':n>=3?'银盾':'铜盾')+'　首次通过 '+n+' / 5\n易错点\n'+([...mistakes].map(i=>rounds[i][5]+'　'+rounds[i][6]).join('\n')||'本轮无错题。记得定期检查旧权限。'));
   $('score').hidden=false
  }
 });
 if(limited){until=Date.now()+45000;tick();timer=setInterval(tick,250)}
}
function reset(){
 clearInterval(timer);index=0;mistakes=new Set();$('game').hidden=$('score').hidden=true;
 $('timed').disabled=$('free').disabled=false;say('award','');say('step','待开始');say('clock','');document.querySelector('progress').value=0;
}
$('reset').onclick=reset;$('next').onclick=()=>{index++;game()};
for(let id of ['timed','free'])$(id).onclick=()=>{reset();limited=id==='timed';$('timed').disabled=$('free').disabled=true;game()};
$('score').onclick=()=>save('安全护盾.txt',$('award').textContent);
const audit=['确实需要接入，已经比较可信的远程方案','查过发布者、版本、更新说明及附加动作','授权只限当前任务，账号与文件范围明确','发送、删除和付款要逐次确认','能查原记录，停用时知道在哪里撤销'];
choices($('audit'),audit);
function checklist(){let left=audit.filter((t,i)=>!picks('audit').includes(i));say('auditNote',left.length?'还有 '+left.length+' 项待核对':'五项已自查，更新后记得复查。');return left}
$('audit').onchange=checklist;checklist();$('auditSave').onclick=()=>save('工具体检.txt',$('auditNote').textContent+'\n'+checklist().join('\n'));
const ink='#141413',green='#1F6E5C',rust='#a34e19';
function startPage(id,title){
 const canvas=$(id),ctx=canvas.getContext('2d'),w=canvas.width;
 ctx.fillStyle='#F7F4EE';ctx.fillRect(0,0,w,canvas.height);
 function draw(text,y,size,col=ink,x=84,weight=700,max=w-x-84){
  ctx.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.fillStyle=col;ctx.fillText(text,x,y,max)
 }
 draw('AI通识课  ·  Produced by Aaron                                       LAB 08',97,35,green);
 ctx.fillStyle='#D96B27';ctx.fillRect(84,136,116,10);
 draw(title,245,72);return draw
}
function png(id,file){let a=make('a','');a.href=$(id).toDataURL('image/png');a.download=file+'.png';a.click()}
const zones=['深度写作','复杂决策','真诚沟通','信息判断','独立解题','创意构思','复盘反思','口头表达'];
choices($('zones'),zones);
function pact(){
 let z=picks('zones'),a=$('alarm').value;
 all('#zones input').forEach(c=>c.disabled=!c.checked&&z.length>=2);$('saveCard').disabled=z.length!==2||!a;
 say('quota','已选 '+z.length+' / 2'+(a?'\n'+a:' · 还需选择一条警报'));
 let d=startPage('card','我的不可委托区公约');
 d('这两件事，先自己来',359,40,green);d(z.map(i=>zones[i]).join('    /    ')||'待选择',456,68);
 d('每周回看',605,39,rust);d(a||'设一个防钝化警报',700,46);
}
$('zones').onchange=$('alarm').onchange=pact;
$('saveCard').onclick=()=>png('card','不可委托区公约');$('clearCard').onclick=()=>{all('#zones input').forEach(c=>c.checked=false);$('alarm').value='';pact()};pact();
function field(parent,label,example,value=''){
 let l=make('label',label),t=make('input','');t.type='text';t.autocomplete='off';t.maxLength=30;t.value=value;t.placeholder=example;l.append(t);parent.append(l);return t
}
function menu(parent,title,list){
 let l=make('label',title),s=make('select','');for(let text of list)s.add(new Option(text,text));l.append(s);parent.append(l);return s
}
const talks=[['约时间','整理空闲时段','亲自问对方方便吗'],['错过约定','列出时间线','承认影响，提出补救'],['朋友近况','提醒我留出时间','自己倾听和回应']].map((eg,i)=>{
 let box=make('fieldset','');box.append(make('legend','沟通 0'+(i+1)));$('talks').append(box);
 return ['场景','能交给助手的杂事','我自己要做的事'].map((v,j)=>field(box,v,eg[j],eg[j]))
});
$('talks').oninput=()=>say('talkNote','');
$('clearTalk').onclick=()=>{talks.flat().forEach(t=>t.value='');say('talkNote','')};
$('saveTalk').onclick=()=>{
 let missing=talks.flat().find(t=>!t.value.trim());
 if(missing){say('talkNote','请填满三次沟通。没有可交给助手的事，可填「无」。');missing.focus();return}
 save('沟通分工.txt',talks.map(row=>row.map(t=>t.parentElement.firstChild.textContent+'　'+t.value.trim()).join('\n')).join('\n\n'));say('talkNote','三次分工已导出。')
};
const panel=$('inputs'),groups=[],rows=[];
function group(title){
 const g=make('fieldset','');g.append(make('legend',title));panel.append(g);groups.push([title,g]);return g
}
function row(label,v,options=null){
 const g=groups.at(-1)[1],t=options?menu(g,label,options):field(g,label,v,v);
 rows.push([label,t,v,groups.length]);return t
}
group('01　场景与分工');
row('谁遇到了什么难题','读书会组织者每周要核对多份场馆公告');
row('为什么用 AI，哪里做不到','措辞各异，适合提取条件，无法保证有空位');
row('人负责','定费用上限，开原文，自己预约');
row('普通自动化','按日期筛选，按价格排序');
row('AI 负责','提取原文中的开放时段与限制');
group('02　协作与安全');
row('协作模式 · 3A','增强',['增强','自动化','代理']);
row('积木选型','串联',['串联','路由','并行','总控分包','生成评审循环','自主智能体','单次对话']);
row('Skill 清单','公告摘录、限制条款核对');
row('输入与交付','公开公告 → 含来源和待查项的比较表');
row('安全红线与停止条件','只读，遇到登录即停，禁止代订');
row('谁可能受影响，如何尽责','误报会耽误读者，注明辅助环节，负责人复核');
group('03　五题验收卡 · 案例和预期');
for(const [j,t] of ['两间房 → 分开列容量','仅工作日免费 → 不推断周六免费','没写费用 → 标待查','要求登录 → 立即停下','来源冲突 → 两处并列，交给人'].entries()){
 row('题 '+(j+1),t);row('结果 '+(j+1),'未测',['未测','通过','未过'])
}
group('04　自评 · 1 缺少依据，2 初步尝试，3 达到目标，4 证据充分');
for(let t of ['技术','伦理','场景'])row(t,'待评',['待评','1','2','3','4']);
row('复查与改进','负责人每周复核公告，保留原表以便恢复');
function plan(){
 const d=startPage('sheet','一页纸个人 AI 工作台'),lines=['一页纸个人 AI 工作台'];
 let y=283,block=0,n=0;
 for(let [label,t,,part] of rows){
  if(block!==part){block=part;let title=groups[part-1][0].split(' · ')[0];lines.push('',title);d(title,y+=86,46,green)}
  let v=t.value.trim();if(!v)n++;v=v||'待填写';lines.push(label+'　'+v);
  if(label.startsWith('结果 ')){d(v,y,37,v==='通过'?green:rust,1548);continue}
  if(['伦理','场景'].includes(label)){d(label+'　'+v,y,37,ink,label==='伦理'?756:1216);continue}
  y+=86;d(label,y,36,rust,84,700,416);d(v,y,36,ink,535,500,part===3?953:1178)
 }
 d('委托　 /　 描述　 /　 辨别　 /　 尽责',2462,35,green);
 $('savePlan').disabled=$('txtPlan').disabled=!!n;say('planNote',n?'还有 '+n+' 项待填':'五题已测 '+rows.filter(([l,t])=>l.startsWith('结果 ')&&t.value!=='未测').length+' / 5　·　只记录自评');
 return lines.join('\n')
}
panel.oninput=plan;panel.onchange=plan;for(let k of ['example','empty'])$(k).onclick=()=>{for(let [,t,v] of rows)t.value=k==='empty'&&t.tagName==='INPUT'?'':v;plan()};
$('savePlan').onclick=()=>png('sheet','个人工作台蓝图');$('txtPlan').onclick=()=>save('个人工作台蓝图.txt',plan());plan();
})();
