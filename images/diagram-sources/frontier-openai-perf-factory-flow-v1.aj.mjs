export const meta = {
  name: 'frontier-openai-perf-factory-flow-v1',
  article: 'knowledge/frontier/frontier-openai-performance-factory.md',
  alt: 'OpenAI 性能工厂的回归排查流程：性能告警触发后自动开一个任务；一个 Codex Agent 去找根因；另一个独立的 Codex 会话专门尝试推翻这个诊断；通过后再由 Agent 提出修复，修复也要过一轮对抗审查；工程师审核、合并并部署；最后 Agent 验证指标是否恢复，恢复了就结案，没恢复就退回重查。三个多月里跟踪了 1700 多次排查，找到 600 多个根因；人工抽查 100 条根因建议，70% 判为准确。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['告警触发', '自动开任务', 'muted'],
    ['找根因', 'Agent', 'accent'],
    ['挑刺审查', '另一个 Agent', 'warn'],
    ['提修复', 'Agent', 'accent'],
    ['审核部署', '工程师', 'ok'],
    ['验证恢复', 'Agent', 'accent'],
  ];
  const w = 130, gap = 20;
  steps.forEach(([t, sub, tone], i) => {
    const x = 40 + i * (w + gap);
    s.push(k.box({ x, y: 150, w, h: 72, title: t, titleSize: 'body', sub, tone, strong: tone === 'warn' || tone === 'ok' }));
    if (i < steps.length - 1) s.push(k.arrow({ points: [[x + w, 186], [x + w + gap, 186]], tone: 'line' }));
  });
  s.push(k.arrow({ points: [[335, 222], [335, 262], [175, 262], [175, 222]], tone: 'warn' }));
  s.push(k.text({ x: 186, y: 290, text: '推翻了就打回去重查', size: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[855, 222], [855, 262], [695, 262]], tone: 'muted' }));
  s.push(k.text({ x: 690, y: 290, text: '没恢复：退回重查', size: 'label', tone: 'muted' }));
  [['1700+', '次排查（三个多月）', 'info'], ['600+', '个找到根因', 'accent'], ['70%', '根因判断准确（抽查 100 条）', 'ok']].forEach(([n, t, tone], i) => {
    const x = 40 + i * 300;
    s.push(k.panel({ x, y: 320, w: 280, h: 104, tone }));
    s.push(k.text({ x: x + 24, y: 374, text: n, size: 34, weight: 700, tone }));
    s.push(k.text({ x: x + 24, y: 404, text: t, size: 'label', tone: 'sec' }));
  });
  return k.figure({
    h: 560,
    title: '性能工厂：ChatGPT 一变慢，Agent 就去查',
    subtitle: '每一步都有人或另一个 Agent 把关',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 64, lead: '平均每天：', text: '17 次自动排查；目前的瓶颈反而是等工程师审核、合并修复。' }),
  });
};
