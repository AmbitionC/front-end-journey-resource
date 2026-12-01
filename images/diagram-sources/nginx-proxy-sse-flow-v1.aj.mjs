export const meta = {
  name: 'nginx-proxy-sse-flow-v1',
  article: 'knowledge/backend/devops/nginx-proxy.md',
  alt: 'SSE 经 Nginx 反向代理的时序：客户端用 HTTPS 请求 /v1/chat，Nginx 终止 TLS 后转给选定的 Agent 实例；实例一条条输出 SSE 事件，关闭响应缓冲的 Nginx 收到就转发，应用完成后结束这次 HTTP 响应，连接本身可能继续复用',
};
const X = [150, 480, 810];
const msg = (k, from, to, y, label, tone = 'line', dashed = false) =>
  k.arrow({ points: [[X[from] + (to > from ? 6 : -6), y], [X[to] + (to > from ? -6 : 6), y]], tone, dashed, label });
export default (k) => k.figure({
  h: 660,
  title: 'SSE 过 Nginx：来一条转一条，别攒着',
  subtitle: 'proxy_buffering off（或响应头 X-Accel-Buffering: no），并放宽 proxy_read_timeout',
  body: [
    k.box({ x: X[0] - 110, y: 116, w: 220, h: 72, title: '客户端', tone: 'muted' }),
    k.box({ x: X[1] - 110, y: 116, w: 220, h: 72, title: 'Nginx', sub: '终止 TLS、选上游', tone: 'info' }),
    k.box({ x: X[2] - 110, y: 116, w: 220, h: 72, title: 'Agent 实例', tone: 'muted' }),
    ...X.map((x) => k.arrow({ points: [[x, 188], [x, 560]], tone: 'faint', dashed: true, head: false })),
    msg(k, 0, 1, 232, 'HTTPS POST /v1/chat', 'accent'),
    msg(k, 1, 2, 272, '转发 HTTP 请求', 'accent'),
    msg(k, 2, 1, 332, 'data: 事件 1', 'ok', true),
    msg(k, 1, 0, 372, '立刻转发事件 1', 'ok', true),
    msg(k, 2, 1, 432, 'data: 事件 2 …', 'ok', true),
    msg(k, 1, 0, 472, '立刻转发事件 2 …', 'ok', true),
    msg(k, 2, 1, 522, '生成完成，结束响应'),
    msg(k, 1, 0, 552, '本次响应结束'),
    k.note({ x: 40, y: 584, w: 880, h: 52, lead: '响应结束不等于 TCP 断开：', text: '应用、网络和客户端也各有缓冲，关掉 Nginx 这层只是其中一处。' }),
  ].join(''),
});
