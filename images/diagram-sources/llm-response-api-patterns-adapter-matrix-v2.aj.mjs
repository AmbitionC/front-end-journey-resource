export const meta = {
  name: 'llm-response-api-patterns-adapter-matrix-v2',
  article: 'knowledge/llm/dev/llm-response-api-patterns.md',
  alt: '生成接口的应用分层。业务用例只表达任务和验收标准；生成服务负责路由、预算、工具权限、事件和观测，输入是统一的内容部件、指令、已获权工具和输出约束；供应商适配器把统一请求映射到 Chat、Responses、Messages 或 generateContent 等具体 API。供应商的流先变成统一事件：started、text 增量、工具调用就绪、item 完成、completed、failed，再交给 reducer 聚合成和非流式请求一样的结果。事件分别被四类消费者使用：界面渲染增量，工具执行器只订阅已就绪的调用，存储只在 item 或响应完成时提交，观测记录全部状态。适合归一化的是跨供应商稳定的概念：内容部件、工具 Schema、增量和终态、拒绝和截断、usage 和请求 ID；供应商独有的推理控制、缓存断点、后台模式通过受控的 providerOptions 出口传递，只允许生成基础设施使用。供应商 response ID 不能当应用的 conversation ID',
};

export default (k) => {
  const s = [];
  const L = [
    ['业务用例', '只说任务和验收标准', 'muted'],
    ['生成服务', '路由 · 预算 · 工具权限 · 事件 · 观测', 'accent'],
    ['供应商适配器', 'Chat / Responses / Messages / generateContent', 'info'],
  ];
  L.forEach(([t, sub, tone], i) => {
    const y = 124 + i * 82;
    s.push(k.box({ x: 40, y, w: 400, h: 64, title: t, sub, titleSize: 'body', tone, strong: i === 1 }));
    if (i < 2) s.push(k.arrow({ points: [[240, y + 64], [240, y + 82]] }));
  });
  s.push(k.box({ x: 40, y: 380, w: 400, h: 56, title: 'providerOptions：受控出口', sub: '供应商独有能力，只给基础设施用', titleSize: 'label', tone: 'warn', dashed: true }));
  s.push(k.arrow({ points: [[240, 352], [240, 380]], tone: 'warn', dashed: true }));

  s.push(k.arrow({ points: [[440, 320], [480, 320], [480, 192], [500, 192]] }));
  s.push(k.box({ x: 500, y: 124, w: 420, h: 136, title: '统一事件', sub: 'started · text 增量 · 工具调用就绪\nitem 完成 · completed · failed\nreducer 聚合成和非流式一样的结果', titleSize: 'body', tone: 'accent', strong: true }));
  const c = [['界面', '渲染\n增量'], ['工具', '只收就绪\n的调用'], ['存储', 'item 完成\n才提交'], ['观测', '记录全部\n状态']];
  s.push(`<path d="M 710 260 V 280 M 553 280 H 867" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  c.forEach(([t, sub], i) => {
    const x = 500 + i * 106;
    s.push(k.arrow({ points: [[x + 53, 280], [x + 53, 300]] }));
    s.push(k.box({ x, y: 300, w: 98, h: 80, title: t, sub, titleSize: 'label', tone: 'info' }));
  });

  return k.figure({
    h: 550,
    title: '生成接口：业务、服务、适配器分层，按事件对接',
    subtitle: 'Chat、Responses、Messages 字段在变；应用自己的生成契约不该跟着变',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 60, lead: '两个 ID 别混：', text: '供应商 response ID 不是应用的 conversation ID，一次会话可能分支、重试、跨供应商。' }),
  });
};
