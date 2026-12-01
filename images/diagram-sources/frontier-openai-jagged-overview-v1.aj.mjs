export const meta = {
  name: 'frontier-openai-jagged-overview-v1',
  article: 'knowledge/frontier/frontier-openai-research-acceleration-jagged.md',
  alt: 'OpenAI 从投入、过程、产出三头衡量 AI 给自家研究提了多少速。投入：每位研究员每天用掉的 Agent 工作量从 0.5 个工作日涨到 5.7 个，约十一倍。过程：人类要花 2 到 4 小时的研究任务，Agent 不靠人插手的估计成功率从 3 月的 23% 涨到 10 月的 46%；4 到 8 小时的任务从 13% 涨到 35%。产出：每位做实验的人记录的实验数是 2025 年基线的 1.68 倍。',
};

export default (k) => {
  const s = [];
  const cols = [
    { x: 40, label: '① 投入：用了多少 Agent', tone: 'info' },
    { x: 340, label: '② 过程：Agent 能独立干成多少', tone: 'accent' },
    { x: 640, label: '③ 产出：研究变快了吗', tone: 'ok' },
  ];
  cols.forEach((c) => s.push(k.panel({ x: c.x, y: 120, w: 280, h: 300, label: c.label, tone: c.tone })));
  s.push(k.text({ x: 60, y: 210, text: '0.5 → 5.7', size: 36, weight: 700, tone: 'info' }));
  s.push(k.text({ x: 60, y: 246, text: '每位研究员每天的 Agent 工作日', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 60, y: 300, text: '约 11 倍', size: 'heading', weight: 600 }));
  s.push(k.text({ x: 60, y: 340, text: '超过三分之二的人', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 60, y: 366, text: '每天高峰同时开 4 个以上 Agent', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 360, y: 184, text: '人要干 2~4 小时的任务', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 360, y: 222, text: '23% → 46%', size: 32, weight: 700, tone: 'accent' }));
  s.push(k.text({ x: 360, y: 290, text: '人要干 4~8 小时的任务', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 360, y: 328, text: '13% → 35%', size: 32, weight: 700, tone: 'accent' }));
  s.push(k.text({ x: 360, y: 384, text: '2026 年 3 月 → 10 月，不靠人插手', size: 'note', tone: 'muted' }));
  s.push(k.text({ x: 660, y: 210, text: '1.68 倍', size: 36, weight: 700, tone: 'ok' }));
  s.push(k.text({ x: 660, y: 246, text: '人均实验数，对比 2025 年基线', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 660, y: 310, text: '但想法大多还是人出的', size: 'label', weight: 600 }));
  s.push(k.text({ x: 660, y: 340, text: '受访研究员说，新模型的关键', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 660, y: 366, text: '想法大多来自人', size: 'label', tone: 'sec' }));
  return k.figure({
    h: 560,
    title: 'AI 给 OpenAI 的研究提了多少速',
    subtitle: '投入涨得最猛，能力在追，产出温和变快',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 64, lead: '注意：', text: '这些都是 OpenAI 的内部统计和估计，外部没法独立核实。' }),
  });
};
