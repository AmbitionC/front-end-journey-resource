export const meta = {
  name: 'agent-incident-response-detection-recovery-loop-v2',
  article: 'knowledge/llm/production/agent-incident-response.md',
  alt: 'Agent 事故响应的六个阶段：检测、分诊、止损、缓解、恢复、复盘。严重级别预先定义，由用户影响、数据与权限、不可逆副作用、扩散速度和恢复难度决定，单次高权限越权也可能是最高级。单一指挥：事故指挥统筹，操作负责人、沟通负责人和记录者分工。止损按可逆、影响面小和速度快排序：暂停特定工具或高风险动作、把 Agent 切只读、关闭故障版本、限制地区或租户、撤销令牌。证据保全和止损并行：建立只读事件包，包含告警、用户报告、配置和发布摘要、关键 Trace、审计事件、模型 Prompt 工具版本。恢复不是大盘变绿，要验证新危险动作已停止、在途任务已隔离、队列不再扩大、外部系统对账完成。沟通尽早说明已知事实、影响和下次更新时间。复盘无责，看系统为何允许合理的人类行动造成影响，纠正项有负责人并进入演练',
};

export default (k) => {
  const s = [];
  const st = [['检测', '告警 · 投诉', 'muted'], ['分诊', '定严重级别', 'info'], ['止损', '先降伤害', 'bad'], ['缓解', '修复或绕开', 'warn'], ['恢复', '验证后再宣布', 'accent'], ['复盘', '无责 · 纠正项', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 148;
    s.push(k.box({ x, y: 120, w: 132, h: 72, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 132, 156], [x + 148, 156]] }));
  });
  s.push(k.arrow({ points: [[846, 192], [846, 212], [106, 212], [106, 192]], dashed: true }));
  s.push(k.text({ x: 476, y: 232, text: '纠正项进入演练，下一次检测更早', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 256, w: 280, h: 120, title: '止损选项', sub: '暂停某个工具或高风险动作\nAgent 切只读 · 关故障版本\n限地区/租户 · 撤销令牌', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 340, y: 256, w: 280, h: 120, title: '证据并行保全', sub: '只读事件包：告警 · Trace\n审计 · 模型/Prompt/工具版本\n根因分析不阻塞止损', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 640, y: 256, w: 280, h: 120, title: '恢复要验证', sub: '危险动作已停 · 在途已隔离\n队列不再扩大\n外部系统已对账', titleSize: 'label', tone: 'accent' }));

  s.push(k.box({ x: 40, y: 396, w: 880, h: 52, title: '单一指挥：事故指挥统筹，操作 · 沟通 · 记录分工；首次通报说事实、影响和下次更新时间', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 570,
    title: 'Agent 事故响应：先止损，证据和根因并行',
    subtitle: '严重级别看影响、权限和不可逆性，不只看受影响请求数',
    body: s.join('') + k.note({ x: 40, y: 472, w: 880, h: 64, lead: '恢复不是大盘变绿：', text: '验证条件先写好，全部满足才宣布恢复。' }),
  });
};
