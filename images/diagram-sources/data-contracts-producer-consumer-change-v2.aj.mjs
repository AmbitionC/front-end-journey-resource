export const meta = {
  name: 'data-contracts-producer-consumer-change-v2',
  article: 'knowledge/data/pipeline/data-contracts.md',
  alt: '数据契约的生产者、消费者和变更流程。生产者是 owner，最了解数据语义，对契约和 SLO 负责；数据契约写明稳定身份、owner、字段 schema、业务语义、主键、单位、质量 SLO 和变更流程；消费者声明自己用了哪些字段，用真实解析器验证生产者样本。CI 检查语法、兼容性、敏感标记，并跑消费者契约测试；运行时按 SLO 监控完整率、主键重复和 freshness。弃用而不是突然删除：先标记 deprecated 并公布替代字段，通过 lineage 和查询日志追踪还在用的人，到最后写入日停止产出，到删除日才删除。新旧组合都要演练：新 producer 配旧 consumer、旧 producer 配新 consumer',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 200, h: 112, title: 'Producer', sub: '数据的 owner\n最了解语义\n对契约和 SLO 负责', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[240, 186], [290, 186]] }));
  s.push(k.box({ x: 290, y: 130, w: 380, h: 112, title: '数据契约', sub: '身份 · owner · 字段 schema\n业务语义 · 主键 · 单位\n质量 SLO · 变更流程', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[670, 186], [720, 186]] }));
  s.push(k.box({ x: 720, y: 130, w: 200, h: 112, title: 'Consumer', sub: '声明用了哪些字段\n用真实解析器\n验证样本', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 270, w: 430, h: 84, title: 'CI：结构兼容', sub: '语法 · 兼容性 · 敏感标记\n消费者契约测试', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 490, y: 270, w: 430, h: 84, title: '运行时：实际履约', sub: '完整率 · 主键重复\nfreshness 按 SLO 监控', titleSize: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 392, text: '弃用而不是突然删除：', size: 'label', tone: 'muted' }));
  const dep = [['deprecated', '公布替代字段'], ['追踪使用者', 'lineage · 查询日志'], ['最后写入日', '停止产出'], ['删除日', '到期才删']];
  dep.forEach(([t, sub], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 406, w: 208, h: 58, title: t, sub, titleSize: 'label', tone: i === 3 ? 'bad' : 'warn' }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 435], [x + 224, 435]] }));
  });

  return k.figure({
    h: 610,
    title: '数据契约：生产者负责，消费者验证，变更走流程',
    subtitle: '不是一份只写字段名的 Wiki，而是可执行的承诺',
    body: s.join('') + k.note({ x: 40, y: 496, w: 880, h: 64, lead: '新旧组合都要演练：', text: '新 producer 配旧 consumer，旧 producer 配新 consumer。' }),
  });
};
