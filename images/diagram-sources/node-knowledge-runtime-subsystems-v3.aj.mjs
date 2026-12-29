export const meta = {
  name: 'node-knowledge-runtime-subsystems-v3',
  article: 'knowledge/fe/node/node-knowledge.md',
  alt: 'Node.js 运行时的分层。最上层是你的 JavaScript，在主线程上由 V8 执行并管理堆和 GC；Node 提供 fs、http、stream、process 等 API 和 C++ 绑定；libuv 抽象事件循环、线程池和跨平台 I/O；最底层是操作系统。事件循环按阶段运行：timers、pending callbacks、poll、check、close；JavaScript 回调返回时检查 nextTick 与 Promise 微任务；通常 CJS 顶层或 I/O 回调的 nextTick 先处理，ESM 顶层的 Promise 可先执行。网络 I/O 多由系统异步机制（epoll、kqueue、IOCP）完成，部分文件、DNS 查询和 crypto 走 libuv 线程池。CPU 密集的 JavaScript 用 Worker Threads 在独立 V8 isolate 里并行，普通异步 I/O 不需要 worker。同步 fs、巨大 JSON 序列化、灾难性正则和复杂循环会阻塞主线程，让所有连接一起停顿',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 112, w: 560, h: 56, title: '你的 JavaScript（主线程 · V8 执行与 GC）', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 40, y: 178, w: 560, h: 48, title: 'Node API + C++ 绑定：fs · http · stream · process', titleSize: 'label', tone: 'info' }));
  s.push(k.panel({ x: 40, y: 236, w: 560, h: 170, title: 'libuv' }));
  const ph = ['timers', 'pending', 'poll', 'check', 'close'];
  ph.forEach((t, i) => {
    const x = 56 + i * 106;
    s.push(k.box({ x, y: 272, w: 92, h: 44, title: t, titleSize: 'label', tone: 'muted' }));
    if (i < 4) s.push(k.arrow({ points: [[x + 92, 294], [x + 106, 294]] }));
  });
  s.push(k.text({ x: 56, y: 340, text: 'CJS / I/O 回调：nextTick 通常先；ESM 顶层例外', size: 'label', tone: 'warn' }));
  s.push(k.box({ x: 56, y: 352, w: 528, h: 40, title: '线程池：部分文件 · DNS 查询 · crypto', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 40, y: 416, w: 560, h: 44, title: '操作系统：网络 I/O 走 epoll / kqueue / IOCP', titleSize: 'label', tone: 'muted' }));

  s.push(k.box({ x: 640, y: 112, w: 280, h: 140, title: 'Worker Threads', sub: '独立 V8 isolate\n并行跑 CPU 密集的 JS\n普通 I/O 不需要', titleSize: 'body', tone: 'ok' }));
  s.push(k.box({ x: 640, y: 272, w: 280, h: 188, title: '会阻塞主线程的', sub: '同步 fs\n巨大 JSON 序列化\n灾难性正则\n复杂循环\n→ 所有连接一起停', titleSize: 'body', tone: 'bad' }));

  return k.figure({
    h: 590,
    title: 'Node.js 运行时：一个主线程，加上背后的 libuv 和系统',
    subtitle: '网络 I/O 交给系统，部分文件和 crypto 走线程池，CPU 计算交给 Worker',
    body: s.join('') + k.note({ x: 40, y: 486, w: 880, h: 64, lead: '内存不只堆：', text: 'Buffer 和原生扩展可能在堆外，要同时看 heapUsed、external 和 RSS。' }),
  });
};
