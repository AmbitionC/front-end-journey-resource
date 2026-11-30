export const meta = {
  name: 'agent-data-exfiltration-egress-control-v3',
  article: 'knowledge/llm/production/agent-data-exfiltration.md',
  alt: 'Agent 数据外泄的出口控制。数据来源先分类：公开、内部、机密、受限，附租户、主体、用途、地区和保留期，标签随派生数据传播；密钥单独一类，永远不流向任何出口。所有出口跨同一条控制边界：模型请求、工具调用、日志与 Trace、文件与下载、网络。边界上依次做：最小化（只取完成任务必需的字段）、脱敏或令牌化、授权（用户能否读、Agent 是否被委托外发、接收方是否批准、目的是否匹配）、目的地检查（域名允许列表、TLS 身份、工作负载身份）。通过的流量写审计，拒绝的流量阻断并告警，防止和发现同时存在。检测关注异常体积、未知域名、首次接收方、密钥模式和跨租户访问',
};

export default (k) => {
  const s = [];
  const src = [['公开', 'muted'], ['内部', 'info'], ['机密', 'warn'], ['受限', 'bad']];
  src.forEach(([t, tone], i) => s.push(k.box({ x: 40, y: 120 + i * 56, w: 150, h: 46, title: t, titleSize: 'label', tone })));
  s.push(k.box({ x: 40, y: 352, w: 150, h: 46, title: '密钥 ✗ 不外流', titleSize: 'label', tone: 'bad', strong: true }));
  s.push(`<path d="M 190 143 H 210 M 190 199 H 210 M 190 255 H 210 M 190 311 H 210 M 210 143 V 311" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[210, 227], [240, 227]] }));

  s.push(k.panel({ x: 240, y: 104, w: 410, h: 300, title: '同一条控制边界' }));
  const g = [['最小化', '只取必需字段'], ['脱敏 / 令牌化', '按用途选方式'], ['授权', '用户能读 · Agent 被委托 · 接收方批准'], ['目的地', '域名 · TLS 身份 · 工作负载']];
  g.forEach(([t, sub], i) => {
    s.push(k.box({ x: 256, y: 142 + i * 64, w: 378, h: 58, title: t, sub, titleSize: 'label', tone: 'warn' }));
  });
  const sinks = ['模型请求', '工具调用', '日志 / Trace', '文件 / 下载', '网络'];
  sinks.forEach((t, i) => {
    const y = 112 + i * 58;
    s.push(k.box({ x: 700, y, w: 220, h: 46, title: t, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[650, 254], [675, 254], [675, y + 23], [700, y + 23]] }));
  });

  s.push(k.box({ x: 240, y: 426, w: 330, h: 52, title: '通过 → 写审计', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 590, y: 426, w: 330, h: 52, title: '拒绝 → 阻断 + 告警', titleSize: 'label', tone: 'bad' }));
  s.push(k.text({ x: 40, y: 446, text: '标签随派生', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 40, y: 468, text: '数据传播', size: 'label', tone: 'muted' }));

  return k.figure({
    h: 600,
    title: '数据外泄：每个出口都跨同一条控制边界',
    subtitle: '日志、Trace、下载和剪贴板也是出口，最容易被忽略',
    body: s.join('') + k.note({ x: 40, y: 502, w: 880, h: 64, lead: '防止和发现都要：', text: '盯异常体积、未知域名、首次接收方、密钥模式和跨租户访问。' }),
  });
};
