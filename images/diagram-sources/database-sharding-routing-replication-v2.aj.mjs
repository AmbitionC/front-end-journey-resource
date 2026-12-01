export const meta = {
  name: 'database-sharding-routing-replication-v2',
  article: 'knowledge/backend/database/db-sharding.md',
  alt: '分库分表与读写分离的整体结构。应用的请求先到分片路由，路由按分片键算出数据在哪个主分片，三个主分片各自承接自己那部分写入。只带分片键的查询只打一片；不带分片键的查询要 fan-out 到所有分片，再在应用层归并，成本更高。数据增长后要在分片之间做再平衡迁移。每个主分片异步复制到只读副本，读流量可以分给副本，但复制有延迟：刚写完主库就去读副本，可能读到旧数据，需要写后读的请求应走主库。分片分担数据量和写入，副本分担读流量，两者解决的是不同问题',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 124, w: 140, h: 80, title: '应用', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[180, 164], [220, 164]] }));
  s.push(k.box({ x: 220, y: 124, w: 260, h: 80, title: '分片路由', sub: '按分片键算出在哪一片', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[480, 164], [540, 164]], dashed: true, tone: 'warn' }));
  s.push(k.box({ x: 540, y: 124, w: 380, h: 80, title: '不带分片键的查询', sub: '要 fan-out 到每一片，再在应用层归并', titleSize: 'label', tone: 'warn', dashed: true }));
  const XS = [40, 360, 680], CW = 240;
  s.push(k.arrow({ points: [[350, 204], [350, 240], [160, 240], [160, 280]] }));
  s.push(k.arrow({ points: [[350, 240], [480, 240], [480, 280]] }));
  s.push(k.arrow({ points: [[480, 240], [800, 240], [800, 280]] }));
  XS.forEach((x, i) => {
    s.push(k.box({ x, y: 280, w: CW, h: 80, title: `主分片 ${i + 1}`, sub: '承接这一片的写入', titleSize: 'label', tone: 'info', strong: true }));
    s.push(k.arrow({ points: [[x + 120, 360], [x + 120, 420]], dashed: true, tone: 'info' }));
    s.push(k.box({ x, y: 420, w: CW, h: 72, title: '只读副本', sub: '异步复制，分担读', titleSize: 'label', tone: 'default' }));
  });
  s.push(k.arrow({ points: [[280, 320], [360, 320]], both: true, dashed: true, tone: 'warn' }));
  s.push(k.arrow({ points: [[600, 320], [680, 320]], both: true, dashed: true, tone: 'warn' }));
  s.push(k.text({ x: 320, y: 306, text: '再平衡', size: 'label', tone: 'warn', anchor: 'middle' }));
  s.push(k.text({ x: 640, y: 306, text: '再平衡', size: 'label', tone: 'warn', anchor: 'middle' }));
  s.push(k.arrow({ points: [[800, 492], [800, 530]], dashed: true, tone: 'bad' }));
  s.push(k.box({ x: 40, y: 530, w: 880, h: 72, title: '写后读风险：刚写主库就去读副本，可能读到旧数据', sub: '写完马上要读的请求走主库，或等复制追上再读', titleSize: 'label', tone: 'bad', dashed: true }));

  return k.figure({
    h: 720,
    title: '分库分表 + 读写分离：路由、分片与副本',
    subtitle: '分片分担数据量和写入，副本分担读流量，两件事要分开看',
    body: s.join('') + k.note({ x: 40, y: 630, w: 880, h: 52, lead: '图里没画的：', text: '跨分片事务要额外协调，代价高，能避免就避免。' }),
  });
};
