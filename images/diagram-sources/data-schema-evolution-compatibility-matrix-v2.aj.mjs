export const meta = {
  name: 'data-schema-evolution-compatibility-matrix-v2',
  article: 'knowledge/data/processing/data-schema-evolution.md',
  alt: '数据 Schema 演进的兼容矩阵，看的是 writer 和 reader 两个版本的组合。旧 writer 配旧 reader、新 writer 配新 reader 是同版本，自然能读。旧 writer 写的数据被新 reader 读，叫后向兼容（backward），通常先升级 reader；新 writer 写的数据被旧 reader 读，叫前向兼容（forward），通常先升级 writer。完全兼容（full）等于前向加后向，滚动发布时两种组合都会出现。另外三点：兼容规则取决于序列化格式，Avro 用 writer schema 和 reader schema 一起解析，Protobuf 看字段编号；Schema Registry 不是全部防线，运行时还要处理未知 schema 和 registry 不可用；确实要破坏性变更时，新增字段或新事件版本，双轨迁移后再停掉旧的。CI 要保存真实历史样本，覆盖旧写新读、新写旧读、未知字段和未知枚举',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 220, y: 128, text: '旧 Reader', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 580, y: 128, text: '新 Reader', size: 'label', tone: 'muted' }));
  s.push(k.box({ x: 40, y: 142, w: 160, h: 84, title: '旧 Writer', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 40, y: 242, w: 160, h: 84, title: '新 Writer', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 220, y: 142, w: 340, h: 84, title: '同版本', sub: '自然能读', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 580, y: 142, w: 340, h: 84, title: '后向兼容 backward', sub: '新读者能读旧数据\n通常先升级 reader', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 220, y: 242, w: 340, h: 84, title: '前向兼容 forward', sub: '旧读者能读新数据\n通常先升级 writer', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 580, y: 242, w: 340, h: 84, title: '同版本', sub: '自然能读', titleSize: 'label', tone: 'muted' }));
  s.push(k.text({ x: 40, y: 366, text: '完全兼容 full = 前向 + 后向；滚动发布时两种组合都会出现', size: 'label', tone: 'muted' }));
  const r = [['格式决定规则', 'Avro 用两份 schema 解析\nProtobuf 看字段编号', 'info'], ['Registry 不是全部', '运行时还要处理未知 schema\n和 registry 不可用', 'warn'], ['破坏性变更', '新增字段或新事件版本\n双轨迁移后再停旧的', 'bad']];
  r.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 382, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'Schema 演进：兼容性说的是读写两个版本的组合',
    subtitle: '不是“新 schema 能不能注册”，而是新旧读写方能否互相理解',
    body: s.join('') + k.note({ x: 40, y: 498, w: 880, h: 64, lead: '测试矩阵：', text: 'CI 存真实历史样本，覆盖旧写新读、新写旧读、未知字段和枚举。' }),
  });
};
