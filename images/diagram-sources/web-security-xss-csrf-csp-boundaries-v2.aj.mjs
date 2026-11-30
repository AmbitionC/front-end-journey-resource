export const meta = {
  name: 'web-security-xss-csrf-csp-boundaries-v2',
  article: 'knowledge/network/security/web-attack.md',
  alt: 'Web 安全按最终解释器分边界。不可信输入进入四种 sink，各有对应防线：进入 HTML 输出会造成 XSS，防线是按上下文编码，优先用 textContent，富文本用持续维护的 sanitizer；进入 SQL 查询会造成 SQL 注入，防线是参数化查询，表名和排序字段这类不能参数化的走固定 allowlist；状态变更请求会被 CSRF 利用浏览器自动带 Cookie 跨站发出，防线是验证请求意图：CSRF token、SameSite Cookie、校验 Origin；注入的脚本被执行时，CSP 只允许带正确 nonce 或 hash 的脚本运行，是纵深防御。CSP 只是最后一道，不能替代编码和 CSRF 校验；XSS 还能以同源脚本身份绕过 CSRF token',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 160, h: 316, title: '不可信输入', sub: '表单 · URL\n请求头 · 上传\n第三方数据', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.text({ x: 260, y: 116, text: '最终解释器', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 560, y: 116, text: '对应防线', size: 'label', tone: 'muted' }));
  const rows = [
    ['HTML 输出', 'XSS：脚本被当成页面', '按上下文编码', '优先 textContent；富文本用 sanitizer', 'accent'],
    ['SQL 查询', '注入：改了查询结构', '参数化查询', '表名、排序字段走 allowlist', 'info'],
    ['状态变更请求', 'CSRF：浏览器自动带 Cookie', '验证请求意图', 'CSRF token · SameSite · 校验 Origin', 'ok'],
    ['脚本执行', '注入的脚本跑起来', 'CSP（纵深防御）', '只执行带 nonce / hash 的脚本', 'muted'],
  ];
  rows.forEach(([a, as, b, bs, tone], i) => {
    const y = 130 + i * 84;
    s.push(k.arrow({ points: [[200, y + 32], [260, y + 32]] }));
    s.push(k.box({ x: 260, y, w: 260, h: 64, title: a, sub: as, titleSize: 'label', tone: 'bad' }));
    s.push(k.arrow({ points: [[520, y + 32], [560, y + 32]], tone }));
    s.push(k.box({ x: 560, y, w: 360, h: 64, title: b, sub: bs, titleSize: 'label', tone, dashed: i === 3 }));
  });

  return k.figure({
    h: 580,
    title: 'Web 安全：先认出最终解释器，再选对应防线',
    subtitle: '同一个字符串进 HTML、SQL 还是请求，需要的防御完全不同',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 64, lead: 'CSP 只是最后一道：', text: '不能替代编码和 CSRF 校验，XSS 还能绕过 CSRF token。' }),
  });
};
