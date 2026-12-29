export const meta = {
  name: 'webhook-design-signature-retry-ledger-v3',
  article: 'knowledge/backend/api/webhook-design.md',
  alt: 'Webhook 接收方的验证和处理流程。提供方发来请求，带签名、时间戳和 Delivery ID。接收方在解析和产生副作用之前依次检查：时间窗口，拒绝过旧或来自未来的请求；验签，对原始正文验证，在解析 JSON 之前做；重放账本按 endpoint 与 deliveryId、正文摘要判断；同摘要已提交才重放先前确认，冲突拒绝；新记录与持久收件箱原子提交后返回 2xx。之后由异步处理器处理业务：按 eventId 保证幂等，按 resourceVersion 处理乱序。提供方只对超时、429 和部分 5xx 做指数退避重试，400、401、403 通常要修配置。eventId 标识业务事件，deliveryId 标识一次 HTTP 投递；每个 endpoint 用独立密钥，带 keyId 以便轮换。先收下再处理，业务副作用和网络响应解耦',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 170, h: 84, title: '提供方', sub: '签名 · 时间戳\nDelivery ID', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[210, 172], [230, 172]] }));
  const st = [['时间窗口', '拒绝过旧\n或来自未来', 'info'], ['验签', '对原始正文\n在解析之前', 'warn'], ['重放账本', 'ID＋摘要\n已提交才复用', 'info'], ['持久化', '与账本原子提交\n再回 2xx', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 230 + i * 176;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 160, 172], [x + 176, 172]] }));
  });
  s.push(k.arrow({ points: [[838, 214], [838, 270]], tone: 'ok' }));
  s.push(k.box({ x: 560, y: 270, w: 360, h: 84, title: '异步处理器', sub: '按 eventId 幂等\n按 resourceVersion 处理乱序', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 40, y: 270, w: 480, h: 84, title: '提供方重试', sub: '超时 · 429 · 部分 5xx：指数退避加抖动\n400 / 401 / 403：要修配置，不重试', titleSize: 'label', tone: 'warn' }));
  [['eventId vs deliveryId', '一个是业务事件\n一个是一次投递', 'muted'], ['密钥', '每个 endpoint 独立\nkeyId 支持轮换', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 384, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'Webhook 接收：先验证、记账、落盘，再异步处理',
    subtitle: '请求会延迟、重复、乱序，甚至被伪造',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 64, lead: '先收下，再处理：', text: '业务副作用和网络响应解耦，接收端要快。' }),
  });
};
