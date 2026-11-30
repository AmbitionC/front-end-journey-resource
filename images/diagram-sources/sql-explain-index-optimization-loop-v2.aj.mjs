export const meta = {
  name: 'sql-explain-index-optimization-loop-v2',
  article: 'knowledge/data/sql/sql-index-optimize.md',
  alt: 'SQL 慢查询优化闭环。从慢查询出发，先在同一时间窗口核对瓶颈；用 EXPLAIN ANALYZE 看实际执行；比较估计行数和实际行数，偏差大先查它；定位原因：统计信息过期、对列用了函数、复合索引缺前导列；设计候选索引：复合索引、部分索引、覆盖索引；再测，对比执行计划和耗时。没有改善就回退索引，继续定位。另外两件事：如果索引筛完仍有两亿行，问题是输出本身太大，要改查询合同，比如分页、聚合或预计算；索引不是免费的，占空间、放大写入，索引越多写越慢',
};

export default (k) => {
  const s = [];
  const st = [['慢查询', '同一时间窗\n先核对瓶颈', 'muted'], ['EXPLAIN', 'ANALYZE 看\n实际执行', 'info'], ['行数偏差', '估计 vs 实际\n差得多先查它', 'warn'], ['定位原因', '统计过期\n函数 · 缺前导列', 'info'], ['候选索引', '复合 · 部分\n覆盖索引', 'accent'], ['再测', '对比计划\n和耗时', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 172], [x + 149, 172]] }));
  });
  s.push(k.arrow({ points: [[852, 214], [852, 250], [256, 250], [256, 214]], tone: 'warn', dashed: true }));
  s.push(k.text({ x: 300, y: 278, text: '没改善：回退这个索引，回到执行计划继续定位', size: 'label', tone: 'warn' }));
  s.push(k.box({ x: 40, y: 310, w: 430, h: 84, title: '输出本身太大', sub: '索引筛完仍有两亿行\n改查询合同：分页 · 聚合 · 预计算', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 490, y: 310, w: 430, h: 84, title: '索引不是免费的', sub: '占空间 · 放大写入\n索引越多，写得越慢', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 540,
    title: 'SQL 索引优化：看计划、找偏差、试索引、再测',
    subtitle: '候选索引可能不改善，要能回退',
    body: s.join('') + k.note({ x: 40, y: 426, w: 880, h: 64, lead: '看实际工作：', text: '重点是估计和实际行数的偏差，不只是用没用上索引。' }),
  });
};
