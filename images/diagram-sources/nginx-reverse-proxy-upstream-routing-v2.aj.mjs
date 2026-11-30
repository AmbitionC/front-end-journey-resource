export const meta = {
  name: 'nginx-reverse-proxy-upstream-routing-v2',
  article: 'knowledge/backend/devops/nginx-proxy.md',
  alt: 'Nginx 反向代理的请求路径。客户端连到 Nginx 监听的 443 端口，在这里终止 TLS；按路径匹配 location，比如 /api/ 和流式接口；proxy_pass 转发到 upstream 组，组里有三台后端，按 round-robin 或 least_conn 选择。代理层要配好四件事：请求头，转发 Host、X-Forwarded-For、X-Real-IP；缓冲，SSE 要关掉 proxy_buffering，否则 token 会攒一批才发出去；超时，LLM 推理慢，要调长 proxy_read_timeout；WebSocket，要显式转发 Upgrade 和 Connection 头。反向代理让客户端只看到 Nginx，后端换机器、扩容对客户端透明',
};

export default (k) => {
  const s = [];
  const st = [[40, 140, '客户端', '浏览器 / App', 'muted'], [210, 160, 'listen 443', 'TLS 在这里终止', 'info'], [400, 170, 'location', '按路径匹配\n/api/ · 流式接口', 'info'], [600, 140, 'proxy_pass', '转发到\nupstream 组', 'accent']];
  st.forEach(([x, w, t, sub, tone], i) => {
    s.push(k.box({ x, y: 130, w, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + w, 172], [st[i + 1][0], 172]] }));
  });
  ['api-1', 'api-2', 'api-3'].forEach((t, i) => {
    const y = 112 + i * 62;
    s.push(k.box({ x: 780, y, w: 140, h: 50, title: t, titleSize: 'label', tone: 'ok' }));
    s.push(k.arrow({ points: [[740, 172], [760, 172], [760, y + 25], [780, y + 25]] }));
  });
  s.push(k.text({ x: 600, y: 316, text: '选后端：round-robin / least_conn', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 40, y: 360, text: '代理层要配好的四件事：', size: 'label', tone: 'muted' }));
  [['请求头', 'Host · X-Forwarded-For\nX-Real-IP', 'muted'], ['缓冲', 'SSE 关掉 proxy_buffering\n否则攒一批才发', 'warn'], ['超时', 'LLM 推理慢\n调长 proxy_read_timeout', 'warn'], ['WebSocket', '显式转发\nUpgrade / Connection', 'info']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 374, w: 208, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 600,
    title: 'Nginx 反向代理：按路径匹配，转发到一组后端',
    subtitle: 'Agent 服务最容易翻车的是缓冲和超时',
    body: s.join('') + k.note({ x: 40, y: 490, w: 880, h: 64, lead: '反向代理：', text: '客户端只看到 Nginx，后端换机器、扩容对它透明。' }),
  });
};
