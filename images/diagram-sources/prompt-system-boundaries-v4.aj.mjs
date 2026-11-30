export const meta = {
  name: 'prompt-system-boundaries-v4',
  article: 'knowledge/llm/prompt/prompt-system.md',
  alt: '指令层级与执行边界。进入模型的内容按权威从高到低是：平台规则、应用指令（developer）、用户请求（user）；网页、文件、工具返回等外部内容只当数据，不当指令，模型生成过的 assistant 历史也不是新规则。模型推理之后，输出还要经过应用层校验：权限、参数 schema、业务规则，通过后才变成文本输出或真正执行工具。指令层级决定模型应该听谁的，应用层校验决定系统实际允许做什么；分隔符有助于解析，但不是权限边界',
};

export default (k) => {
  const s = [];
  const rows = [
    ['平台规则', '模型提供方的安全策略', 'accent'],
    ['应用指令 developer', '你的产品规则，每次请求都要给', 'info'],
    ['用户请求 user', '要做什么，不能改上面两层', 'info'],
    ['外部内容', '网页、文件、工具返回：只当数据', 'warn'],
  ];
  s.push(k.arrow({ points: [[52, 440], [52, 146]], tone: 'muted' }));
  s.push(k.text({ x: 52, y: 132, text: '高', size: 'note', anchor: 'middle', tone: 'muted' }));
  s.push(k.text({ x: 52, y: 466, text: '低', size: 'note', anchor: 'middle', tone: 'muted' }));
  rows.forEach(([t, sub, tone], i) => {
    const y = 112 + i * 88;
    s.push(k.box({ x: 76, y, w: 280, h: 72, title: t, sub, titleSize: 'label', tone, dashed: i === 3 }));
    s.push(k.arrow({ points: [[356, y + 36], [400, y + 36]], tone, dashed: i === 3 }));
  });
  s.push(k.box({ x: 400, y: 112, w: 180, h: 336, title: '模型推理', sub: '按层级理解指令\nassistant 历史\n不是新规则', titleSize: 'heading', tone: 'muted' }));
  s.push(k.arrow({ points: [[580, 280], [612, 280]] }));
  s.push(k.box({ x: 612, y: 196, w: 150, h: 168, title: '应用层校验', sub: '权限\n参数 schema\n业务规则', titleSize: 'body', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[762, 250], [784, 250], [784, 196], [800, 196]], tone: 'ok' }));
  s.push(k.arrow({ points: [[762, 310], [784, 310], [784, 364], [800, 364]], tone: 'ok' }));
  s.push(k.box({ x: 800, y: 156, w: 120, h: 80, title: '文本输出', sub: '给用户看', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 800, y: 324, w: 120, h: 80, title: '工具执行', sub: '真正产生\n副作用', titleSize: 'label', tone: 'ok' }));
  s.push(k.text({ x: 687, y: 400, text: '不通过就拒绝', size: 'note', anchor: 'middle', tone: 'bad' }));

  return k.figure({
    h: 580,
    title: 'System Prompt：层级管「听谁的」，校验管「能做什么」',
    subtitle: '高层指令优先，外部内容只当数据；模型的输出要过应用层校验才变成动作',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 52, lead: '分隔 ≠ 权限：', text: '分隔符帮模型分清指令和数据，但挡不住注入；真正的边界在服务端校验和最小权限。' }),
  });
};
