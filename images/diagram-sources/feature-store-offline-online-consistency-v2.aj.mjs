export const meta = {
  name: 'feature-store-offline-online-consistency-v2',
  article: 'knowledge/data/analysis/feature-store.md',
  alt: 'Feature Store 的离线和在线一致性。同一份特征定义（名称、实体键、事件时间戳、变换逻辑、TTL、版本）同时服务两条路径。离线路径：offline store 保存完整历史事件，训练时按时间点回放，point-in-time join 对每个样本取事件时间不晚于样本时间、且在 TTL 内的最近值。在线路径：物化任务把最新值写进 online store，毫秒级读取；推理服务按实体键读取，再加上请求时现算的特征。例子：样本时间是 10:00，9:00 的值可以用；10:30 的值是未来数据，用了就泄漏；超出 TTL 的旧值不能用。训练和服务的偏差常来自离线 SQL 和在线代码两套实现、时区、窗口边界和默认值不一致',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 300, y: 110, w: 360, h: 84, title: '同一份特征定义', sub: '实体键 · 事件时间戳 · 变换\nTTL · 版本 · owner', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[400, 194], [400, 222], [250, 222], [250, 250]] }));
  s.push(k.arrow({ points: [[560, 194], [560, 222], [710, 222], [710, 250]] }));
  s.push(k.box({ x: 40, y: 250, w: 420, h: 84, title: 'Offline store', sub: '完整历史事件\n训练时按时间点回放', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 500, y: 250, w: 420, h: 84, title: 'Online store', sub: '物化后的最新值\n毫秒级读取', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[250, 334], [250, 360]] }));
  s.push(k.arrow({ points: [[710, 334], [710, 360]] }));
  s.push(k.box({ x: 40, y: 360, w: 420, h: 84, title: 'Point-in-time join', sub: '取不晚于样本时间\n且在 TTL 内的最近值', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 500, y: 360, w: 420, h: 84, title: '推理服务', sub: '按实体键读取\n加上请求时现算的特征', titleSize: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 482, text: '例：样本时间是 10:00', size: 'label', tone: 'muted' }));
  [['9:00 的值', '可以用', 'ok'], ['10:30 的值', '未来数据，用了就泄漏', 'bad'], ['超出 TTL 的旧值', '太旧，不能用', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 496, w: 288, h: 58, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 690,
    title: 'Feature Store：一份定义，离线回放和在线服务对得上',
    subtitle: '价值是同一特征在训练和推理里可复用、可回放，不只是一个键值库',
    body: s.join('') + k.note({ x: 40, y: 586, w: 880, h: 64, lead: '训练—服务偏差：', text: '两套实现、时区、窗口边界和默认值不一致，线上效果就会掉。' }),
  });
};
