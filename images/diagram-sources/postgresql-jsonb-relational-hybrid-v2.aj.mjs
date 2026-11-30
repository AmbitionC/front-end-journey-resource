export const meta = {
  name: 'postgresql-jsonb-relational-hybrid-v2',
  article: 'knowledge/data/sql/postgresql-features.md',
  alt: 'PostgreSQL 中关系列和 JSONB 列的混合建模。同一行记录里，稳定、要约束的字段放关系列，比如 id、user_id、status、created_at，有类型、非空、外键约束；经常变化、各条不同的属性放 JSONB 列，比如偏好、标签、模型参数。关系列用 B-tree 索引，支持等值、范围和排序；JSONB 用 GIN 索引，支持 @> 包含查询和 ? 键存在查询。其他常用特性：全文搜索 tsvector、声明式分区、WITH RECURSIVE 递归查询图结构、LISTEN 和 NOTIFY 做轻量事件通知。JSONB 不能替代关系建模，需要约束、外键或频繁单独更新的字段应该放进列',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 880, h: 140, label: '同一行记录' }));
  s.push(k.box({ x: 56, y: 172, w: 416, h: 84, title: '关系列', sub: 'id · user_id · status · created_at\n有类型、非空、外键约束', titleSize: 'label', tone: 'info', strong: true }));
  s.push(k.box({ x: 488, y: 172, w: 416, h: 84, title: 'JSONB 列', sub: '偏好 · 标签 · 模型参数\n各条不同、经常变化', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[264, 270], [264, 300]] }));
  s.push(k.arrow({ points: [[696, 270], [696, 300]] }));
  s.push(k.box({ x: 56, y: 300, w: 416, h: 84, title: 'B-tree 索引', sub: '等值 · 范围 · 排序', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 488, y: 300, w: 416, h: 84, title: 'GIN 索引', sub: '@> 包含查询\n? 键是否存在', titleSize: 'label', tone: 'accent' }));
  [['全文搜索', 'tsvector\n加 GIN 索引'], ['声明式分区', '按时间或租户\n拆子表'], ['WITH RECURSIVE', '递归查询\n图和层级'], ['LISTEN / NOTIFY', '轻量事件通知\n不保证持久']].forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 224, y: 420, w: 208, h: 84, title: t, sub, titleSize: 'label', tone: 'muted' })));

  return k.figure({
    h: 640,
    title: 'PostgreSQL：关系列加 JSONB 混合建模',
    subtitle: '稳定字段进列，变化属性进 JSONB',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '边界：', text: '要约束、外键或常单独更新的字段放进列，JSONB 不替代关系建模。' }),
  });
};
