export const meta = {
  name: 'aigc-application-bff-stream-v4',
  article: 'knowledge/llm/dev/aigc-application.md',
  alt: '大模型前端应用的 BFF 与流式架构。浏览器负责聊天 UI、消息状态机、用 AbortController 取消，以及 Markdown 安全渲染，绝不持有模型密钥，只请求自己的 BFF。BFF 依次做登录鉴权、限流与配额、Prompt 和上下文拼装、工具授权、日志与 request_id，模型的 Provider Key 只在这里。BFF 向模型 API 发请求并接收流式事件，再转成自己的 SSE 事件推给浏览器；同时按授权调用工具服务、读写数据库和对象存储',
};

export default (k) => {
  const s = [];
  const col = (x, w, label, tone) => s.push(k.panel({ x, y: 112, w, h: 392, label, tone }));
  col(40, 250, '浏览器', 'muted');
  col(354, 252, '自有 BFF / API', 'accent');
  col(670, 250, '外部能力', 'info');
  const B = (x, y, w, t, tone = 'default', h = 48, sub) => s.push(k.box({ x, y, w, h, title: t, sub, titleSize: 'label', tone }));
  ['聊天 UI', '消息状态机', 'AbortController 取消', 'Markdown 安全渲染'].forEach((t, i) => B(56, 156 + i * 60, 218, t));
  B(56, 420, 218, '不持有模型密钥', 'bad', 60);
  ['登录鉴权', '限流与配额', 'Prompt / 上下文拼装', '工具授权', '日志与 request_id'].forEach((t, i) => B(370, 156 + i * 56, 220, t, 'accent', 44));
  B(370, 440, 220, 'Provider Key 只在这里', 'ok', 48);
  B(686, 156, 218, '模型 API', 'info', 72, '流式返回');
  B(686, 296, 218, '工具服务', 'info', 64);
  B(686, 412, 218, '数据库 / 对象存储', 'info', 64);

  s.push(k.arrow({ points: [[274, 182], [370, 182]], label: '请求', labelAt: [322, 172] }));
  s.push(k.arrow({ points: [[370, 300], [274, 300]], tone: 'ok', label: 'SSE', labelAt: [322, 290] }));
  s.push(k.arrow({ points: [[590, 176], [686, 176]], label: '请求', labelAt: [638, 166] }));
  s.push(k.arrow({ points: [[686, 212], [590, 212]], tone: 'ok', label: '流式', labelAt: [638, 236] }));
  s.push(k.arrow({ points: [[590, 346], [638, 346], [638, 328], [686, 328]] }));
  s.push(k.arrow({ points: [[590, 346], [638, 346], [638, 444], [686, 444]] }));

  return k.figure({
    h: 610,
    title: '大模型前端：浏览器只连自己的 BFF',
    subtitle: '密钥、身份、配额、上下文和工具权限都在服务端；浏览器负责状态、取消和安全渲染',
    body: s.join('') + k.note({ x: 40, y: 528, w: 880, h: 52, lead: '转成自己的事件：', text: '把供应商的流式事件换成 start / delta / done / error，前端不绑死某一家的格式。' }),
  });
};
