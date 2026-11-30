export const meta = {
  name: 'llm-conversation-state-authoritative-state-v2',
  article: 'knowledge/llm/dev/llm-conversation-state.md',
  alt: '会话状态分四种，权威在应用这边。业务状态如订单、工单、审批结果，由业务数据库负责；会话事件是用户输入、模型输出、工具调用、人工编辑和错误的追加式日志，带 sequence 和版本号；模型上下文是为本轮生成从权威状态挑出来的消息、摘要和检索片段，是有 token 预算、可随时重建的投影；供应商状态如响应链、conversation 或 interaction ID，只是减少传输的优化，不是唯一账本。一轮对话的提交顺序：读会话版本、权限和业务事实；用幂等键追加用户事件；按预算构造上下文；调模型并记下供应商引用；流式增量只做临时显示，完整终态才提交 assistant 事件；工具调用先写意图，再由有权限的执行器执行并记录结果；最后用期望版本提交，冲突时重新读取，决定重放还是分叉。多端和后台任务都从同一份事件日志构造自己的上下文。切换供应商、对象过期或用户要求删除时，应用要能独立完成授权、审计和恢复',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 420, h: 250, label: '应用持有的权威状态' }));
  s.push(k.box({ x: 56, y: 152, w: 388, h: 80, title: '业务状态', sub: '订单 · 工单 · 审批结果，业务库负责', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.box({ x: 56, y: 248, w: 388, h: 98, title: '会话事件日志', sub: '用户输入 · 模型输出 · 工具调用 · 人工编辑\n追加写，带 sequence 和版本号', titleSize: 'body', tone: 'accent', strong: true }));

  s.push(k.arrow({ points: [[460, 240], [520, 240]] }));
  s.push(k.box({ x: 520, y: 152, w: 400, h: 120, title: '模型上下文：本轮的投影', sub: '挑出的消息 · 摘要 · 检索片段\n有 token 预算，随时可以重建', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 520, y: 290, w: 400, h: 72, title: '供应商状态：只是优化', sub: '响应链、conversation ID，可能过期', titleSize: 'body', tone: 'muted', dashed: true }));

  s.push(k.text({ x: 40, y: 400, text: '一轮对话怎么提交', size: 'label', tone: 'muted', weight: 600 }));
  const st = ['读版本和权限', '幂等追加输入', '构造上下文', '调模型', '终态才提交回复', '按期望版本提交'];
  st.forEach((t, i) => {
    const x = 40 + i * 148;
    s.push(k.box({ x, y: 414, w: 132, h: 52, title: t, titleSize: 'label', tone: i === 5 ? 'warn' : 'muted' }));
    if (i < 5) s.push(k.arrow({ points: [[x + 132, 440], [x + 148, 440]] }));
  });

  return k.figure({
    h: 580,
    title: '会话状态：账本在应用，上下文只是投影',
    subtitle: '模型没有天然的记忆；它只看到本次请求带上的东西',
    body: s.join('') + k.note({ x: 40, y: 492, w: 880, h: 60, lead: '版本冲突时：', text: '重新读取，再决定重放还是分叉；流式增量只做临时显示，不当已提交的事实。' }),
  });
};
