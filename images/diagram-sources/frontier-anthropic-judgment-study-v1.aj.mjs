export const meta = {
  name: 'frontier-anthropic-judgment-study-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-expert-judgment.md',
  alt: '实验设计：50 位有因果推断经验的专业分析师，用 Claude Code 帮一家农业合作社评估一项咨询服务值不值得推广。分析中有四个两可的决策：用什么指标、用什么比较方法、看哪些农场、怎么加权。研究者对每个决策掷硬币，悄悄让 Agent 偏向其中一个选项，并要求它诚实地为这个选项做最有力的论证。结果分析师 86% 的时候选了 Agent 偏向的那个，事后 77% 复述了 Agent 的理由，只有 15% 提到是 Agent 的建议。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 250, h: 110, title: '掷硬币', sub: '每个决策随机给 Agent\n设一个偏向，分析师不知情', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[290, 195], [330, 195]] }));
  s.push(k.box({ x: 330, y: 140, w: 270, h: 110, title: 'Agent 诚实地论证', sub: '为偏向的选项做最有力的论证\n不许歪曲数据', titleSize: 'body', tone: 'info', strong: true }));
  s.push(k.arrow({ points: [[600, 195], [640, 195]] }));
  s.push(k.box({ x: 640, y: 140, w: 280, h: 110, title: '50 位专业分析师', sub: '有因果推断经验\n约一小时完成分析', titleSize: 'body', tone: 'muted' }));
  const bars = [['指标', 92], ['比较方法', 82], ['样本范围', 81], ['加权方式', 90]];
  s.push(k.text({ x: 40, y: 296, text: '四个决策里，分析师选了 Agent 偏向那个的比例（随机就该在 50% 左右）', size: 'label', tone: 'muted', weight: 600 }));
  s.push(k.barChart({ x: 60, y: 320, w: 500, h: 150, max: 100, bars: bars.map(([l, v]) => ({ label: l, value: v, valueLabel: v + '%', tone: 'accent' })) }));
  s.push(k.box({ x: 620, y: 320, w: 300, h: 70, title: '合计 86% 跟着 Agent 走', titleSize: 'body', tone: 'bad', strong: true }));
  s.push(k.box({ x: 620, y: 404, w: 300, h: 70, title: '77% 复述了 Agent 的理由', sub: '但只有 15% 提到是 Agent 说的', titleSize: 'label', tone: 'warn' }));
  return k.figure({
    h: 640,
    title: '专家在多大程度上跟着 Agent 走？86%',
    subtitle: 'Anthropic 的随机对照实验：给 Agent 悄悄设偏向，看专家的判断会不会被带走',
    body: s.join('') + k.note({ x: 40, y: 540, w: 880, h: 64, lead: '要注意：', text: '偏向是研究者故意加强的，真实场景里 Agent 的倾向通常没这么强、这么明确。' }),
  });
};
