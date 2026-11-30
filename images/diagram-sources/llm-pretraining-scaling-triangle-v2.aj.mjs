export const meta = {
  name: 'llm-pretraining-scaling-triangle-v2',
  article: 'knowledge/llm/basics/llm-pretraining.md',
  alt: '预训练的三角约束：模型参数量、训练 token 数和计算预算。计算预算固定时，扩大参数就会减少可训练的 token，增加 token 又要求足够的模型容量。Scaling Laws 观察到验证损失随参数、数据和计算呈经验幂律下降，可以用小规模试验外推；Chinchilla 研究发现当时很多大模型参数过多、训练 token 不足，支持模型和数据一起扩大。数据质量贯穿整个分配问题：收集与许可、质量过滤、去重、数据混合比例都会改变模型能力。三角中心是同一份计算下的最优分配，具体比例要用自己的数据和目标重新试验',
};

export default (k) => {
  const s = [];
  const P = [[480, 130], [220, 400], [740, 400]];
  s.push(`<path d="M 420 176 L 210 372 M 540 176 L 750 372 M 320 404 L 640 404" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.box({ x: 380, y: 112, w: 200, h: 64, title: '计算预算', sub: '固定的 GPU 小时', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.box({ x: 100, y: 372, w: 220, h: 64, title: '模型参数', sub: '容量够不够学', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 640, y: 372, w: 220, h: 64, title: '训练 token', sub: '看过多少数据', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 360, y: 266, w: 240, h: 76, title: '数据质量', sub: '过滤 · 去重 · 混合比例', titleSize: 'label', tone: 'ok' }));
  s.push(k.text({ x: 480, y: 438, text: '预算固定：参数多一点，token 就少一点', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 200, w: 230, h: 84, title: 'Scaling Laws', sub: '损失随参数、数据、计算\n呈经验幂律下降', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 690, y: 200, w: 230, h: 84, title: 'Chinchilla', sub: '很多大模型参数过多\ntoken 不足：一起扩大', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 570,
    title: '预训练：参数、数据、计算三者互相牵制',
    subtitle: '同一份计算怎么分给“更大的模型”和“更多的数据”，是预训练的核心决策',
    body: s.join('') + k.note({ x: 40, y: 470, w: 880, h: 64, lead: '规律是经验的：', text: '幂律可用来外推，但具体比例要用自己的数据重新试。' }),
  });
};
