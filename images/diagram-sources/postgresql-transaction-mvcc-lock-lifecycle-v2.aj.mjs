export const meta = {
  name: 'postgresql-transaction-mvcc-lock-lifecycle-v2',
  article: 'knowledge/backend/storage/postgresql-transaction.md',
  alt: 'PostgreSQL 转账事务的生命周期。参数校验和可缓存的计算放在事务外；BEGIN 之后先做快照读，MVCC 让读取者看旧版本，读不挡写；接着用 SELECT FOR UPDATE 按账户 ID 从小到大锁住两行，固定顺序减少死锁；UPDATE 写出新的行版本，旧版本保留给其他快照；COMMIT 之后再发通知。如果遇到死锁或序列化失败，这是可重试错误，必须整个事务重来：重新取快照、重新计算，而不是只重放最后一条 UPDATE。隔离级别：默认 Read Committed 每条语句取新快照，同一事务里两次查询可能不同；Repeatable Read 整个事务一个快照，适合只读报表；FOR UPDATE SKIP LOCKED 抢任务时跳过已被锁的行。transfer.id 唯一约束让重试多次也只生效一次',
};

export default (k) => {
  const s = [];
  const st = [['BEGIN', '校验和计算\n放在事务外', 'muted'], ['快照读', 'MVCC 读旧版本\n读不挡写', 'info'], ['FOR UPDATE', '按 ID 从小到大\n锁住两行', 'warn'], ['UPDATE', '写出新行版本\n旧版本保留', 'accent'], ['COMMIT', '提交之后\n再发通知', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[480, 214], [480, 262]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 400, y: 262, w: 340, h: 58, title: '死锁 / 序列化失败', sub: '可重试错误', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[400, 291], [120, 291], [120, 214]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 40, y: 344, text: '整个事务重来：重新取快照、重新计算', size: 'label', tone: 'bad' }));

  const iso = [['Read Committed（默认）', '每条语句取新快照\n两次查询可能不同', 'muted'], ['Repeatable Read', '整个事务一个快照\n适合只读报表', 'info'], ['SKIP LOCKED', '抢任务时跳过\n已被别人锁住的行', 'warn']];
  iso.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 360, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 580,
    title: 'PostgreSQL 事务：快照读、按序锁行、失败整体重试',
    subtitle: '普通读取靠快照和行版本，冲突写入靠行锁串行化',
    body: s.join('') + k.note({ x: 40, y: 472, w: 880, h: 64, lead: '幂等入口：', text: 'transfer.id 唯一约束让重试多次也只生效一次。' }),
  });
};
