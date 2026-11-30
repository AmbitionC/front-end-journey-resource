export const meta = {
  name: 'node-worker-thread-pool-messaging-v2',
  article: 'knowledge/backend/nodejs/node-worker-threads.md',
  alt: 'Node Worker Threads 线程池与消息通道。主线程运行事件循环，CPU 密集任务（大 JSON 解析、embedding 计算、图像处理、压缩）会阻塞它，所以分发给固定大小的 worker 池复用，而不是每个任务新建 worker（初始化 V8 实例开销大）。任务排队，空闲 worker 取任务，通过 MessagePort 返回结果；池要处理超时、取消、worker 崩溃后替换。数据有三条通道：structured clone 默认复制一份，大数据有复制开销；transfer ArrayBuffer 转移所有权，零拷贝，原线程不能再用；SharedArrayBuffer 双方共享同一块内存，需要 Atomics 同步。worker 适合 CPU 密集的 JavaScript，普通异步 I/O 用 Node 自身的异步机制即可，不需要 worker。worker 之间不共享全局变量',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 200, h: 150, title: '主线程', sub: '事件循环\n只分发和收结果\n不做重计算', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[240, 205], [280, 205]] }));
  s.push(k.box({ x: 280, y: 160, w: 140, h: 90, title: '任务队列', sub: '超时 · 取消', titleSize: 'label', tone: 'muted' }));
  ['Worker 1', 'Worker 2', 'Worker 3'].forEach((t, i) => {
    const y = 120 + i * 62;
    s.push(k.box({ x: 470, y, w: 160, h: 50, title: t, titleSize: 'label', tone: 'info' }));
    s.push(k.arrow({ points: [[420, 205], [445, 205], [445, y + 25], [470, y + 25]] }));
  });
  s.push(k.arrow({ points: [[630, 205], [660, 205], [660, 300], [140, 300], [140, 280]], tone: 'ok', dashed: true }));
  s.push(k.text({ x: 400, y: 320, text: 'MessagePort 返回结果', size: 'label', anchor: 'middle', tone: 'ok' }));
  s.push(k.box({ x: 690, y: 120, w: 230, h: 160, title: '固定大小的池', sub: '复用 worker\n新建要初始化 V8\n崩溃后替换', titleSize: 'label', tone: 'muted' }));

  const ch = [['structured clone', '默认 · 复制一份\n大数据有开销', 'muted'], ['transfer', 'ArrayBuffer 转移所有权\n零拷贝，原线程不能再用', 'info'], ['SharedArrayBuffer', '共享同一块内存\n要用 Atomics 同步', 'warn']];
  ch.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 346, w: 288, h: 88, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 560,
    title: 'Worker Threads：CPU 活交给线程池，数据走三种通道',
    subtitle: '普通异步 I/O 不需要 worker；只有 CPU 密集的 JavaScript 才值得',
    body: s.join('') + k.note({ x: 40, y: 458, w: 880, h: 64, lead: '不共享全局变量：', text: '每个 worker 是独立的 V8 isolate，状态只能通过消息或共享内存传。' }),
  });
};
