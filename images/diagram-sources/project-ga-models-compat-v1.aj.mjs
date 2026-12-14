export const meta = {
  name: 'project-ga-models-compat-v1',
  article: 'project/general-agent/ga-models.md',
  alt: '左边是项目里已有的 Claude Code 配置：CLAUDE.md、技能、斜杠命令、子 Agent、权限和钩子、.mcp.json、插件，经过兼容层翻译成内核自己的项目说明、技能、命令、可点名的子 Agent、权限规则、钩子和 MCP 工具。右边是模型路由：主循环走主模型，写摘要、子任务、核验走便宜模型，主模型出错按顺序换备用模型；路由下面只有两个客户端，OpenAI 兼容接口接 DeepSeek、通义千问、Kimi、智谱、Gemini、Ollama，Anthropic 接口接 Claude。',
};

export default (k) => {
  const s = [];
  // 左：Claude Code 的配置 → 兼容层
  const SRC = [
    ['CLAUDE.md', '含 @ 引用'],
    ['.claude 技能和命令', 'skills · commands'],
    ['.claude/agents', '有名字的子 Agent'],
    ['settings.json', '权限 · 钩子'],
    ['.mcp.json · 插件', '工具服务 · 打包'],
  ];
  const ys = [150, 222, 294, 366, 438];
  SRC.forEach(([t, sub], i) => {
    s.push(k.box({ x: 40, y: ys[i], w: 200, h: 58, title: t, sub, titleSize: 'body', tone: 'muted' }));
    s.push(k.arrow({ points: [[240, ys[i] + 29], [272, ys[i] + 29]], tone: 'warn' }));
  });
  s.push(k.box({ x: 274, y: 150, w: 130, h: 346, title: '兼容层', sub: '翻成内核\n认识的东西\n\n翻不过来的\n逐条提示', tone: 'warn' }));
  s.push(k.arrow({ points: [[404, 323], [440, 323]], tone: 'warn' }));

  // 中：内核
  s.push(k.box({ x: 442, y: 222, w: 160, h: 202, title: 'Agent 内核', sub: '执行循环\n权限校验\n钩子 · 技能\n子 Agent 调度', tone: 'muted' }));
  s.push(k.arrow({ points: [[602, 251], [638, 251]] }));

  // 右：路由 → 两种协议
  s.push(k.box({ x: 640, y: 150, w: 280, h: 58, title: '主模型', sub: '执行循环每一轮', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 640, y: 222, w: 280, h: 58, title: '便宜模型（light）', sub: '写摘要 · 子任务 · 独立核验', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 640, y: 294, w: 280, h: 58, title: '备用模型（fallback）', sub: '主模型出错按顺序顶上', titleSize: 'body', tone: 'info' }));
  s.push(k.text({ x: 780, y: 140, text: '模型路由', size: 'label', tone: 'info', anchor: 'middle' }));
  s.push(k.arrow({ points: [[780, 352], [780, 384]] }));
  s.push(k.box({ x: 640, y: 386, w: 135, h: 110, title: 'OpenAI 兼容', sub: 'DeepSeek 等\n六家服务商', titleSize: 'body', tone: 'muted' }));
  s.push(k.box({ x: 785, y: 386, w: 135, h: 110, title: 'Anthropic', sub: 'Claude', titleSize: 'body', tone: 'muted' }));

  return k.figure({
    h: 620,
    title: '模型与生态：Claude 的配置，跑在任意模型上',
    subtitle: '橙色是兼容层，蓝色是模型路由，灰色是原有部分和外部服务',
    body: s.join('') + k.note({ x: 40, y: 530, w: 880, h: 52, lead: '换模型不换配置：', text: '团队为 Claude Code 写好的说明、技能、权限和钩子，换成国产模型或本机模型照样生效。' }),
  });
};
