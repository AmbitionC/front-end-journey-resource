export const meta = {
  name: 'pgvector-filter-ann-query-plan-v2',
  article: 'knowledge/data/vector/pgvector-usage.md',
  alt: 'pgvector 带过滤条件的向量查询执行路径。查询用 embedding <=> $1 计算距离，带 WHERE 过滤和 LIMIT k。查询规划器根据过滤选择性和代价估计选路：过滤条件很严或数据量小时走顺序扫描，计算精确距离；有向量索引时走 HNSW，参数 ef_search 越大召回越高；或走 IVFFlat，先选最近的 probes 个簇再扫描。三条路径最后都按距离排序返回前 k 条。两个坑：近似索引先给候选再过滤，过滤很严时候选会被筛光，返回不足 k 条，需要调大 ef_search 或 probes；用 EXPLAIN ANALYZE 核对走的是 Index Scan 还是 Seq Scan，并给过滤列建 B-tree 索引，让规划器估准基数',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 230, w: 200, h: 84, title: '查询', sub: 'embedding <=> $1\nWHERE + LIMIT k', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[240, 272], [264, 272]] }));
  s.push(k.box({ x: 264, y: 230, w: 200, h: 84, title: '查询规划器', sub: '看过滤选择性\n和代价估计', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[464, 272], [520, 272]] }));
  s.push(k.arrow({ points: [[492, 272], [492, 172], [520, 172]] }));
  s.push(k.arrow({ points: [[492, 272], [492, 372], [520, 372]] }));
  [['顺序扫描', '精确距离\n过滤严或数据少', 'muted'], ['HNSW 索引', '近似 · ef_search\n越大召回越高', 'info'], ['IVFFlat 索引', '近似 · probes\n先选簇再扫', 'info']].forEach(([t, sub, tone], i) => {
    const y = 130 + i * 100;
    s.push(k.box({ x: 520, y, w: 200, h: 84, title: t, sub, titleSize: 'label', tone }));
    s.push(k.arrow({ points: [[720, y + 42], [760, y + 42]] }));
  });
  s.push(k.box({ x: 760, y: 130, w: 160, h: 284, title: 'Top-k 结果', sub: '按距离排序\n返回前 k 条', titleSize: 'label', tone: 'ok', strong: true }));
  [['过滤后可能不足 k 条', '近似索引先给候选再过滤，过滤严时候选被筛光\n调大 ef_search / probes 或换顺序扫描', 'warn'], ['用 EXPLAIN ANALYZE 核对', '看是 Index Scan 还是 Seq Scan\n给过滤列建 B-tree，让规划器估准基数', 'info']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 444, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 664,
    title: 'pgvector：过滤加向量排序怎么执行',
    subtitle: '精确扫描和近似索引，由规划器按代价选',
    body: s.join('') + k.note({ x: 40, y: 558, w: 880, h: 64, lead: '调参：', text: '先用精确扫描算出标准答案，再拿它衡量近似索引的召回。' }),
  });
};
