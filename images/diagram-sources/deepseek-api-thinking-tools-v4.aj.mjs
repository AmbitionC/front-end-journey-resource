export const meta = {
  name: 'deepseek-api-thinking-tools-v4',
  article: 'knowledge/llm/dev/deepseek-api.md',
  alt: 'DeepSeek API 的请求、思考与工具闭环。业务服务在服务端保存密钥，通过 OpenAI 或 Anthropic 风格的兼容入口请求，请求发往哪里由 baseURL 决定，但模型名、扩展参数和错误行为仍要核对。模型可以用非思考模式或思考模式；思考模式会返回 reasoning_content 和 content 两部分，content 才是给用户的最终回答，部分采样参数会被忽略。如果模型发起工具调用，业务服务校验参数后执行工具，再把工具结果交回；思考模式下继续会话时，必须回传上一条 assistant 消息里的 reasoning_content，否则可能得到 400。模型名用环境变量配置，上线前核对官方模型与计费页',
};

export default (k) => {
  const s = [];
  const W = 150, G = 22, Y = 132, H = 140;
  s.push(k.box({ x: 40, y: Y, w: W, h: H, title: '业务服务', sub: '密钥在服务端\n模型名走环境变量', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[190, Y + 70], [212, Y + 70]] }));
  s.push(k.box({ x: 212, y: Y, w: W, h: H, title: '兼容入口', sub: 'OpenAI 或\nAnthropic 风格\nbaseURL 定去向', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[362, Y + 70], [384, Y + 70]] }));
  s.push(k.panel({ x: 384, y: 112, w: 200, h: 180, label: 'DeepSeek 模型', tone: 'info' }));
  s.push(k.box({ x: 398, y: 150, w: 172, h: 48, title: '非思考模式', titleSize: 'label', tone: 'default' }));
  s.push(k.box({ x: 398, y: 210, w: 172, h: 70, title: '思考模式', sub: '思考 + 回答', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[584, Y + 70], [606, Y + 70]] }));
  s.push(k.box({ x: 606, y: Y, w: 140, h: H, title: '工具调用', sub: '校验参数\n再执行工具', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[746, Y + 70], [768, Y + 70]] }));
  s.push(k.box({ x: 768, y: Y, w: 152, h: H, title: '最终回答', sub: '只展示 content\n不展示推理文本', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[676, Y + H], [676, 330], [484, 330], [484, 292]], tone: 'accent', label: '工具结果交回', labelAt: [580, 350] }));
  s.push(k.box({ x: 40, y: 380, w: 420, h: 84, title: '兼容 ≠ 行为完全相同', sub: '模型名、扩展参数、错误行为和能力边界\n迁移时都要重新核对', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.box({ x: 500, y: 380, w: 420, h: 84, title: '思考模式继续会话', sub: '回传上一条 assistant 的 reasoning_content\n丢了可能 400；部分采样参数会被忽略', titleSize: 'label', tone: 'warn', dashed: true }));

  return k.figure({
    h: 580,
    title: 'DeepSeek API：请求、思考与工具闭环',
    subtitle: '推理文本是衔接请求用的，不是稳定接口；业务决策看结构化输出和工具结果',
    body: s.join('') + k.note({ x: 40, y: 492, w: 880, h: 52, lead: '模型会变：', text: '历史别名进入弃用窗口后别再写进新项目，上线前核对官方模型与计费页。' }),
  });
};
