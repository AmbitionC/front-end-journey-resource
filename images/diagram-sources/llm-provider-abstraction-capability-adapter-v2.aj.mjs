export const meta = {
  name: 'llm-provider-abstraction-capability-adapter-v2',
  article: 'knowledge/llm/dev/llm-provider-abstraction.md',
  alt: '供应商抽象层。应用先写业务契约：需要什么能力，而不是照某个 SDK 改字段名。能力目录比供应商枚举重要，按供应商、模型、接口记录模态、上下文、工具、结构化输出、流式、区域和价格版本。路由按能力协商选出可用的适配器，每个适配器把内部请求转换成供应商原生格式，再把结果归一化。适合统一的是稳定的领域概念：请求 ID、文本增量、工具意图、结束原因、usage、可重试分类、超时和取消信号，内部用带类型的异步事件流并支持取消。错误归一化成认证、权限、限流、非法请求、内容拦截、超时、供应商故障等类别，但保留原始状态码和请求 ID。归一化覆盖不了的特性通过受控的原始响应逃生舱访问，只在适配器边界使用。每个适配器跑同一组黑盒契约测试',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 200, h: 110, title: '业务契约', sub: '要什么能力\n不照搬某个 SDK', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[240, 175], [270, 175]] }));
  s.push(k.box({ x: 270, y: 120, w: 200, h: 110, title: '能力目录 + 路由', sub: '模态 · 工具 · 流式\n区域 · 价格版本', titleSize: 'body', tone: 'warn', strong: true }));
  ['适配器 A', '适配器 B', '适配器 C'].forEach((t, i) => {
    const y = 112 + i * 44;
    s.push(k.box({ x: 520, y, w: 150, h: 36, title: t, titleSize: 'label', tone: 'info' }));
    s.push(k.arrow({ points: [[470, 175], [495, 175], [495, y + 18], [520, y + 18]] }));
    s.push(k.arrow({ points: [[670, y + 18], [700, y + 18]] }));
  });
  s.push(k.box({ x: 700, y: 112, w: 220, h: 124, title: '归一化结果', sub: '类型化事件流\n文本增量 · 工具意图\nusage · 结束原因', titleSize: 'label', tone: 'ok', strong: true }));

  s.push(k.box({ x: 40, y: 262, w: 430, h: 100, title: '统一稳定的领域概念', sub: '请求 ID · 文本增量 · 工具意图 · 结束原因\nusage · 可重试分类 · 超时 · 取消', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 490, y: 262, w: 430, h: 100, title: '错误归一化但留证据', sub: '认证 · 权限 · 限流 · 非法请求 · 拦截 · 超时\n保留原始状态码和供应商请求 ID', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 40, y: 386, w: 430, h: 64, title: '原始响应逃生舱', sub: '只在适配器边界使用，受控访问', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 490, y: 386, w: 430, h: 64, title: '契约测试', sub: '每个适配器跑同一组黑盒用例', titleSize: 'label', tone: 'ok' }));

  return k.figure({
    h: 560,
    title: '供应商抽象：统一领域概念，保留原生差异',
    subtitle: '“供应商 A 支持工具”太粗，能力要细到模型和接口',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 60, lead: '别把流都变成字符串：', text: '那样会丢掉工具、usage 和错误事件，要用带类型的事件流。' }),
  });
};
