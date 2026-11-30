export const meta = {
  name: 'agent-slo-error-budget-loop-v2',
  article: 'knowledge/llm/production/agent-slo.md',
  alt: 'Agent SLO 与错误预算的闭环。先从用户旅程定义好事件，例如用户提交文档后 30 秒内得到通过 Schema 校验、引用可追溯的摘要；SLI 包括任务成功、安全结果、延迟和成本，分母要写清用户取消、策略正确拒绝、测试流量和重复重试怎么算。SLI 汇入 SLO 目标和窗口，目标由用户期望、当前基线和业务成本决定。1 减去目标就是错误预算。用多窗口 burn rate 衡量预算消耗速度：1 倍表示窗口结束刚好用完，14 倍表示很快耗尽，短窗口抓突发、长窗口确认趋势。消耗速度驱动决策：正常时照常发布；燃烧快时告警和缓解；预算耗尽时按错误预算政策暂停非必要变更，把精力投入可靠性。按任务类型、风险级别、地区、模型、发布版本和租户切片，防止全局平均掩盖局部只有 80% 的情况。错误预算是决策输入，不是给团队排名的分数',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 230, h: 130, title: 'SLI：好事件', sub: '任务成功 · 安全结果\n延迟 · 成本\n分母写清楚', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[270, 185], [300, 185]] }));
  s.push(k.box({ x: 300, y: 120, w: 200, h: 130, title: 'SLO', sub: '目标 + 窗口\n例：99% / 28 天', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[500, 185], [530, 185]] }));
  s.push(k.box({ x: 530, y: 120, w: 170, h: 130, title: '错误预算', sub: '1 − 目标', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[700, 185], [730, 185]] }));
  s.push(k.box({ x: 730, y: 120, w: 190, h: 130, title: 'Burn rate', sub: '短窗口抓突发\n长窗口确认趋势', titleSize: 'body', tone: 'warn' }));

  s.push(k.arrow({ points: [[825, 250], [825, 280]] }));
  const d = [['燃烧正常', '照常发布', 'ok'], ['燃烧过快', '告警 · 缓解 · 回滚', 'warn'], ['预算耗尽', '暂停非必要变更\n投入可靠性', 'bad']];
  d.forEach(([t, sub, tone], i) => s.push(k.box({ x: 340 + i * 196, y: 280, w: 184, h: 84, title: t, sub, titleSize: 'label', tone })));
  s.push(k.box({ x: 40, y: 280, w: 280, h: 84, title: '切片防平均', sub: '任务 · 风险 · 地区 · 模型\n版本 · 租户', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 500,
    title: 'Agent SLO：从好事件到错误预算，再到发布决策',
    subtitle: '1 倍 burn rate = 窗口结束刚好用完；14 倍 = 很快耗尽',
    body: s.join('') + k.note({ x: 40, y: 390, w: 880, h: 64, lead: '预算是决策输入：', text: '它决定发不发、修不修，不是给团队排名或追责的分数。' }),
  });
};
