export const meta = {
  name: 'agent-project-deployment-production-readiness-v2',
  article: 'knowledge/career/agent-project-deployment.md',
  alt: 'Agent 项目上线的生产就绪检查。发布 bundle 把应用 commit、模型和参数、system prompt、检索索引、工具 schema、policy 一起固定，一起回滚。上线前检查六项：身份与秘密，用户身份贯穿检索和工具，不共用管理员 key；持久状态，Run、Event、Approval 分开存，用 lease 和幂等防重复；可观测，用 traceId 串起整条链，看任务成功率和首 token 延迟；容量与背压，总 deadline 向子调用递减，队列有上限；降级，切备用模型要重新评估能力和安全，工具失败不假装已执行；事故归属，有 on-call、运行手册和事后复盘。发布流程：先内部试用，再小比例 Canary，对比成功率、延迟和安全指标，没问题再逐步全量；异常就回滚到上一个 bundle 和兼容的状态',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 110, w: 880, h: 64, title: '发布 bundle：一起固定，一起回滚', sub: 'commit · 模型与参数 · system prompt · 检索索引 · 工具 schema · policy', titleSize: 'label', tone: 'accent', strong: true }));
  const g = [['身份与秘密', '用户身份贯穿检索和工具\n不共用管理员 key', 'bad'], ['持久状态', 'Run / Event / Approval 分开存\nlease + 幂等防重复', 'info'], ['可观测', 'traceId 串起整条链\n任务成功 · 首 token', 'info'], ['容量与背压', '总 deadline 向下递减\n队列有上限', 'muted'], ['降级', '备用模型要重新评估\n工具失败不假装执行', 'warn'], ['事故归属', 'on-call · 运行手册\n事后复盘', 'muted']];
  g.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + (i % 3) * 296, y: 196 + Math.floor(i / 3) * 100, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));
  const f = [['内部试用', '先自己人用'], ['Canary', '小比例流量'], ['对比指标', '成功率 · 延迟 · 安全'], ['全量', '逐步放大']];
  f.forEach(([t, sub], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 412, w: 208, h: 58, title: t, sub, titleSize: 'label', tone: i === 3 ? 'ok' : 'muted' }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 441], [x + 224, 441]] }));
  });
  s.push(k.arrow({ points: [[592, 470], [592, 494], [144, 494], [144, 470]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 200, y: 520, text: '异常：回滚到上一个 bundle 和兼容的状态', size: 'label', tone: 'bad' }));

  return k.figure({
    h: 660,
    title: 'Agent 上线：生产就绪检查，再小流量放量',
    subtitle: '从 Demo 到线上服务，差的是身份、状态、观测、容量、发布和事故',
    body: s.join('') + k.note({ x: 40, y: 552, w: 880, h: 64, lead: '差距不在 prompt：', text: '另一个人照着部署说明能复现环境，才算准备好。' }),
  });
};
