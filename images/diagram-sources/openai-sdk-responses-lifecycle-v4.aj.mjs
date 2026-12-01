export const meta = {
  name: 'openai-sdk-responses-lifecycle-v4',
  article: 'knowledge/llm/dev/openai-sdk.md',
  alt: 'OpenAI SDK 调用 Responses API 的完整循环。业务服务持有密钥，先校验输入和权限，再通过 OpenAI SDK（设超时和有限重试）调用 Responses API。返回的 output 是多种条目组成的数组：文本消息用 output_text 聚合读取，不要假设在 output[0]；如果是 function_call，由业务服务解析并校验参数后执行真实函数，再用同一个 call_id 把 function_call_output 交回模型继续。设置 stream: true 时，服务按事件 type 处理增量，客户端断开就用 AbortController 取消上游。每次调用都记录 request ID、usage 和错误码，便于排查和对账',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 112, w: 180, h: 240, title: '业务服务', sub: '密钥只在这里\n校验输入与权限\n\n客户端断开时\nAbortController\n取消上游', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[220, 200], [250, 200]] }));
  s.push(k.box({ x: 250, y: 152, w: 140, h: 96, title: 'OpenAI SDK', sub: '超时\n有限重试', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[390, 200], [420, 200]] }));
  s.push(k.box({ x: 420, y: 152, w: 170, h: 96, title: 'Responses API', sub: 'output 是\n多种条目的数组', titleSize: 'label', tone: 'info' }));

  s.push(k.arrow({ points: [[590, 176], [612, 176], [612, 144], [640, 144]] }));
  s.push(k.box({ x: 640, y: 112, w: 280, h: 64, title: '文本消息', sub: '读 output_text，别假设在 output[0]', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[590, 224], [640, 224]], tone: 'warn' }));
  s.push(k.box({ x: 640, y: 192, w: 124, h: 64, title: 'function_call', sub: '模型只提议', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[764, 224], [796, 224]], tone: 'warn' }));
  s.push(k.box({ x: 796, y: 192, w: 124, h: 64, title: '校验并执行', sub: '业务服务做', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[858, 256], [858, 288]], tone: 'warn' }));
  s.push(k.box({ x: 640, y: 288, w: 280, h: 64, title: 'function_call_output', sub: '带同一个 call_id 交回模型', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[640, 320], [540, 320], [540, 248]], tone: 'warn' }));

  s.push(k.arrow({ points: [[460, 248], [460, 392], [130, 392], [130, 352]], tone: 'info', dashed: true }));
  s.push(k.text({ x: 300, y: 384, text: 'stream: true：按事件 type 处理增量', size: 'note', anchor: 'middle', tone: 'info' }));

  [['request ID', '和供应商排查的关联键'], ['usage', '输入、输出 token 对账'], ['错误码', '429 退避，400 修参数']].forEach(([t, sub], i) =>
    s.push(k.box({ x: 40 + i * 300, y: 424, w: 280, h: 64, title: t, sub, titleSize: 'label', tone: 'muted' })));

  return k.figure({
    h: 600,
    title: 'OpenAI SDK：服务端调用，模型提议、应用执行',
    subtitle: '密钥只在业务服务里；工具调用由应用校验后执行，再把结果交回模型',
    body: s.join('') + k.note({ x: 40, y: 512, w: 880, h: 52, lead: '不让模型决定授权：', text: '参数不用 eval 执行，工具结果也不直接渲染成 HTML 或 shell 命令。' }),
  });
};
