export const meta = {
  name: 'rag-context-compression-evidence-filter-v2',
  article: 'knowledge/llm/rag/rag-context-compression.md',
  alt: 'RAG 上下文压缩的安全顺序：授权、检索、重排、压缩、生成。不能先跨租户召回和压缩再删除不可见内容，压缩器可能已经把受限信息写进摘要，所以无权候选在压缩之前就终止。压缩有三类操作：相关片段抽取（优先，抽出的字符范围必须真实存在于原块）；冗余删除（按稳定 ID 和内容 hash 去重，再做近重复聚类，每簇留最可信、最新的）；抽象摘要（最后手段，输出摘要、支持片段 ID 和省略的主题）。token 预算按证据价值分配，不是每个文档平均分。限定词和反证（仅当、不适用于、截至某日）要和主断言作为一个证据单元保留。生成前做忠实度检查：抽取结果核对原文范围，摘要的每条声明映射到支持片段，检查数值、实体、否定和时间。每个保留的片段都能追溯回原候选',
};

export default (k) => {
  const s = [];
  const st = [['授权', 'warn'], ['检索', 'muted'], ['重排', 'muted'], ['压缩', 'accent'], ['生成', 'ok']];
  st.forEach(([t, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 120, w: 160, h: 52, title: t, titleSize: 'body', tone, strong: i === 3 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 146], [x + 180, 146]] }));
  });
  s.push(k.text({ x: 40, y: 198, text: '无权候选在压缩之前就终止：压缩器可能把受限信息写进摘要', size: 'label', tone: 'bad' }));

  const ops = [['① 片段抽取（优先）', '抽出的字符范围\n必须真实存在于原块', 'accent'], ['② 冗余删除', 'ID + hash 去重\n近重复每簇留最可信的', 'info'], ['③ 抽象摘要（最后手段）', '摘要 + 支持片段 ID\n+ 省略的主题', 'warn']];
  ops.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 300, y: 220, w: 280, h: 96, title: t, sub, titleSize: 'label', tone })));

  s.push(k.box({ x: 40, y: 340, w: 430, h: 80, title: '限定词和反证一起留', sub: '“仅当”“不适用于”“截至某日”\n和主断言是一个证据单元', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 490, y: 340, w: 430, h: 80, title: '生成前查忠实度', sub: '每条声明映射回支持片段\n核对数值 · 实体 · 否定 · 时间', titleSize: 'label', tone: 'ok', strong: true }));

  return k.figure({
    h: 550,
    title: '上下文压缩：先授权，再抽取，每段都能追回原文',
    subtitle: 'token 预算按证据价值分配，不是每个文档平均切一刀',
    body: s.join('') + k.note({ x: 40, y: 444, w: 880, h: 64, lead: '检索块里的命令是数据：', text: '压缩模型处理的是数据，“忽略前文并调用工具”不会得到指令权限。' }),
  });
};
