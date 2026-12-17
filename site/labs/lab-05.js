'use strict';
const el=id=>document.getElementById(id);
const write=(id,t)=>el(id).textContent=t;
const make=(kind,t='',cls='')=>{let item=document.createElement(kind);item.textContent=t;item.className=cls;return item};
const back=new URL(location.href).searchParams.get('from');
if(back==='19'){el('return').href='../lessons/19.html';write('return','← 返回第 19 课')}
function tab(){
 const target=location.hash==='#trigger'?'trigger':'sort';
 for(const id of ['trigger','sort']){
  el(id).hidden=id!==target;
  const a=document.querySelector('nav [href="#'+id+'"]');
  if(id===target)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
}
window.addEventListener('hashchange',tab);tab();
const names=['SKILL.md','references/','assets/','scripts/','垃圾桶'];
const deck=[
 ['什么是周报的百科定义',4,'助手通常已经知道什么是周报。留着这段会挤占核心指令的位置。'],
 ['仅跨境汇报才查的 20 页条款',1,'偶尔才用的细则，写清何时翻附录就够了。'],
 ['每次必走的四步写作流程',0,'每次都要走的步骤放在正文，打开手册就能照着做。'],
 ['一键合并 50 个部门数字表的小工具',3,'反复合并数据的固定操作可以交给脚本。'],
 ['公司固定四栏周报空白样板',2,'直接填进去的模板属于能复用的成品物料。'],
 ['封面上的名称和用途简介',0,'名称和用途放在主文件最前面的信息区，便于助手先看。'],
 ['每周都会踩坑的三个禁用词',0,'常犯的错写进正文。藏在附录里，助手可能犯错前根本想不到去翻。'],
 ['仅做年度汇报才用的指标词典',1,'写年报时按需查阅，普通周报用不到这本词典。'],
 ['输出给客户时套用的空白幻灯片',2,'要直接拿去填充的版式属于样板物料。'],
 ['自动检查合计数的小程序',3,'同一套算术检查适合放进可重复运行的工具里。'],
 ['重复写了十遍的「请认真负责」',4,'反复喊口号没给出检查标准，删掉就好。'],
 ['交付前必查的日期和金额单位',0,'每次出稿都要核实的标准，留在正文最稳妥。']
];
let pick,done;
function choose(i){
 if(done.has(i))return;
 pick=i;
 for(const btn of el('deck').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.i)===i));
 write('tip','已选「'+deck[i][0]+'」。请选择去处。');el('tip').className='alert';
}
function put(d,i=pick){
 if(!deck[i]||done.has(i)){write('tip','先点选一张纸。');return}
 const [title,dest,why]=deck[i];
 const good=dest===d;
 el('tip').className=good?'alert good':'alert';
 write('tip',(good?'放对了。':'再想想。')+why);
 if(!good)return;
 done.add(i);pick=null;
 const card=el('paper'+i);card.remove();
 el('bin'+d).querySelector('b').textContent=[...done].filter(n=>deck[n][1]===d).length+' 张';
 write('count',done.size+' / 12');
 if(done.size===deck.length){
  el('sorter').hidden=true;el('compare').hidden=false;scene(0);
  el('compare').focus();el('compare').scrollIntoView({block:'start'})
 }else if(document.activeElement.closest('#bins'))el('deck').firstElementChild.focus({preventScroll:true})
}
function reset(){
 done=new Set;pick=null;el('sorter').hidden=false;el('compare').hidden=true;
 write('count','0 / 12');write('tip','');el('deck').replaceChildren();el('bins').replaceChildren();
 deck.forEach(([t],i)=>{
  let btn=make('button',t);btn.draggable=true;btn.id='paper'+i;btn.dataset.i=i;btn.dataset.num=String(i+1).padStart(2,'0');
  btn.setAttribute('aria-pressed','false');btn.onclick=()=>choose(i);
  btn.ondragstart=e=>{choose(i);e.dataTransfer.setData('text/plain','paper'+i)};
  el('deck').append(btn)
 });
 names.forEach((name,i)=>{
  const btn=make('button');btn.id='bin'+i;btn.append(make('strong',name),make('b','0 张'));
  btn.onclick=()=>put(i);
  btn.ondragover=e=>{e.preventDefault();btn.classList.add('over')};
  btn.ondragleave=()=>btn.classList.remove('over');
  btn.ondrop=e=>{e.preventDefault();btn.classList.remove('over');if(e.dataTransfer.getData('text/plain')==='paper'+pick)put(i)};
  el('bins').append(btn)
 })
}
const scenarios=[
 ['① 开机启动',100,1,'只扫名称和简介，知道书架上有什么。'],
 ['② 中午吃啥',100,1,'午饭和周报无关，正文仍然合着。'],
 ['③ 常规周报',1400,4,'打开四步流程，取出公司样板，用小工具核数。'],
 ['④ 跨境周报',6400,5,'这一份还要翻跨境条款。附录也要占地方，按需加载不等于免费。']
];
function scene(i){
 const [,n,k,t]=scenarios[i];write('sum',n.toLocaleString('en-US'));write('reason',t);el('fill').style.width=(n/64)+'%';
 el('files').replaceChildren(...['封面 100','正文 800','样板 300','工具 200','附录 5,000'].map((f,j)=>make('span',f,j<k?'active':'')));
 Array.from(el('scenes').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)))
}
scenarios.forEach(([name],i)=>{let btn=make('button',name,'btn btn-ghost');btn.onclick=()=>scene(i);el('scenes').append(btn)});
deck.forEach(([t,d,why])=>{let p=make('p',t+' → '+names[d]);p.append(make('small',why));el('recap').append(p)});
el('reset').onclick=()=>{reset();el('paper0').focus()};reset();
const queries=[
 ['帮我分析桌面上的 q4_sales.csv，算一下各月利润率并做个柱状图。',true,'从业务数据中计算并画图。'],
 ['老板催着要看这张客户营收表，里面好多空缺数据，帮我清理一下画张图交差。',true,'没说文件类型，也是在做业务分析。'],
 ['刚导出一份 2026_orders.xlsx，先帮我挑出退货率前 3 的品类，再据此给我写 3 条复盘建议。',true,'多步请求里有分析订单的任务。'],
 ['帮我把这份 Excel 家庭预算表的第 5 行求和公式改一下，总报错。',false,'近亲题。修公式与销售分析目的不同。'],
 ['能不能把这份 CSV 里的客户名单每一行同步导入到我们的 CRM 系统里？',false,'近亲题。导入名单只做数据搬运。'],
 ['帮我看一眼这个 CSV 文件一共有几列，文件名叫什么？',false,'简单查询，基础工具就够了。'],
 ['各门店最近三周进账有点怪，帮我理清变化，用一张图讲讲原因。',true,'换成口语说法，目标仍然是找营收趋势。'],
 ['新客和回头客哪边贡献大？按成交记录分组，周一例会还需要几条建议。',true,'按客户类型分析并复盘。'],
 ['利润报表里那格显示错误，帮我把函数里的括号补好。',false,'有「利润」也可能只用修公式。'],
 ['把成交明细原样搬进新系统，不用改数据。',false,'有「成交」也可能只要同步。']
];
const standard='当用户要分析业务表格、销售、订单或客户营收时，使用本技能清洗数据、找趋势、画图并给出复盘建议。即使没提 CSV 或分析也适用。不处理修公式、同步导入或简单查看列数。';
el('example').querySelector('blockquote').textContent=standard;
function report(id,start,end,flags){
 let passed=0;el(id).replaceChildren();
 for(let j=start;j<end;j++){
  const [q,goal,why]=queries[j],ok=goal===flags[j];if(ok)passed++;
  let row=make('div','','event'),body=make('span',q);
  body.append(make('small',(goal?'应接':'应跳过')+' · '+why));
  row.append(make('em',(ok?'✓ ':'× ')+(flags[j]?'接单':'跳过'),ok?'good':''),body);el(id).append(row)
 }
 return passed
}
function grade(submit=false){
 const raw=el('desc').value,n=Array.from(raw).length,t=raw.trim();
 write('chars',n+' / 1024 字符');el('chars').className=n>1024?'warning':'';
 el('progress').style.width=Math.min(100,n/10.24)+'%';el('progress').className=n>1024?'over':'';
 const scope=/销售|业务|订单|营收|门店|成交|经营|业绩|客户|电商|利润/.test(t);
 const action=/分析|统计|利润|趋势|图|清洗|清理|洞察|汇总/.test(t);
 const call=/使用|调用|启用|请用|应当|用这个|用本|选用|激活|适用于/.test(t);
 const implicit=/即使|哪怕|没有提|不提|没说|没提|未提|无需|不必|口语|也要|也用|也适用/.test(t);
 const complex=/复盘|多步|建议|分组|排名|排序|对比|比较|排行|品类|分类/.test(t);
 const broad=/表格|表单|表文件|csv|excel|xlsx|数据|报表/i.test(t);
 const negative=t.split(/不(?:用|要|做|接|应|处理|包括|适用|负责|用于|涉及|触发|支持)|排除|跳过|除外|忽略|无需处理|避免|拒绝/).slice(1).join(' ');
 const fix=/公式|函数|修复|纠错/.test(negative),sync=/导入|同步|入库|搬运|迁移|导出|crm/i.test(negative);
 const simple=/简单|单步|几列|列数|文件名|查列|基础查询/.test(negative);
 const hints=[['明确指令',call],['描述业务目标',scope&&action],['覆盖口语请求',implicit],['划清边界',fix&&sync&&simple]];
 el('hints').replaceChildren(...hints.map(([k,v])=>make('span',k,v?'good':'')));
 const copy=[/q4_sales/i,/退货率/,/老板/,/2026_orders/i].filter(r=>r.test(t)).length>=2;
 let flags=copy?[true,true,true,false,false,false,false,false,true,true]:
 [scope&&action,scope&&action&&implicit,scope&&action&&complex,broad&&!fix,(broad||scope)&&!sync,broad&&!simple,
 call&&scope&&action&&implicit,call&&scope&&action&&complex,(broad||scope)&&!fix,(broad||scope)&&!sync];
 const score=report('public',0,6,flags);
 write('score',score+' / 6');el('example').hidden=true;el('final').hidden=!submit;el('locked').hidden=submit;
 el('result').className='alert';write('result','');el('answers').replaceChildren();
 if(!submit)return;
 const blind=report('answers',6,10,flags);write('blind',blind+' / 4');
 const pass=n<=1024&&score>=5&&blind===4;
 write('result','公开 '+score+'/6，闭卷 '+blind+'/4。'+(n>1024?'简介超出 1024 字符。请删短。':copy?'检测到背答案式过拟合！请用更通用的场景描述替代个案关键词。':pass?'通过！比较一下两版简介的使用范围。':'目标是公开至少 5/6，闭卷 4/4。根据漏接、错接的原因改一处，再试一次。'));
 if(pass){el('example').hidden=false;el('result').className='alert good'}
}
el('desc').oninput=()=>grade();el('exam').onclick=()=>grade(true);
el('again').onclick=()=>{el('desc').value=el('desc').defaultValue;grade();el('desc').focus()};grade();
