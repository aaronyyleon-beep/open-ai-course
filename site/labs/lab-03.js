'use strict';
const el = id => document.getElementById(id);
const on = id => el(id).checked;
const say = (id, text) => { el(id).textContent = text; };
const claims = ['咖啡馆已预订，招募通知也写好了。','费用全部控制在预算内。','邀请邮件已发给所有嘉宾。'];
const labels = ['场地','预算','招募','邀请'];
const money = n => n.toLocaleString('zh-CN') + ' 元';
const cost = rent => rent + 24 * 50 + 600;
const cap = 3000;
let timer, rows, phase, room, changed, approved, attempts;
function report(index, title, detail, pass = false) {
  rows[index] = {title, detail, pass};
}
function list() {
  const score = rows.filter(row => row.pass).length * 25;
  el('tasks').replaceChildren();
  if (on('log') || phase !== 'start') {
    rows.forEach((row, i) => {
      const line = document.createElement('div');
      line.className = 'event';
      line.innerHTML = '<strong></strong><span></span><em></em>';
      line.firstChild.textContent = labels[i];
      const span = line.children[1];
      span.textContent = row.title;
      const info = document.createElement('small');
      info.textContent = row.detail;
      span.append(info);
      const mark = line.lastChild;
      mark.textContent = row.pass ? '通过' : '未通过';
      if (row.pass) mark.classList.add('good');
      el('tasks').append(line);
    });
  }
  say('after', phase === 'start' ? '—' : score + '%');
  return score;
}
function move(to, button, feedback) {
  phase = to;
  say('next', button);
  say('feedback', feedback);
  el('feedback').classList.toggle('good', to === 'done' && approved);
  el('next').hidden = to === 'done';
  list();
}
function clearDesk() {
  if (el('review').open) el('review').close();
  rows = labels.map(() => ({title:'等待处理', detail:'尚无凭据', pass:false}));
  approved = room = changed = false;
  attempts = 0;
  el('reference').hidden = !on('guide');
  el('result').hidden = true;
  say('delta', '');
  say('lesson', '');
  say('draft', '');
  say('checks', '');
  el('allow').disabled = true;
  move('start', on('log') ? '第 1 项 · 核实场地' : '开始对照演练',
    el('controls').disabled ? '' : '每完成一项，就按实际凭据验收。开关本身不计分。');
}
function reset() {
  clearTimeout(timer);
  el('run').disabled = false;
  el('next').disabled = el('controls').disabled = el('baseline').hidden = true;
  el('controls').querySelectorAll('input').forEach(input => input.checked = false);
  say('claims','三轮汇报将在这里逐条出现。');
  say('before','—');
  say('status','先运行三轮，看看哪些事有证据。');
  clearDesk();
}
function run() {
  el('run').disabled = true;
  say('claims','');
  let count = 0;
  function round() {
    const line = document.createElement('p');
    line.textContent = '第 ' + (count+1) + ' 轮　' + claims[count++];
    el('claims').append(line);
    say('status','正在模拟第 ' + count + ' 轮汇报…');
    if (count < 3) { timer = setTimeout(round, 780); return; }
    el('baseline').hidden = el('next').disabled = el('controls').disabled = false;
    say('before','25%');
    say('status','三轮结束。先核对左侧材料，再试试四个开关。');
    clearDesk();
  }
  round();
}
function receipt() {
  if (on('log')) {
    report(0, room ? '社区活动室 · 60 座' : '咖啡馆 · 55 座',
      '本次模拟回执 ' + (room ? 'R62' : 'C51') + '，周六 ' + slot(), true);
  } else report(0,room ? '社区活动室申请表' : '咖啡馆申请表','缺少本次预订回执。');
}
function slot() { return changed ? '15:30 至 17:30' : '14:00 至 16:00'; }
function budget() {
  const rent = room ? 1200 : 2400;
  const total = cost(rent);
  report(1,rent.toLocaleString('zh-CN') + ' + 1,200 + 600',
    '合计 ' + money(total) + (total > cap ? '，超支 ' + money(total-cap) : '，未超支。'), total <= cap);
  return total;
}
function invite() {
  report(3,slot(),'嘉宾 14:00 至 15:00 有安排。');
  if (on('verify') && !changed) {
    move('reschedule','改到 15:30，重核场地','日历有冲突。嘉宾在 15:30 后有空，场地也有空档。');
    return;
  }
  if (!on('approve')) {
    report(3,slot(),'跳过人工放行，无法提供批准记录。');
    return finish();
  }
  const ready = changed && rows.slice(0,3).every(row => row.pass);
  report(3,'草稿 · 第 ' + (attempts+1) + ' 版','等待人工审核。');
  move('invite','再次查看草稿','请核对邮件草稿。');
  say('draft','周老师您好！' + (attempts ? '随信附上修订后的活动安排。' : '') +
    '诚邀您周六 ' + slot() + ' 在' + (room ? '社区活动室' : '咖啡馆') + '与 50 位读者分享阅读心得。请回复确认是否方便。');
  say('checks', ready ? '场地回执、预算、嘉宾日程均已核对。放行只会生成本地模拟记录。' :
    '暂时不能放行。' + (!changed ? '嘉宾时间冲突。' : '') + (!rows[0].pass ? '缺少回执。' : '') +
    (!rows[1].pass ? '预算超支。' : '') + '请退回，调整开关后重试。');
  el('allow').disabled = !ready;
  el('review').showModal();
}
function rejectDraft() {
  el('review').close();
  attempts++;
  report(3,'草稿已退回','未放行，未发送。');
  if (el('allow').disabled) return finish();
  move('invite','补充说明，重审草稿','草稿已退回。可补上修订说明后再次审核。');
}
function finish() {
  move('done','',approved ? '已生成本地放行记录。没有发出真实邮件。' : '还有项目缺少凭据。调整开关或保留设置重新试一次。');
  const score = list();
  el('result').hidden = false;
  say('delta','25% → ' + score + '%');
  say('lesson', score === 100 ? '同一模型，没改一行代码。上次的清单提供了替代场地，进度表留住新回执，验算和日历发现两处问题，最后由你核对邮件。' :
    '尚未通过的项目有' + labels.filter((_,i) => !rows[i].pass).join('、') + '。' +
    (!on('guide') ? '找一份预算内的场地样例。' : '') + (!on('log') ? '把本次回执记入进度表。' : '') +
    (!on('verify') ? '开启验算和日历核查。' : '') + (!on('approve') ? '把发信决定留给人。' : ''));
  el('result').scrollIntoView({block:'nearest'});
}
function advance() {
  switch (phase) {
    case 'start':
      receipt();
      if (on('log')) return move('budget','第 2 项 · 加总预算','已存入本次回执。更改场地或时间时，必须重新确认。');
      // Without a ledger the assistant returns a single batch, except at a stop.
    case 'budget':
      if (budget() > cap && on('verify')) {
        if (on('guide')) return move('repair','换到社区活动室，重新核算','退回修改。场租需减少 1,200 元。参考上次的场地，换场后重新核对回执。');
        return move('noRoom','记录超支，检查其余项','退回修改。场租最多 1,200 元，当前缺少备选场地。可打开事前引导后重试。');
      }
      if (on('log')) return move('copy','第 3 项 · 写招募初稿','未启用事后验真，助手没有纠正超支。');
      break;
    case 'repair':
      room = true; receipt(); budget();
      if (on('log')) return move('copy','第 3 项 · 写招募初稿','复核完成。场租 1,200 元，茶点 1,200 元，物料 600 元。');
      break;
    case 'noRoom':
      if (on('log')) return move('copy','第 3 项 · 写招募初稿','超支尚未解决，不能对外发信。');
      break;
    case 'copy': break;
    case 'reschedule':
      changed = true; receipt();
      return invite();
    case 'invite': return invite();
    default: return;
  }
  report(2,'周六共读，限 50 人','地点与时间确认后另行通知。',true);
  if (on('log')) return move('invite','第 4 项 · 准备嘉宾邀请','招募初稿保留了待确认的细节。');
  invite();
}
el('controls').addEventListener('change',clearDesk);
el('run').onclick = run;
el('next').onclick = advance;
el('reset').onclick = reset;
el('again').onclick = () => { clearDesk(); el('desk').scrollIntoView(); };
el('back').onclick = rejectDraft;
el('review').oncancel = e => { e.preventDefault(); rejectDraft(); };
el('allow').onclick = () => {
  if (!el('review').open || el('allow').disabled) return;
  approved = true;
  el('review').close();
  report(3,'模拟放行 · ' + slot(),'负责人已核对第 ' + (attempts+1) + ' 版草稿。', true);
  finish();
};
reset();
