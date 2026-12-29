export const meta = {
  name: 'agent-logs-correlation-flow-v3',
  article: 'knowledge/llm/production/agent-logs.md',
  alt: 'Agent 结构化日志的关联与脱敏。网关、Agent Worker、工具网关、队列和后台任务都输出同一个日志信封：事实发生时间和采集观察时间、事件名、严重级别、服务、环境、runId、traceId、spanId、事件 ID、Schema 版本、结果，details 按事件类型扩展。Run ID 表达一次产品执行，Trace ID 表达因果传播，Span ID 表达当前操作，HTTP 调用、队列消息和工具调用都显式传播 Trace 上下文。日志在进入存储之前先过隐私过滤器：系统指令、消息、检索查询、工具参数和结果默认不进通用日志，只留分类、长度、摘要和引用。入库后按查询需求建索引；事件名、结果、服务等可作低基数聚合维度，Trace ID 与 Run ID 属于高基数字段，可按调查需求建立精确查找索引。调查从告警或投诉开始：用 Run ID 找生命周期事件，用 Trace ID 看调用瀑布，用 Span ID 聚焦某一步',
};

export default (k) => {
  const s = [];
  const src = ['网关', 'Agent Worker', '工具网关', '队列 / 后台任务'];
  src.forEach((t, i) => s.push(k.box({ x: 40, y: 120 + i * 58, w: 180, h: 48, title: t, titleSize: 'label', tone: 'muted' })));
  s.push(`<path d="M 220 144 H 240 M 220 202 H 240 M 220 260 H 240 M 220 318 H 240 M 240 144 V 318" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[240, 231], [270, 231]] }));
  s.push(k.box({ x: 270, y: 140, w: 230, h: 182, title: '统一信封', sub: '事件名 · 级别 · 结果\nrunId · traceId · spanId\n发生时间 · 观察时间\nSchema 版本 + details', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[500, 231], [530, 231]] }));
  s.push(k.box({ x: 530, y: 140, w: 170, h: 182, title: '隐私过滤器', sub: '在入库之前\n去掉指令、消息\n工具参数和结果\n只留分类与引用', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[700, 231], [730, 231]] }));
  s.push(k.box({ x: 730, y: 140, w: 190, h: 182, title: '日志存储', sub: '按查询需求索引\nRun/Trace ID 高基数', titleSize: 'label', tone: 'ok' }));

  s.push(k.text({ x: 40, y: 376, text: '调查路径', size: 'label', tone: 'muted' }));
  const inv = [['Run ID', '找这次执行的生命周期事件'], ['Trace ID', '看调用瀑布'], ['Span ID', '聚焦出问题的那一步']];
  inv.forEach(([t, sub], i) => {
    const x = 40 + i * 300;
    s.push(k.box({ x, y: 390, w: 270, h: 64, title: t, sub, titleSize: 'label', tone: 'accent' }));
    if (i < 2) s.push(k.arrow({ points: [[x + 270, 422], [x + 300, 422]] }));
  });

  return k.figure({
    h: 580,
    title: 'Agent 日志：一个信封，三层 ID，先脱敏再入库',
    subtitle: 'Run 表示一次执行，Trace 表示因果传播，Span 表示当前操作',
    body: s.join('') + k.note({ x: 40, y: 478, w: 880, h: 64, lead: '先入库再靠权限保护不行：', text: '原始敏感数据一旦进通用日志，就已经进了复制、备份和索引。' }),
  });
};
