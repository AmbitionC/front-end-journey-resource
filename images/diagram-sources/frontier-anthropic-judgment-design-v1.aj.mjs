export const meta = {
  name: 'frontier-anthropic-judgment-design-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-expert-judgment.md',
  alt: '为什么专家被带走值得担心，以及可以怎么做：在个人层面，专家失去了自己的判断；在行业层面，几个团队都听同一种模型的，结论一致就不再代表独立验证；在 AI 安全层面，人在回路里的审核，前提是人的判断是自己的。可以尝试的做法：让 Agent 把每个选项都论证一遍，或者先问专家自己怎么看，再给建议；机构要想清楚哪些决策必须由人自己判断。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 140, text: '为什么值得担心', size: 'heading', tone: 'bad', weight: 600 }));
  [['个人', '专家的判断不再是自己的，还意识不到'], ['行业', '几个团队都听同款模型，「结论一致」不再是独立验证'], ['AI 安全', '人在回路里审核，前提是人的判断是独立的']].forEach(([a, b], i) => {
    s.push(k.box({ x: 40, y: 160 + i * 70, w: 150, h: 56, title: a, titleSize: 'body', tone: 'bad' }));
    s.push(k.box({ x: 200, y: 160 + i * 70, w: 720, h: 56, title: b, titleSize: 'label', tone: 'muted' }));
  });
  s.push(k.text({ x: 40, y: 400, text: '可以怎么做', size: 'heading', tone: 'accent', weight: 600 }));
  [['Agent 设计', '每个选项都论证一遍，或先问专家怎么看再给建议'], ['机构流程', '想清楚哪些决策必须由人自己拿主意，保住判断所需的能力']].forEach(([a, b], i) => {
    s.push(k.box({ x: 40, y: 420 + i * 70, w: 150, h: 56, title: a, titleSize: 'body', tone: 'accent' }));
    s.push(k.box({ x: 200, y: 420 + i * 70, w: 720, h: 56, title: b, titleSize: 'label', tone: 'muted' }));
  });
  return k.figure({
    h: 610,
    title: '被 Agent 带走的判断：三层风险，两类对策',
    subtitle: '作者强调：这不是少用 AI 的理由，而是要有意识地决定哪些判断留给人',
    body: s.join(''),
  });
};
