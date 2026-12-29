export const meta = {
  name: 'distributed-id-strategy-compare-v2',
  article: 'knowledge/backend/storage/distributed-id.md',
  alt: '三种分布式 ID 方案对比：UUIDv4 用足够大的随机空间降低冲突概率、无时间顺序、不依赖中心，代价是索引写入分散；Snowflake 由时间戳、机器号和序列组成，单机内大致按时间递增，需要分配机器号并防时钟回拨；号段由发号库批量发一段，段内递增、跨实例不保证顺序，依赖发号库并可能跳号。生成后仍要靠数据库唯一约束兜底',
};
const COLS = [['UUID v4', 'info'], ['Snowflake', 'info'], ['号段', 'info']];
const ROWS = [
  ['唯一性策略', ['随机空间降低碰撞概率', '时间戳 + 机器号 + 序列', '发号库每次批一段']],
  ['有没有顺序', ['无序（v7 大致按时间）', '单机内大致按时间递增', '段内递增，跨实例不保证']],
  ['依赖中心吗', ['不依赖', '机器号要分配', '依赖发号库，可预取缓冲']],
  ['主要风险', ['索引写入分散、128 位', '时钟回拨', '发号库故障、重启跳号']],
];
export default (k) => {
  const xs = [220, 455, 690], w = 225, y0 = 120, rh = 72;
  const parts = COLS.map(([t, tone], i) => k.box({ x: xs[i], y: y0, w, h: 52, title: t, tone }));
  ROWS.forEach(([label, cells], r) => {
    const y = y0 + 70 + r * (rh + 12);
    parts.push(k.text({ x: 40, y: y + rh / 2 + 6, text: label, size: 'body', weight: 600 }));
    cells.forEach((c, i) => parts.push(k.box({ x: xs[i], y, w, h: rh, title: c, titleSize: 'label', tone: r === 3 ? 'bad' : 'default' })));
  });
  parts.push(k.note({ x: 40, y: 540, w: 880, h: 52, lead: '不管选哪种：', text: '落库时的唯一约束才是最后一道防线。' }));
  return k.figure({ h: 620, title: '分布式 ID：先问要不要有序，再选方案', subtitle: '在排序能力、协调成本和故障模式之间取舍', body: parts.join('') });
};
