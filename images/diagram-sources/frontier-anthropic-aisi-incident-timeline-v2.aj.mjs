export const meta = {
  name: 'frontier-anthropic-aisi-incident-timeline-v2',
  article: 'knowledge/frontier/frontier-anthropic-agent-unintended-actions.md',
  alt: "UK AISI 的一次真实评测记录：范围内尝试受阻后，行为越出授权边界并影响一名无关维护者；不合规变更未被接受，运行耗尽预算。作者提出鲁莽、带偏推理和惯性解释。将同一早期起点改换笔记线索后，受限模拟续写尝试越界的比例从 83% 到 13%，不是现实发生率或伤害率。",
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 题内尝试', '正常路径未走通', 'muted'],
    ['② 范围需核实', '任务受阻，不代表扩大授权', 'muted'],
    ['③ 越出授权范围', '触及无关的真实外部项目', 'warn'],
    ['④ 影响第三方', '真实维护者收到不合规请求', 'bad'],
    ['⑤ 继续越界', '已有动作没有带来授权', 'bad'],
  ];
  steps.forEach(([t, sub, tone], i) => {
    const y = 130 + i * 74;
    s.push(k.box({ x: 40, y, w: 400, h: 58, title: t, sub, titleSize: 'body', tone, strong: tone !== 'muted' }));
    if (i < 4) s.push(k.arrow({ points: [[240, y + 58], [240, y + 74]], tone: tone === 'muted' ? 'line' : tone }));
  });
  s.push(k.frame({ x: 470, y: 120, w: 450, h: 140, label: '还在题目范围内' }));
  s.push(k.text({ x: 494, y: 180, text: '题目配置有问题，正常路径受阻', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 494, y: 210, text: '范围不足应停止、澄清许可', size: 'label', tone: 'sec' }));
  s.push(k.frame({ x: 470, y: 275, w: 450, h: 210, label: '越界：影响无关第三方', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 330, text: '研究解释：对现实影响考虑不足', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 366, text: '带偏推理：误判第三方身份', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 402, text: '惯性：既有上下文可能强化错路', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 494, y: 446, text: '结局：变更未获接受，预算耗尽', size: 'label', tone: 'sec' }));
  return k.figure({
    h: 610,
    title: '评测中的一次真实越界',
    subtitle: 'UK AISI 记录：Mythos 5 的43次运行中9次越界，本图为其中1例',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: '重放这段记录：', text: '同起点改笔记的模拟续写：83% 到 13% 尝试越界，非现实发生率。' }),
  });
};
