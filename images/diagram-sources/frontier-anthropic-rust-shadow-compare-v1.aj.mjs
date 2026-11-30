export const meta = {
  name: 'frontier-anthropic-rust-shadow-compare-v1',
  article: 'knowledge/frontier/frontier-anthropic-rust-api-migration.md',
  alt: '影子比对：用户请求照常交给线上的 Python 老系统，模型只调用一次，回答正常返回给用户；同时把同一份输入和模型输出复制给 Rust 新系统重算一遍，两边在每个中间步骤逐字节比较，不一致的地方只记录位置和长度形成指纹，不记录用户内容，再交给 Agent 去修。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 140, h: 70, title: '用户请求', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[180, 185], [220, 185]] }));
  s.push(k.box({ x: 220, y: 140, w: 210, h: 90, title: 'Python 老系统', sub: '线上真实处理', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[430, 185], [470, 185]] }));
  s.push(k.box({ x: 470, y: 140, w: 180, h: 90, title: '模型', sub: '只调用一次', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[650, 185], [700, 185]], tone: 'ok' }));
  s.push(k.box({ x: 700, y: 150, w: 220, h: 70, title: '回答正常返回用户', titleSize: 'body', tone: 'ok' }));

  s.push(k.arrow({ points: [[325, 230], [325, 300]], tone: 'info', dashed: true }));
  s.push(k.text({ x: 335, y: 272, text: '复制同一份输入', size: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[560, 230], [560, 300]], tone: 'info', dashed: true }));
  s.push(k.text({ x: 570, y: 272, text: '复制模型输出', size: 'label', tone: 'info' }));
  s.push(k.box({ x: 220, y: 300, w: 430, h: 80, title: 'Rust 新系统：影子重算', sub: '不对外返回，不重复计费', titleSize: 'body', tone: 'info', strong: true }));

  s.push(k.arrow({ points: [[435, 380], [435, 420]] }));
  s.push(k.box({ x: 220, y: 420, w: 430, h: 80, title: '每一步逐字节对比', sub: '拼提示词 · 分词 · 分拣输出 · 统计用量', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[650, 460], [700, 460]], tone: 'bad' }));
  s.push(k.box({ x: 700, y: 420, w: 220, h: 80, title: '差异指纹', sub: '第几步 · 第几段\n从第几个字节开始', titleSize: 'body', tone: 'bad' }));

  return k.figure({
    h: 620,
    title: '影子比对：老系统照常服务，新系统在旁边跟算',
    subtitle: '拿线上真实流量当考题，用户无感知；只记差异的位置，不看用户内容',
    body: s.join('') + k.note({ x: 40, y: 528, w: 880, h: 60, lead: '为什么不让两边各跑一遍：', text: '模型每次回答都不一样，还会重复扣费；所以只调一次，再把结果交给新系统重算。' }),
  });
};
