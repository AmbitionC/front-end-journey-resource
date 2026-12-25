export const meta = {
  name: 'pgvector-filter-ann-query-plan-v3',
  article: 'knowledge/data/vector/pgvector-usage.md',
  alt: 'pgvector 过滤查询由规划器按代价选择精确或近似路径。精确路径可以是顺序扫描，也可以先用关系索引筛选再算距离；HNSW 和 IVFFlat 走近似路径，过滤可能淘汰候选。1.0.0 默认开启 HNSW 迭代扫描，仍受扫描预算约束，不能保证足够 k 条。通过 EXPLAIN ANALYZE 检查真实行数、过滤和耗时，统计信息影响基数估计，过滤索引提供访问路径。',
};
export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 235, w: 180, h: 90, title: '查询', sub: '距离升序 + LIMIT k\n同一权限与版本过滤', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[220, 280], [250, 280]] }));
  s.push(k.box({ x: 250, y: 235, w: 180, h: 90, title: '规划器', sub: '按选择性与代价\n决定访问路径', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[430, 280], [500, 280]] }));
  s.push(k.arrow({ points: [[465, 280], [465, 170], [500, 170]] }));
  s.push(k.arrow({ points: [[465, 280], [465, 390], [500, 390]] }));
  [['精确路径', 'Seq / 关系索引筛选\n再计算距离', 'muted'], ['HNSW', '分层近邻图\n候选与扫描预算', 'accent'], ['IVFFlat', '训练聚类中心\n扫描选中的列表', 'muted']].forEach(([title, sub, tone], i) => {
    const y = 125 + i * 110;
    s.push(k.box({ x: 500, y, w: 230, h: 90, title, sub, titleSize: 'label', tone }));
    s.push(k.arrow({ points: [[730, y + 45], [780, y + 45]] }));
  });
  s.push(k.box({ x: 780, y: 125, w: 140, h: 310, title: '结果', sub: '按距离排序\n至多 k 条', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 40, y: 465, w: 430, h: 104, title: 'ANN 过滤后仍可能不足 k 条', sub: '1.0 默认 HNSW 迭代扫描\n扫描上限仍需按负载验证', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 465, w: 430, h: 104, title: '用 EXPLAIN ANALYZE 核对', sub: '统计信息影响估计，索引提供路径\n比较实际行数、过滤与耗时', titleSize: 'label', tone: 'muted' }));
  return k.figure({
    h: 700,
    title: '过滤加向量排序：先看真实计划',
    subtitle: 'pgvector 1.0.0 · 规划器可选精确或近似路径',
    body: s.join('') + k.note({ x: 40, y: 604, w: 880, h: 58, lead: '验证：', text: '固定数据和过滤，用精确近邻衡量 ANN 召回，再检查业务证据质量。' }),
  });
};
