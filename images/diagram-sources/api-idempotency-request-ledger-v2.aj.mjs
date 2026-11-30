export const meta = {
  name: 'api-idempotency-request-ledger-v2',
  article: 'knowledge/backend/api/api-idempotency.md',
  alt: '请求带着 Idempotency-Key 和请求指纹进入原子账本。账本里同一作用域的一个 key 只有一行：没有记录时，第一个请求用唯一约束插入成功，成为 owner，状态进入 IN_PROGRESS，执行一次业务副作用；完成后保存响应，状态变为 COMPLETED，结果不可变。之后再来的请求分三种：同 key 同指纹，重放已保存的响应；同 key 但指纹不同，返回稳定的 409 冲突，不覆盖也不重放；并发到达的相同请求遇到 IN_PROGRESS，在有限时间内等待，或返回 409、202 加状态地址。TTL 至少覆盖客户端最长重试、队列延迟和对账窗口；跨系统的副作用还需要下游幂等和对账。前提是账本和业务变更在同一数据库事务里原子提交',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 186, w: 170, h: 110, title: '请求', sub: 'Idempotency-Key\n+ 请求指纹', titleSize: 'body', tone: 'muted', strong: true }));
  s.push(k.arrow({ points: [[210, 241], [240, 241]] }));

  s.push(k.panel({ x: 240, y: 120, w: 440, h: 240, label: '原子账本：同一作用域里一个 key 一行' }));
  const st = [['ABSENT', '还没有记录', 'muted'], ['IN_PROGRESS', '首个请求\n成为 owner', 'warn'], ['COMPLETED', '响应已保存\n不可变', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 256 + i * 140;
    s.push(k.box({ x, y: 164, w: 128, h: 96, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 128, 212], [x + 140, 212]] }));
  });
  s.push(k.text({ x: 256, y: 296, text: '唯一约束或 compare-and-set 插入成功，', size: 'note', tone: 'sec' }));
  s.push(k.text({ x: 256, y: 320, text: '才算拿到执行权', size: 'note', tone: 'sec' }));

  const out = [
    ['同 key + 同指纹', '重放已保存的响应', 'ok', 120],
    ['同 key + 不同指纹', '409 冲突：不覆盖、不重放', 'bad', 208],
    ['并发撞上 IN_PROGRESS', '有界等待，或 409 / 202', 'warn', 296],
  ];
  out.forEach(([t, sub, tone, y]) => {
    s.push(k.arrow({ points: [[680, y + 32], [716, y + 32]], tone }));
    s.push(k.box({ x: 716, y, w: 204, h: 64, title: t, sub, titleSize: 'label', tone }));
  });

  s.push(k.box({ x: 40, y: 388, w: 430, h: 72, title: 'TTL 覆盖最长重试与对账窗口', sub: '过短会让迟到的重试再执行一次', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 490, y: 388, w: 430, h: 72, title: '跨系统副作用另算', sub: '下游也要幂等；结果未知先对账', titleSize: 'label', tone: 'info' }));

  return k.figure({
    h: 570,
    title: 'API 幂等：一个 key 绑定一个请求和一份结果',
    subtitle: '不是给响应加缓存，而是让重复请求都落到同一行账本上',
    body: s.join('') + k.note({ x: 40, y: 484, w: 880, h: 56, lead: '前提：', text: '账本和业务变更在同一数据库事务里原子提交，否则“一次效果”保证不了。' }),
  });
};
