export const meta = {
  name: 'frontier-anthropic-scion-cache-tiers-v1',
  article: 'knowledge/frontier/frontier-anthropic-scion-source-control.md',
  alt: 'Scion 的三层缓存：每台机器上有一个 scion-daemon，整台机器共用一份本地缓存；每个区域有 scion-cache，从内存里直接返回对象；最上面是 scion-server，是权威来源，读取 Spanner 数据库或云存储。三层用同一套接口，每层缓存命中率都超过 99%，而且分层被严格执行，一个区域缓存出故障也不会把上游压垮。因为文件内容按哈希寻址、永不改变，任何一层都可以放心缓存。',
};

export default (k) => {
  const s = [];
  const tiers = [
    ['scion-server', '权威来源：读 Spanner 数据库或云存储', 'accent'],
    ['scion-cache（每个区域）', '从内存里直接返回文件和元数据', 'info'],
    ['scion-daemon（每台机器）', '整台机器上的 Agent 和任务共用一份缓存', 'muted'],
  ];
  tiers.forEach(([t, sub, tone], i) => {
    const y = 140 + i * 110;
    s.push(k.box({ x: 40, y, w: 520, h: 80, title: t, sub, titleSize: 'body', tone, strong: tone !== 'muted' }));
    if (i < 2) s.push(k.arrow({ points: [[300, y + 110], [300, y + 80]] }));
    s.push(k.text({ x: 580, y: y + 46, text: '命中率 > 99%', size: 'label', tone: 'ok', weight: 600 }));
  });
  s.push(k.box({ x: 720, y: 140, w: 200, h: 300, title: '为什么能缓存', sub: '文件按内容哈希寻址\n内容永远不变\n\n任何一层都能放心存\n不用做仓库维护', titleSize: 'body', tone: 'muted' }));
  return k.figure({
    h: 580,
    title: '三层缓存：99% 的请求不用找到源头',
    subtitle: '三层用同一套接口，分层严格隔离故障',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 64, lead: '效果：', text: '机器资源只要原来 git 镜像方案的约 1/200，CI 省下 25% 的 CPU。' }),
  });
};
