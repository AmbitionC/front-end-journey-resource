export const meta = {
  name: 'grpc-basics-protobuf-call-path-v2',
  article: 'knowledge/backend/api/grpc-basics.md',
  alt: 'gRPC 调用路径。proto 文件声明 service 和 message，字段编号是线上身份；protoc 加语言插件生成客户端 Stub 和服务端 Interface。客户端像调本地方法一样调用 Stub，请求经 HTTP/2 以二进制 Protobuf 传输，一条连接承载多路流，有流控和 keepalive；服务端实现 Interface，返回响应。每次调用都随身携带四样东西：deadline（超时后服务端停止子调用）、metadata（认证和追踪，只转发白名单）、status（按 code 决定修正、等待或重试）、取消（停止流和后台任务，但不回滚已提交的副作用）。能编译不等于线上兼容：删除字段要 reserved 编号，旧编号不能复用',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 340, y: 110, w: 280, h: 84, title: 'reports.proto', sub: 'service · message\n字段编号 = 线上身份', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[340, 152], [160, 152], [160, 240]] }));
  s.push(k.arrow({ points: [[620, 152], [800, 152], [800, 240]] }));
  s.push(k.text({ x: 180, y: 138, text: 'protoc 生成', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 680, y: 138, text: 'protoc 生成', size: 'label', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 240, w: 240, h: 84, title: 'Client Stub', sub: '像调本地方法\n每次设 deadline', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 320, y: 240, w: 320, h: 84, title: 'HTTP/2 · 二进制 Protobuf', sub: '一条连接多路流\n流控 · keepalive', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 680, y: 240, w: 240, h: 84, title: 'Server Interface', sub: '实现业务方法\n读剩余时间', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[280, 268], [320, 268]] }));
  s.push(k.arrow({ points: [[640, 268], [680, 268]] }));
  s.push(k.arrow({ points: [[680, 300], [640, 300]], tone: 'ok', dashed: true }));
  s.push(k.arrow({ points: [[320, 300], [280, 300]], tone: 'ok', dashed: true }));

  s.push(k.text({ x: 40, y: 362, text: '每次调用都随身带着：', size: 'label', tone: 'muted' }));
  const c = [['deadline', '超时就停\n下游子调用', 'warn'], ['metadata', '认证 · 追踪\n只转发白名单', 'info'], ['status', '按 code 决定\n修正、等待或重试', 'bad'], ['取消', '停流和后台任务\n不回滚已提交', 'muted']];
  c.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 376, w: 208, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 600,
    title: 'gRPC：一份 proto 生成两端代码，调用走 HTTP/2',
    subtitle: '生成代码给了类型边界，可靠性还要靠超时、取消、状态码和兼容策略',
    body: s.join('') + k.note({ x: 40, y: 492, w: 880, h: 64, lead: '能编译 ≠ 线上兼容：', text: '删字段要 reserved 编号，旧编号不能复用。' }),
  });
};
