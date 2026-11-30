export const meta = {
  name: 'api-pagination-filtering-cursor-order-v2',
  article: 'knowledge/backend/api/api-pagination-filtering.md',
  alt: 'Cursor 分页的全过程。服务端先规范化过滤和排序：字段与操作符走允许列表，租户条件来自身份上下文，排序补上唯一的 id 作为 tie-breaker，得到 created_at、id 的稳定全序。第一页取 limit + 1 条，返回 limit 条，用最后一条的 created_at 和 id 生成不透明 cursor，cursor 里还绑定查询指纹（过滤、排序、租户）和版本并签名。下一页用 keyset 条件 (created_at, id) < (上一页最后的值) 读取，而不是 OFFSET。服务端校验签名、指纹和租户，换了过滤条件或租户的 cursor 直接拒绝。翻页期间新插入、排在 cursor 之前的记录不会塞进后续页造成重复，用户刷新第一页时才看到',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 250, h: 110, title: '① 规范化', sub: '字段/操作符走允许列表\n租户来自身份\nORDER BY created_at, id', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[290, 175], [320, 175]] }));
  s.push(k.box({ x: 320, y: 120, w: 280, h: 110, title: '② 第一页', sub: '取 limit + 1 条判断 hasNext\n最后一条 → nextCursor', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[600, 175], [630, 175]] }));
  s.push(k.box({ x: 630, y: 120, w: 290, h: 110, title: '③ 不透明 cursor', sub: '最后元组 (created_at, id)\n+ 查询指纹 + 版本，签名', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[775, 230], [775, 260]] }));

  s.push(k.box({ x: 460, y: 260, w: 460, h: 110, title: '④ 下一页：keyset 条件', sub: 'WHERE (created_at, id) < (:t, :id)\n校验签名 · 指纹 · 租户，不一致直接拒绝', titleSize: 'body', tone: 'ok', strong: true }));
  s.push(k.box({ x: 40, y: 260, w: 380, h: 110, title: 'OFFSET 的问题', sub: '翻页间插入一条，位置整体后移\n上一页最后一条在下一页重复出现', titleSize: 'body', tone: 'bad' }));

  s.push(k.box({ x: 40, y: 394, w: 880, h: 52, title: '翻页时新插入、排在 cursor 之前的记录不会混进后续页；刷新第一页才看到', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 560,
    title: 'Cursor 分页：稳定全序 + 不透明 cursor + keyset 条件',
    subtitle: '只按 created_at 排序不够：同一时间的多条记录必须用 id 打破平局',
    body: s.join('') + k.note({ x: 40, y: 470, w: 880, h: 60, lead: 'cursor 不是快照：', text: 'keyset 避免位置漂移，但不提供数据库快照，并发语义要在接口文档里写清。' }),
  });
};
