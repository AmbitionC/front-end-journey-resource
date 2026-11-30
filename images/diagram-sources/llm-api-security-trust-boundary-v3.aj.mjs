export const meta = {
  name: 'llm-api-security-trust-boundary-v3',
  article: 'knowledge/llm/dev/llm-api-security.md',
  alt: 'LLM API 的信任边界。客户端只提交用户会话和业务请求，不持有长期供应商密钥，浏览器直连供应商的路径被阻断。应用网关（BFF）依次做：认证（这是谁）、逐资源授权（这个主体能否对这个资源执行这个动作）、配额与成本上限、输入校验，然后从密钥管理系统读取服务端凭据，用服务端决定的模型和参数调用供应商，不做接收任意 model、url、body 的开放转发。模型和工具不是同一个权限域：模型提出的工具调用要按当前主体重新授权，工具用最小权限凭据访问数据。审计日志记录主体、租户、请求 ID、模型与策略版本、工具名、授权结果、usage 和错误类别，默认不记录完整提示和输出。LLM 特有风险（提示注入、敏感信息披露、不当输出处理、过度代理、无界消耗）不会被普通鉴权消除',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 160, h: 110, title: '客户端', sub: '用户会话\n业务请求', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[200, 205], [240, 205]] }));
  s.push(k.panel({ x: 240, y: 112, w: 420, h: 230, title: '应用网关 / BFF' }));
  const g = [['认证', '这是谁'], ['授权', '逐资源'], ['配额', '成本上限'], ['校验', '输入']];
  g.forEach(([t, sub], i) => {
    const x = 256 + i * 100;
    s.push(k.box({ x, y: 156, w: 88, h: 76, title: t, sub, titleSize: 'label', tone: 'warn' }));
  });
  s.push(k.box({ x: 256, y: 252, w: 388, h: 72, title: '密钥库取凭据 · 服务端定模型和参数', sub: '不做接收任意 url / body 的开放转发', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[660, 180], [720, 180]] }));
  s.push(k.box({ x: 720, y: 130, w: 200, h: 100, title: '模型供应商', sub: '长期凭据只在这条路上', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[660, 290], [720, 290]], tone: 'warn' }));
  s.push(k.box({ x: 720, y: 250, w: 200, h: 92, title: '工具与数据', sub: '按当前主体重新授权\n最小权限凭据', titleSize: 'label', tone: 'warn' }));

  s.push(k.box({ x: 40, y: 282, w: 160, h: 60, title: '✗ 直连供应商', sub: '长期密钥不进浏览器', titleSize: 'label', tone: 'bad', dashed: true }));

  s.push(k.box({ x: 40, y: 366, w: 880, h: 56, title: '审计：主体 · 租户 · 请求 ID · 模型与策略版本 · 工具 · 授权结果 · usage（默认不记完整提示）', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 540,
    title: 'LLM API 安全：长期密钥只活在服务端',
    subtitle: '模型和工具不是同一个权限域，模型提议的调用要重新授权',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 60, lead: '普通鉴权挡不住：', text: '提示注入、敏感信息披露、过度代理、无界消耗要单独防。' }),
  });
};
