export const meta = {
  name: 'typeorm-entity-relation-query-boundaries-v3',
  article: 'knowledge/backend/database/typeorm-entity.md',
  alt: 'TypeORM 实体关系和查询边界。User 实体有 id 和 email。Profile 用 @OneToOne 加 @JoinColumn 关联 User，是拥有方，外键 userId 存在这一侧；Order 用 @ManyToOne 关联 User，外键 userId 也存在 Order 这一侧。User 上的 @OneToMany 只是反向声明，不存列。关系的加载方式：eager 在常规 find 默认加载关联，容易查多；lazy 访问时才查，在循环里会变成 N+1；QueryBuilder 显式 join，按分页和关系基数核真实 SQL；事务用 manager 包住，保证多个 repository 操作在同一连接里。cascade 要慎用，级联保存和删除会悄悄改关联表，删除尤其要显式',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 330, y: 120, w: 300, h: 84, title: '@Entity User', sub: 'id · email', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 40, y: 262, w: 270, h: 84, title: 'Profile', sub: '@OneToOne + @JoinColumn\n外键 userId 存在这边', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 650, y: 262, w: 270, h: 84, title: 'Order', sub: '@ManyToOne\n外键 userId 存在这边', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[175, 262], [175, 162], [330, 162]] }));
  s.push(k.arrow({ points: [[785, 262], [785, 162], [630, 162]] }));
  s.push(k.text({ x: 340, y: 244, text: 'User 上的 @OneToMany 只是反向声明，不存列', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 40, y: 388, text: '关联怎么加载：', size: 'label', tone: 'muted' }));
  [['eager', 'find 默认加载\n容易查多', 'warn'], ['lazy', '访问时才查\n循环里 N+1', 'bad'], ['QueryBuilder join', '显式 join\n核实际 SQL', 'ok'], ['事务', 'manager 包住\n同一连接', 'info']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 402, w: 208, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 630,
    title: 'TypeORM：外键在哪一侧，关联怎么加载',
    subtitle: '装饰器把类映射成表，关系和加载策略决定查询次数',
    body: s.join('') + k.note({ x: 40, y: 518, w: 880, h: 64, lead: 'cascade 慎用：', text: '级联保存和删除会悄悄改关联表，删除尤其要显式。' }),
  });
};
