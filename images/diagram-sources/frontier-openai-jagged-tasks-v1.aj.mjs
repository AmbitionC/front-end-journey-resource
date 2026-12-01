export const meta = {
  name: 'frontier-openai-jagged-tasks-v1',
  article: 'knowledge/frontier/frontier-openai-research-acceleration-jagged.md',
  alt: '不同研究任务上，Agent 不靠人插手的估计成功率差别很大：监控训练 79%，回答技术问题 72%，发起训练 35%，搭建评测和强化学习环境 29%，写推理和服务代码 25%。按大类看，沟通类 69%，分析类 58%，动手搭建类 43%。高的和低的差了三倍，低的那几项会成为整体提速的瓶颈。',
};

export default (k) => {
  const bars = [
    { label: '监控训练', value: 79, tone: 'ok' },
    { label: '回答技术问题', value: 72, tone: 'ok' },
    { label: '发起训练', value: 35, tone: 'warn' },
    { label: '搭评测环境', value: 29, tone: 'bad' },
    { label: '写推理代码', value: 25, tone: 'bad' },
  ].map((b) => ({ ...b, valueLabel: `${b.value}%` }));
  const s = [];
  s.push(k.barChart({ x: 60, y: 150, w: 600, h: 240, bars, max: 85, gap: 28 }));
  s.push(k.panel({ x: 700, y: 140, w: 220, h: 290, label: '按大类看', tone: 'accent' }));
  [['沟通', '69%', 'ok'], ['分析', '58%', 'ok'], ['动手搭建', '43%', 'warn']].forEach(([t, v, tone], i) => {
    const y = 210 + i * 72;
    s.push(k.text({ x: 724, y, text: t, size: 'body' }));
    s.push(k.text({ x: 896, y, text: v, size: 'heading', weight: 700, tone, anchor: 'end' }));
  });
  s.push(k.text({ x: 724, y: 410, text: '会动手的最弱', size: 'label', tone: 'warn' }));
  return k.figure({
    h: 560,
    title: '「锯齿」：有的活 AI 干得很好，有的还不行',
    subtitle: '各类研究任务上，Agent 不靠人插手的估计成功率（2026 年 8 月 1 日到 10 月 18 日）',
    body: s.join('') + k.note({ x: 40, y: 462, w: 880, h: 64, lead: '短板决定上限：', text: '最弱的那几项会卡住整体提速，就像木桶装多少水看最短的板。' }),
  });
};
