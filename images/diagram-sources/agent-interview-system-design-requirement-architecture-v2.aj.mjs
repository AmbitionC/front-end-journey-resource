export const meta = {
  name: 'agent-interview-system-design-requirement-architecture-v2',
  article: 'knowledge/career/agent-interview-system-design.md',
  alt: 'Agent 系统设计面试的答题框架，六步依次推进：前五分钟澄清需求（用户是谁、输出是草稿还是自动发送、用哪些数据和工具、风险等级）；定指标与 SLO（任务成功、引用支持、严重错误、首 token 和端到端延迟）；画端到端架构（网关、run 服务、编排与模型网关、带权限过滤的检索、工具网关与审批、事件流到 UI）；追踪一条请求（幂等创建 run、授权过滤检索、按 token 预算组装 prompt、流式 typed events、工具走策略和审批）；容量与成本估算（用 QPS、token 数、流式连接时长算）；最后讲故障和权衡（每种故障给检测、用户行为、恢复方式；单 Agent 优先，SSE 还是 WebSocket）。状态要拆开存：Thread、Run、Message、Checkpoint、Approval、Tool Operation；事件用 eventId 去重，外部写入用幂等键',
};

export default (k) => {
  const s = [];
  const steps = [['① 澄清需求', '用户 · 输出形式\n数据和工具\n风险等级', 'accent'], ['② 指标与 SLO', '任务成功率\n引用支持\n首 token 延迟', 'info'], ['③ 端到端架构', '网关 · 编排\n检索带 ACL\n工具走审批', 'info'], ['④ 追踪一条请求', '幂等建 run\n按预算拼 prompt\n流式事件', 'info'], ['⑤ 容量与成本', 'QPS × token\n流式连接数\n每任务成本', 'muted'], ['⑥ 故障与权衡', '检测 · 恢复\n单 Agent 优先\nSSE 还是 WS', 'warn']];
  steps.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 112, title: t, sub, titleSize: 'label', tone, strong: i === 0 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 186], [x + 149, 186]] }));
  });
  s.push(k.text({ x: 40, y: 282, text: '状态拆开存：事件用 eventId 去重，外部写入用幂等键', size: 'label', tone: 'muted' }));
  ['Thread', 'Run', 'Message', 'Checkpoint', 'Approval', 'Tool Operation'].forEach((t, i) => s.push(k.box({ x: 40 + i * 149, y: 298, w: 135, h: 52, title: t, titleSize: 'label', tone: 'muted' })));

  return k.figure({
    h: 490,
    title: 'Agent 系统设计面试：六步答题框架',
    subtitle: '先定义用户结果与权限，再画控制流和数据流',
    body: s.join('') + k.note({ x: 40, y: 382, w: 880, h: 64, lead: '每个组件都要讲：', text: '它的容量、会怎么失败、状态存在哪、怎么观测。' }),
  });
};
