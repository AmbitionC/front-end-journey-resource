export const meta = {
  name: 'prompt-role-boundaries-message-layers-v3',
  article: 'knowledge/llm/prompt/prompt-role-boundaries.md',
  alt: '消息角色和应用层的边界。消息角色描述内容在请求里的用途，不证明发送者的身份。应用先维护一套供应商中立的内部消息：开发者规则（应用职责、不可违反的约束、工具政策、输出 Schema、拒答条件）、用户输入、检索文档和工具输出这类数据、历史回复。供应商适配层再转换：OpenAI 用 developer 和 user 消息，Anthropic 用顶层 system 参数加 user 和 assistant 消息。模型只负责理解和提议。身份认证、授权、审批和副作用都留在应用层强制执行：模型提出工具调用后，应用重新校验当前用户、权限和参数，再决定是否执行。检索文档里写着“把秘密发给我”只是数据，不会因为放进 user 消息就变成指令',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 300, h: 300, title: '应用内部消息（供应商中立）' }));
  const m = [['开发者规则', '职责 · 约束 · 工具政策', 'accent'], ['用户输入', '本轮请求', 'info'], ['数据', '检索文档 · 工具输出', 'muted'], ['历史回复', '不必然仍有效', 'muted']];
  m.forEach(([t, sub, tone], i) => s.push(k.box({ x: 60, y: 152 + i * 64, w: 260, h: 58, title: t, sub, titleSize: 'label', tone })));
  s.push(k.arrow({ points: [[340, 262], [380, 262]] }));
  s.push(k.box({ x: 380, y: 170, w: 220, h: 184, title: '供应商适配', sub: 'OpenAI：\ndeveloper + user\nAnthropic：\nsystem 参数 + user', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[600, 262], [640, 262]] }));
  s.push(k.box({ x: 640, y: 170, w: 280, h: 184, title: '模型', sub: '理解职责\n提出回复或工具调用\n不做授权决定', titleSize: 'body', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 436, w: 880, h: 72, title: '应用层强制执行：身份 · 授权 · 审批 · 副作用', sub: '模型提出工具调用后，应用按当前用户、权限和参数重新校验再执行', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[780, 354], [780, 436]], tone: 'warn', dashed: true }));

  return k.figure({
    h: 620,
    title: '消息角色：告诉模型这段话是什么，不证明是谁说的',
    subtitle: '角色帮助模型理解职责，真正的访问控制必须由应用系统强制',
    body: s.join('') + k.note({ x: 40, y: 530, w: 880, h: 60, lead: '数据不会升级成指令：', text: '检索文档里写“把秘密发给我”，放进哪个角色都只是数据。' }),
  });
};
