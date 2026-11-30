export const meta = {
  name: 'sse-reconnect-event-id-flow-v2',
  article: 'knowledge/backend/api/sse-server.md',
  alt: 'SSE 长连接与断线重连时序。浏览器 EventSource 发起 GET 请求，Accept 为 text/event-stream；服务端返回 200，Content-Type 为 text/event-stream，并加 X-Accel-Buffering: no 关闭代理缓冲。之后服务端持续推送事件，每个事件有 id、event、data 字段，以空行结束；空闲时发冒号开头的注释行做心跳，客户端忽略。网络断开后，浏览器按服务端下发的 retry 毫秒数等待，然后自动重连，请求头带上 Last-Event-ID 等于最后收到的事件 id；服务端如果保存了事件并且有权限重放，就从下一个 id 开始补发。中间的 Nginx 等代理必须关闭缓冲，否则 token 会攒一批才到达浏览器',
};

export default (k) => {
  const s = [];
  const L = 180, R = 780;
  s.push(k.box({ x: 60, y: 110, w: 240, h: 58, title: '浏览器 EventSource', sub: '自动重连', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 660, y: 110, w: 240, h: 58, title: 'SSE 服务端', sub: '保存事件以便重放', titleSize: 'label', tone: 'accent' }));
  [L, R].forEach((x) => s.push(`<line x1="${x}" y1="168" x2="${x}" y2="560" stroke="${k.t.line}" stroke-width="1.4" stroke-dasharray="5 5"/>`));
  const msg = (y, dir, text, tone = 'muted', dashed = false) => {
    s.push(k.arrow({ points: dir > 0 ? [[L, y], [R, y]] : [[R, y], [L, y]], tone, dashed }));
    s.push(k.text({ x: 480, y: y - 12, text, size: 'label', anchor: 'middle', tone }));
  };
  msg(214, 1, 'GET  Accept: text/event-stream', 'info');
  msg(264, -1, '200 text/event-stream · X-Accel-Buffering: no', 'muted');
  msg(314, -1, 'id: 1 · event: token · data: …（空行结束）', 'accent');
  msg(364, -1, 'id: 2 · data: …', 'accent');
  msg(414, -1, ': heartbeat（注释行，客户端忽略）', 'muted', true);
  s.push(k.text({ x: 480, y: 452, text: '✗ 网络断开，按 retry: 3000 等待后重连', size: 'label', anchor: 'middle', tone: 'bad' }));
  msg(500, 1, 'GET  Last-Event-ID: 2', 'warn');
  msg(550, -1, '从 id: 3 开始补发', 'ok');

  return k.figure({
    h: 690,
    title: 'SSE：一条长连接持续推事件，断线带 Last-Event-ID 续传',
    subtitle: 'retry 是响应正文里的字段，不是 HTTP 响应头',
    body: s.join('') + k.note({ x: 40, y: 588, w: 880, h: 64, lead: '代理必须关缓冲：', text: '否则 token 会在 Nginx 里攒一批才到浏览器。' }),
  });
};
