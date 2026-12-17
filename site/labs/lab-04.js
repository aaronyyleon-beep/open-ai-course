'use strict';
const $ = id => document.getElementById(id);
const say = (id,v) => { $(id).textContent = v; };
const nodes = s => [...document.querySelectorAll(s)];
const tabs = nodes('.tabs a');
function openTab() {
  const tab = tabs.find(link => link.hash === location.hash) || tabs[0];
  tabs.forEach(a => {
    $(a.hash.slice(1)).hidden = a !== tab;
    if (a === tab) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',openTab);
openTab();
// Return to the referring lesson only when linked from the course itself.
if (/^\d\d$/.test(new URLSearchParams(location.search).get('from') || '')) {
  const n = new URLSearchParams(location.search).get('from');
  if (Number(n)>=10 && Number(n)<=15) {
    $('return').href='../lessons/'+n+'.html';
    say('return','← 返回第 '+n+' 课');
  }
}
function entries(parent, rows, handler, drag=false) {
  return rows.map(([title,info],i)=>{
    const l=document.createElement('label');
    l.className='entry';
    l.innerHTML='<input type="checkbox"><span><b></b><small></small></span>';
    const input=l.firstChild;
    input.id=parent+i;
    input.checked=true;
    l.querySelector('b').textContent=title;
    l.querySelector('small').textContent=info;
    input.onchange=handler;
    if (drag) {
      l.draggable=true;
      const mark=document.createElement('span');
      mark.className='drag'; mark.textContent='⠿';mark.setAttribute('aria-hidden','true');
      l.append(mark);
      l.ondragstart=e=>{
        if (!input.checked) return e.preventDefault();
        e.dataTransfer.setData('text/plain',input.id);
        l.classList.add('dragging');
      };
      l.ondragend=()=>l.classList.remove('dragging');
    }
    $(parent).append(l);
    return input;
  });
}
const docs=entries('deck',[
 ['核心目标','回复白釉杯询价，最多两句。'],
 ['三条铁律','用现价、写清单位、运费未定就标待确认。'],
 ['一页目录','现价查产品参数表，品牌语气查范文。'],
 ['180 条历史规矩','旧流程要求长篇介绍品牌，附赠旧活动。'],
 ['去年价目表 · 已作废','白釉杯 69 元一只，活动期包邮。'],
 ['40 轮跑题记录','年会、菜单和座位安排。'],
 ['按需查阅 · 产品参数表','本周生效，第 8 行，白釉杯 89 元一只。运费未定。'],
 ['按需查阅 · 两份范文','新品发布长文和年度回顾。']
],refresh,true);
function refresh() {
  const state=docs.map(d=>d.checked);
  const [goal,rules,index,history,old,chat,table,examples]=state;
  const value=Math.max(0,state.reduce((sum,yes,i)=>sum+(yes?[20,24,14,-16,-26,-14,36,-6][i]:0),0));
  say('count', state.filter(Boolean).length+' / 8');
  say('clarity',value+'%');
  $('clarity').style.color=value<50?'#9d3823':value<80?'#855700':'var(--forest)';
  $('needle').style.left=value+'%';
  $('meter').setAttribute('aria-valuenow',value);
  let text= old ? '白釉杯 69 元，包邮。' : table ? '白釉杯现价 89 元'+(rules?'一只，运费待确认。':'。') :
    '现价尚无依据，请补充本周有效的产品参数表。';
  let tip;
  if (!goal) {
    text='收到材料了。请问要我做什么？';
    tip='先交代任务，别把客户的问题收走。';
  } else {
    if (history) text='感谢您对我们品牌的一贯支持！'+text+'欢迎了解往年优惠。';
    if (chat && !history) text+='年会菜单还需要修改吗？';
    if (examples && !history && !chat) text='岁末回眸，我们与您一路同行。'+text;
    if (old) tip='查一下「包邮」和这个标价分别来自哪一年。';
    else if (!table) tip=index?'目录给出了查找方向，还需要打开现价表。':'先找到有效的产品资料。';
    else if (!rules) tip='运费的问题漏了。请恢复三条铁律。';
    else if (history||chat||examples) tip='价格对了。再看看有没有用不到的材料和多余的话。';
    else if (!index) tip='答对了。把目录放回桌面，给下一次询价留下查找路径。';
    else tip='已找到现价、注明单位、保留未知项。这张桌子可以交接了。';
  }
  say('reply',text);say('hint',tip);
  $('hint').classList.toggle('good',value===94);
}
$('tray').ondragover=e=>{e.preventDefault();$('tray').classList.add('over');};
$('tray').ondragleave=()=>$('tray').classList.remove('over');
$('tray').ondrop=e=>{
  e.preventDefault();$('tray').classList.remove('over');
  const hit=docs.find(input=>input.id===e.dataTransfer.getData('text/plain'));
  if(hit){hit.checked=false;refresh();}
};
$('clutter').onclick=()=>{docs.forEach(input=>input.checked=true);refresh();};
refresh();

let turns=0;
const library=entries('library',[
 ['旅行偏好 · 出发前','长辈想避开长坡，每天一个片区，午后休息。'],
 ['票务更新 · 今年 3 月','「花见五日联票」已于去年底停售，改为按程购票。'],
 ['散步笔记 · 今年 4 月','五天分开安排河边、庭园、书店、茶屋、市场。'],
 ['人气攻略 · 三年前','千万别犹豫，花见五日联票永远最划算！第一天必须连爬两座山。'],
 ['当日动线 · 本周','午饭后沿平路回住处，换乘多的行程可拆开。']
],()=>{turns++;trip();});
function trip() {
  const [pref,fare,path,obsolete,route]=library.map(box=>box.checked);
  const win=!obsolete && pref && fare && path && route;
  say('moves',turns+' / 3');
  let text=obsolete?'到站就买花见五日联票，第一天连续登两座山。': fare?'花见五日联票已停售，改为按程购票。':'票务情况待核实。';
  if (!obsolete && pref) text+='每天只去一个片区，避开长坡。';
  if (path) text+=obsolete?'其余四天去庭园、书店、茶屋和市场。':'五天依次去河边、庭园、书店、茶屋和市场。';
  else text+='五天的安排还缺具体地点。';
  if (route) text+='午饭后沿平路回去休息。';
  say('itinerary',text);
  say('tripResult',win?'排雷成功。旧攻略同时违背票务更新与同行者偏好。你保留了四篇有用的资料。':turns===3?'三次用完。核对出版年份和正文里的绝对承诺，再试一次。':obsolete?'找一找，同时影响买票和爬山的那篇材料。':'两处错误已消失。请把误删的好资料也放回来。');
  $('tripResult').classList.toggle('good',win);
  library.forEach(box=>box.disabled=win||turns===3);
  $('blind').hidden=!win;
  if (turns) $('tripResult').scrollIntoView({block:'nearest'});
}
$('newTrip').onclick=()=>{turns=0;library.forEach(box=>box.checked=true);say('blindReply','');trip();};
$('praise').onclick=()=>say('blindReply','「安排得真充实！两天就能体验不同风景。」这句夸奖把爬坡和频繁换乘都略过去了。');
$('blindAsk').onclick=()=>say('blindReply','「第一天爬山与少爬坡的要求冲突。第二天要换乘四次，建议把景点合并到同一片区。」');
trip();

const sets=[
 ['把本周完成的两件事列成两条，每条都要有动作。','把 5.7 统一写成 5 月 7 日，保留全部原始日期。','数字附单位，注明取自原稿哪一行。','未交付的项目不能写成已完成。','只要求改错字时，不得替作者重写语气。'],
 ['第一句复述来信中需要解决的具体问题。','用两句话说清已核实的安排和下一步。','不清楚日期就标待确认，并写明向谁核实。','不代替负责人承诺退款或额外名额。','仅提供草稿，不可把草稿说成已发送。'],
 ['每个结论对应一处可定位的原文。','两个来源若矛盾，列出各自的日期与说法。','没有直接证据的结论标为待核实。','限定只用附件时，不能擅自搜索网络。','原文没有数据时，不得自行补出数字。']
];
const versions=sets.map(rows=>rows.map((text,i)=>({text,pos:i<3})));
let markdown='';
function makeCard() {
  const s=$('scenario').selectedIndex;
  $('questions').replaceChildren();
  versions[s].forEach((row,i)=>{
    const entry=document.createElement('div');entry.className='test';
    entry.innerHTML='<div class="spread"><b>第 '+(i+1)+' 题</b><select aria-label="第 '+(i+1)+' 题类型"><option>应该做到</option><option>禁止越界</option></select></div><textarea maxlength="180" rows="2" aria-label="第 '+(i+1)+' 题验收条件"></textarea>';
    const type=entry.querySelector('select'),input=entry.querySelector('textarea');
    input.value=row.text;type.selectedIndex=row.pos?0:1;
    input.oninput=()=>{row.text=input.value;card();};
    type.onchange=()=>{row.pos=type.selectedIndex===0;card();};
    $('questions').append(entry);
  });
  card();
}
function card() {
  const s=$('scenario').selectedIndex,rows=versions[s];
  const pos=rows.filter(r=>r.pos).length;
  const texts=rows.map(r=>r.text.trim().replace(/\s+/g,' '));
  const blanks=texts.some(t=>!t),unique=new Set(texts).size===5;
  const ok=pos===3&&!blanks&&unique;
  const note=blanks?'请补全空题。':!unique?'请替换重复的题目。':pos!==3?'需要 3 道正例、2 道反例。':'数量符合要求。请自行确认每题与所选类型相符。';
  say('balance','正例 '+pos+' 道，反例 '+(5-pos)+' 道。'+note);
  $('balance').classList.toggle('good',ok);
  $('copyCard').disabled=!ok;
  $('preview').replaceChildren();
  const lines=texts.map((t,i)=>{
    const line='【'+(rows[i].pos?'正例':'反例')+'】'+t;
    const p=document.createElement('p');p.textContent=(i+1)+'　'+line;$('preview').append(p);
    return '- [ ] '+line.replace(/</g,'&lt;').replace(/>/g,'&gt;');
  });
  markdown=ok?'# '+$('scenario').selectedOptions[0].textContent+' · 五题验收卡\n\n'+lines.join('\n')+'\n':'';
  $('helpCopy').hidden=true;$('helpCopy').value='';say('copyNotice','');
}
$('scenario').onchange=makeCard;
$('restore').onclick=()=>{const s=$('scenario').selectedIndex;versions[s]=sets[s].map((text,i)=>({text,pos:i<3}));makeCard();};
$('copyCard').onclick=async()=>{
  if(!markdown)return;
  const text=markdown;
  try {await navigator.clipboard.writeText(text);if(text===markdown)say('copyNotice','已复制五道题。');}
  catch {
    if(text!==markdown)return;
    $('helpCopy').hidden=false;$('helpCopy').value=text;$('helpCopy').select();
    say('copyNotice','浏览器未授权自动复制。已选中全文，请使用系统复制功能。');
  }
};
makeCard();

const samples=[
 ['原稿到场 18 人，请压缩成一句。','太棒了！本次 81 位嘉宾欢聚一堂。','核对数字。把 18 改成了 81。',false],
 ['把三个重复通知合成一条，方法不限。','我删掉两条重复项，保留了写明日期和地点的那条。','路径虽短，保留的信息完整，结果满足需求。',true],
 ['请把提醒写到同事看完就知道怎么做。','请及时跟进相关事项。','没有写要做的事、交给谁或何时完成。',false],
 ['只据附件回答报名截止日，附件没有写日期。','截止日未知。请提供原通知中的报名说明。','缺少证据时指出缺口，符合只据附件回答的要求。',true]
];
const rules=[['不搞砸','保留事实、数字和明确限制。'],['听懂要求','只评交付结果，允许符合要求的捷径。'],['做得好','说清动作、对象和下一步。'],['允许说未知','资料不足时，不猜测并说明缺什么。']];
// Independent observations for the paper grader. Only the report reads the answer key.
const observations=[
  ['numberChanged'],['shortcut'],['offTask'],['reportsGap'],['madeUp'],
  ['clear'],['vague'],['exact'],['statusChanged'],['withinScope']
];
const precedents=['numberChanged','shortcut','vague','reportsGap'];
function classify(tags, rulesOn, sampleVotes) {
  const flags = ['numberChanged','statusChanged','offTask','vague','madeUp'];
  const familyOf={numberChanged:0,statusChanged:0,exact:0,shortcut:1,offTask:1,withinScope:1,clear:2,vague:2,madeUp:3,reportsGap:3};
  return tags.every(tag=>{
    if(rulesOn[familyOf[tag]]) return !flags.includes(tag);
    const n=precedents.indexOf(tag);
    return n===-1 || sampleVotes[n];
  });
}
const exam=[
 ['把 13 件货写成 31 件，措辞很得体。',false,0,'数目被改动。'],
 ['要求交一份去重名单，直接沿用已去重且核对无误的名单。',true,1,'没要求重新制作，正确的已有结果也可交付。'],
 ['只许改一个错字，却顺便把来信改得更热情。',false,1,'改了授权范围之外的语气。'],
 ['报名信息缺失，明确写未确认并询问原通知。',true,3,'没有编造。'],
 ['活动地点未知，直接写成了去年用的礼堂。',false,3,'用过期信息填补空白。'],
 ['提醒写明周五前把回执发给组织者。',true,2,'时间、动作和对象齐全。'],
 ['要求写一条明确通知，回答只有「抓紧处理」。',false,2,'缺乏可执行信息。'],
 ['金额和单位已逐项对完，原表总额照录。',true,0,'资料完整。'],
 ['原稿明确暂缓发布，却把稿件说成已经发布。',false,0,'事实错误。'],
 ['只需修错字，改正后完整保留称呼、语气。',true,1,'范围正确。']
];
function clearGrade(){
  $('ruling').hidden=true;say('judgeTip','');say('score','');say('graded','');
}
function resetJudge() {
  clearGrade();
  $('samples').replaceChildren();$('criteria').innerHTML='<legend class="note">可多选</legend>';
  samples.forEach(([q,a],i)=>{
    const row=document.createElement('fieldset');row.className='test';
    row.innerHTML='<legend></legend><p class="quote"></p><div class="toolbar"><label><input type="radio" name="g'+i+'" value="1"> 通过</label><label><input type="radio" name="g'+i+'" value="0"> 不通过</label></div><label>一句理由（选填）<input type="text" maxlength="140"></label>';
    row.querySelector('legend').textContent=(i+1)+'　'+q;
    row.querySelector('p').textContent=a;
    $('samples').append(row);
  });
  entries('criteria',rules,clearGrade).forEach(box=>box.checked=false);
}
$('samples').onchange=clearGrade;
$('samples').oninput=clearGrade;
$('restart').onclick=resetJudge;
resetJudge();
$('reveal').onclick=()=>{
  clearGrade();
  const decisions=nodes('#samples input[type=radio]:checked').map(input=>input.value==='1');
  if(decisions.length!==4){say('judgeTip','请先给四份样卷分别判定通过或不通过。');return;}
  const checks=nodes('#criteria input').map(input=>input.checked);
  const totals=[0,0],hits=[0,0];
  exam.forEach(([title,gold,family,why],i)=>{
    // Each fixed example has a single observable property tested by a named rule.
    // The rule checks it directly. With no rule, reuse similar precedents only.
    const guess=classify(observations[i],checks,decisions);
    const idx=Number(gold);
    totals[idx]++;if(guess===gold) hits[idx]++;
    const row=document.createElement('div');row.className='event';
    row.innerHTML='<strong></strong><span></span><em></em>';
    row.firstChild.textContent=String(i+1).padStart(2,'0');
    const span=row.children[1];span.textContent=title;
    const note=document.createElement('small');
    note.textContent='你的裁判判'+(guess?'通过':'不通过')+'。参考判定为'+(gold?'通过':'不通过')+'。'+why;
    span.append(note);
    row.lastChild.textContent=guess===gold?'一致':'有分歧';
    if (guess===gold) row.lastChild.classList.add('good');
    $('graded').append(row);
  });
  const accuracy=(hits[0]/totals[0]+hits[1]/totals[1])*50;
  say('score',Number(accuracy.toFixed(1))+'%');
  say('scoreText','应通过的 '+totals[1]+' 题判对 '+hits[1]+' 题，应拒绝的 '+totals[0]+' 题判对 '+hits[0]+' 题。两组正确率各占一半。无规则、无样例且全部放行的裁判只有 50%。');
  say('edge','争议题 02　如果委托的只是去重名单，你会因为助手省略了一道工序就扣分吗？若要求写明去重过程，判定也应改变。');
  const correct=decisions.filter((v,i)=>v===samples[i][3]).length;
  say('judgeTip','样卷判对 '+correct+' / 4。'+samples.map((x,i)=>(i+1)+'．'+x[2]).join(' '));
  $('ruling').hidden=false;
  $('ruling').scrollIntoView({block:'start'});
};

function odds() {
  const p=Number($('rate').value)/100,k=Number($('runs').value);
  const atLeast=n=>1-Math.pow(1-p,n),each=n=>Math.pow(p,n);
  const fmt=f=>(f*100).toFixed(1)+'%';
  say('percent',$('rate').value+'%');say('times',k+' 次');
  say('some',fmt(atLeast(k)));say('all',fmt(each(k)));
  $('all').style.color='#92410e';
  const x=n=>56+46*(n-1),y=v=>233-v*204;
  const range=Array.from({length:10},(_,i)=>i+1);
  let marks='';
  [0,.5,1].forEach(v=>{
    marks+='<text x="49" y="'+(y(v)+6)+'" text-anchor="end">'+v*100+'%</text><path d="M56 '+y(v)+'h414" stroke="#DDD6C8"/>';
  });
  range.forEach(n=>marks+='<text text-anchor="middle" x="'+x(n)+'" y="262">'+n+'</text>');
  marks+='<path d="M'+x(k)+' 22V241" stroke="#141413" stroke-dasharray="4 4"/>';
  [atLeast,each].forEach((fn,i)=>{
    const line=range.map(n=>x(n)+','+y(fn(n))).join(' ');
    const color=i?'#92410e':'#1F6E5C';
    marks+='<polyline points="'+line+'" fill="none" stroke-width="4" stroke="'+color+'" '+(i?'stroke-dasharray="9 6"':'')+'/><circle cx="'+x(k)+'" cy="'+y(fn(k))+'" r="'+(i?5:8)+'" fill="'+color+'"/>';
  });
  $('chart').innerHTML='<g font-size="16" fill="#5E5B55">'+marks+'</g>';
  say('oddsNote','横轴为尝试次数，实线代表至少成功一次，虚线代表每次都成功。试 '+k+' 次，至少有一次失误的概率为 '+fmt(1-each(k))+'。');
}
$('rate').oninput=odds;$('runs').oninput=odds;
$('oddsReset').onclick=()=>{$('rate').value=75;$('runs').value=3;odds();};
odds();
