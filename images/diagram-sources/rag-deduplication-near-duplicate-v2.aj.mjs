export const meta = {
  name: 'rag-deduplication-near-duplicate-v2',
  article: 'knowledge/llm/rag/rag-deduplication.md',
  alt: 'RAG 语料去重的分层管线。先做版本化的规范化：解码、Unicode 归一、空白归一、去掉批准过的模板，但不删数字、否定词、日期和标题。精确重复用确定性 hash：字节 hash、规范化文本 hash、段落 hash。近重复由 MinHash 加 LSH、SimHash、语义向量三路只生成候选，不做最终决定。语义复核输出合并、分开或人工复查，并记下原因和信号。合并后选 canonical 作为检索代表，但簇内每个来源都保留 URI、时间、ACL、版本和 hash；canonical 只能在当前授权集合内选。误合并会隐藏版本差异、产生错误引用，通常比漏判风险更高',
};

export default (k) => {
  const s = [];
  const row = [['① 规范化', '版本化规则\n不删数字/否定/日期', 'muted'], ['② 精确 hash', '字节 · 规范化文本\n· 段落', 'info'], ['③ 近重复候选', 'MinHash+LSH\nSimHash · 向量', 'accent'], ['④ 语义复核', '合并 / 分开 / 人工\n记下原因', 'warn']];
  row.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 226;
    s.push(k.box({ x, y: 120, w: 202, h: 100, title: t, sub, titleSize: 'body', tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 202, 170], [x + 226, 170]] }));
  });
  s.push(k.text({ x: 492, y: 248, text: '近似算法只产生候选，不做最终决定', size: 'label', anchor: 'middle', tone: 'accent' }));
  s.push(k.arrow({ points: [[819, 220], [819, 280]] }));

  s.push(k.box({ x: 40, y: 280, w: 420, h: 120, title: '误合并（false merge）', sub: '新旧政策只差一个“不”字被并成一簇\n隐藏版本差异，引用出错：风险更高', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 500, y: 280, w: 420, h: 120, title: 'canonical：检索代表，不删来源', sub: '每个来源保留 URI · 时间 · ACL · 版本 · hash\n只在当前授权集合内选代表', titleSize: 'body', tone: 'ok', strong: true }));

  return k.figure({
    h: 530,
    title: 'RAG 去重：确定性的先合，近似的只当候选',
    subtitle: '重复会挤占 top-k，近似的新旧版本还会让模型混用冲突规则',
    body: s.join('') + k.note({ x: 40, y: 428, w: 880, h: 64, lead: '阈值分层：', text: '按文档类型和风险分别定，用标注集看误合并和漏判，不求一个全局数字。' }),
  });
};
