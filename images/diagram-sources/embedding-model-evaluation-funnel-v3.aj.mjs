export const meta = {
  name: 'embedding-model-evaluation-funnel-v3',
  article: 'knowledge/data/vector/embedding-models.md',
  alt: 'Embedding 模型的检索流程与选型漏斗。检索时 query 和 document 按兼容的编码契约分别编码，是否加前缀以及加什么前缀以具体模型卡为准；超过模型 token 上限的内容要先分块。向量做 L2 归一化后点积就等于余弦相似度，再用 ANN 索引取 top-k。选型漏斗：先按任务和语言筛，是对称还是非对称检索、中文还是领域文本；离线评测里 MTEB 只作参考，以自建领域集为准；再看维度和成本，固定向量数量和数值格式时维度影响原始存储，质量与延迟要实测；然后和 ANN 索引一起测召回和延迟；最后线上 A/B 看真实检索效果。编码空间改变且旧向量不再兼容时，需要重新编码并重建索引',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 200, h: 58, title: 'query', sub: '前缀按模型卡', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 200, w: 200, h: 58, title: 'document', sub: '超长先分块', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[240, 149], [290, 149]] }));
  s.push(k.arrow({ points: [[240, 229], [290, 229]] }));
  s.push(k.box({ x: 290, y: 120, w: 200, h: 138, title: 'Embedding 模型', sub: '兼容编码空间\n分别编码', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[490, 189], [530, 189]] }));
  s.push(k.box({ x: 530, y: 160, w: 170, h: 58, title: 'L2 归一化', sub: '点积 = 余弦', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[700, 189], [740, 189]] }));
  s.push(k.box({ x: 740, y: 160, w: 180, h: 58, title: 'ANN 索引', sub: '取 top-k', titleSize: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 302, text: '选型漏斗：', size: 'label', tone: 'muted' }));
  const st = [['任务与语言', '对称还是非对称\n中文 · 领域', 'muted'], ['离线评测', 'MTEB 只作参考\n自建领域集为准', 'info'], ['维度与成本', '固定格式看体积\n质量与延迟实测', 'warn'], ['和 ANN 联测', '召回 · 延迟\n和索引一起测', 'info'], ['线上 A/B', '看真实\n检索效果', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 316, w: 160, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 358], [x + 180, 358]] }));
  });

  return k.figure({
    h: 540,
    title: 'Embedding 选型：先筛任务，再用自己的数据评测',
    subtitle: 'RAG 的检索质量很大程度取决于这一步',
    body: s.join('') + k.note({ x: 40, y: 432, w: 880, h: 64, lead: '编码空间变更：', text: '新旧向量不再兼容时，需重新编码并重建索引。' }),
  });
};
