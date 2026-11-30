export const meta = {
  name: 'rag-graph-rag-local-global-v2',
  article: 'knowledge/llm/rag/rag-graph-rag.md',
  alt: 'GraphRAG 的索引和两条查询路径。原始文档切成 TextUnit，从中抽取实体、关系和声明，经实体消歧合成实体图，再做社区检测，为每个社区生成社区摘要；社区摘要是派生内容，不是事实源。每个抽取对象都保存来源：sourceId、TextUnit ID、字符或页码范围、抽取模型和 Prompt 版本。局部查询针对具体实体，从实体出发沿图扩展到相邻实体和关系，再取回支持它们的 TextUnit；全局查询针对整个语料的主题，在社区摘要上做 map-reduce 汇总。两条路径的答案引用最终都回到原始文本，而不是只引用生成的摘要。confidence 只是抽取信号，不是真实性概率',
};

export default (k) => {
  const s = [];
  const chain = [['原始文档', 'muted'], ['TextUnit', 'muted'], ['实体 · 关系\n· 声明', 'info'], ['实体图', 'accent'], ['社区摘要\nDERIVED', 'warn']];
  chain.forEach(([t, tone], i) => {
    const x = 40 + i * 178;
    s.push(k.box({ x, y: 130, w: 150, h: 70, title: t, titleSize: 'body', tone, dashed: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 150, 165], [x + 178, 165]] }));
  });
  s.push(k.text({ x: 40, y: 224, text: '每个抽取对象都留来源：sourceId · TextUnit ID · 字符范围 · 抽取模型与 Prompt 版本', size: 'note', tone: 'sec' }));

  s.push(k.box({ x: 40, y: 260, w: 420, h: 120, title: '局部查询：问具体实体', sub: '从实体出发，沿图扩展到相邻实体和关系\n再取回支持这些关系的 TextUnit', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 500, y: 260, w: 420, h: 120, title: '全局查询：问整个语料的主题', sub: '在社区摘要上做 map-reduce 汇总\n摘要是派生的，只当线索', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[651, 200], [651, 244], [250, 244], [250, 260]], tone: 'accent' }));
  s.push(k.arrow({ points: [[829, 200], [829, 260]], tone: 'warn' }));

  s.push(k.arrow({ points: [[250, 380], [250, 410]] }));
  s.push(k.arrow({ points: [[710, 380], [710, 410]] }));
  s.push(k.box({ x: 40, y: 410, w: 880, h: 56, title: '答案引用都回到原始 TextUnit，不只引用生成的摘要', titleSize: 'body', tone: 'ok', strong: true }));

  return k.figure({
    h: 580,
    title: 'GraphRAG：图是派生索引，引用要回到原文',
    subtitle: '局部问题沿实体图走，全局问题读社区摘要；两条路的证据都落回文本',
    body: s.join('') + k.note({ x: 40, y: 490, w: 880, h: 60, lead: 'confidence 不是真实性概率：', text: '它只是一条抽取信号，重要关系要靠多证据或人工校验。' }),
  });
};
