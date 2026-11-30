export const meta = {
  name: 'agent-memory-poisoning-memory-trust-lifecycle-v2',
  article: 'knowledge/llm/production/agent-memory-poisoning.md',
  alt: 'Agent 记忆的信任生命周期。模型只能提出候选记忆，不能自动持久化。候选带断言、类型、主体、租户、来源、来源可信度、置信、允许用途和过期时间。运行时依次验证：来源（provenance 在摘要后仍可追溯）、范围（按租户、用户、Agent、用途、环境隔离，存储层强制过滤）、置信（来自来源规则，不是模型随口给的数字）、冲突（保留两个版本和来源，不静默覆盖）、审核。通过后才入库。安全与权限类记忆只能来自受信配置，禁止模型写入。检索时仍要验证：过期记录不进模型，低可信记忆不能触发写工具、身份变化或数据外发。发现投毒先撤销，让它不再被检索但保留证据；删除用于隐私合规，要连带清理嵌入、缓存、摘要和共享副本',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 180, h: 120, title: '候选记忆', sub: '模型只能提议\n带来源 · 用途\n· 过期时间', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[220, 180], [244, 180]] }));
  const g = [['来源', '摘要后\n可追溯'], ['范围', '按租户\n和用途'], ['置信', '按来源\n规则'], ['冲突', '留两版\n不覆盖'], ['审核', '高影响\n要人看']];
  g.forEach(([t, sub], i) => {
    const x = 244 + i * 100;
    s.push(k.box({ x, y: 120, w: 92, h: 120, title: t, sub, titleSize: 'label', tone: 'warn' }));
  });
  s.push(k.arrow({ points: [[736, 180], [760, 180]] }));
  s.push(k.box({ x: 760, y: 120, w: 160, h: 120, title: '记忆库', sub: '存储层强制\n租户过滤', titleSize: 'body', tone: 'ok', strong: true }));

  s.push(k.box({ x: 40, y: 270, w: 420, h: 96, title: '检索时仍要验证', sub: '过期记录不进模型\n低可信不能触发写工具、改身份、外发', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[840, 240], [840, 254], [250, 254], [250, 270]] }));
  s.push(k.box({ x: 500, y: 270, w: 200, h: 96, title: '撤销', sub: '不再被检索\n保留证据查原因', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 720, y: 270, w: 200, h: 96, title: '删除', sub: '连带嵌入、缓存\n摘要、共享副本', titleSize: 'label', tone: 'bad' }));

  s.push(k.box({ x: 40, y: 390, w: 880, h: 52, title: '安全与权限类记忆只来自受信配置，模型永远不能写', titleSize: 'label', tone: 'bad', strong: true }));

  return k.figure({
    h: 560,
    title: '记忆投毒：写入要验，检索还要验',
    subtitle: '“网页声称退款期 90 天”压缩成“退款期 90 天”，不可信断言就被洗白了',
    body: s.join('') + k.note({ x: 40, y: 466, w: 880, h: 60, lead: '撤销 ≠ 删除：', text: '撤销留证据用于调查，删除满足数据生命周期，两条路径要分开。' }),
  });
};
