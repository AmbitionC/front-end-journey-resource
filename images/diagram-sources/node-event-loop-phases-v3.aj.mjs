export const meta = {
  name: 'node-event-loop-phases-v3',
  article: 'knowledge/backend/nodejs/node-event-loop-deep.md',
  alt: 'Node.js 事件循环的六个阶段相对顺序；Node 20 起定时器在 poll 之后处理。JavaScript 回调返回后处理 nextTick 与 Promise 微任务，常见 CJS 或 I/O 回调里 nextTick 先，ESM 顶层 Promise 可以先。递归 nextTick 可使 I/O 饥饿；线程池处理文件系统、dns.lookup、部分异步 crypto 等；网络 I/O 通常非阻塞 socket。在 I/O 回调里新注册的 setImmediate 先于 setTimeout 0，顶层无固定先后',
};

export default (k) => {
  const s = [];
  const phases = [
    ['timers', '到期的 setTimeout / setInterval', 'info'],
    ['pending callbacks', '上一轮推迟的 I/O 错误回调', 'muted'],
    ['idle / prepare', 'libuv 内部用，用户代码不在这', 'muted'],
    ['poll', '取新 I/O 事件并执行回调；空了就等', 'ok'],
    ['check', 'setImmediate 回调', 'warn'],
    ['close callbacks', 'socket close 等关闭回调', 'muted'],
  ];
  phases.forEach(([t, sub, tone], i) => {
    const y = 140 + i * 80;
    s.push(k.box({ x: 40, y, w: 300, h: 64, title: t, sub, titleSize: 'body', tone, strong: t === 'poll' }));
    if (i < phases.length - 1) {
      s.push(k.arrow({ points: [[190, y + 64], [190, y + 80]] }));

    }
  });
  s.push(k.arrow({ points: [[340, 572], [366, 572], [366, 172], [340, 172]] }));
  s.push(k.text({ x: 376, y: 330, text: '循环', size: 'note', tone: 'muted' }));

  s.push(k.box({ x: 430, y: 140, w: 490, h: 112, title: 'JS 回调返回后处理微任务', sub: '常见 CJS / I/O：nextTick → Promise\nESM 顶层 Promise 可以先\n并非只在阶段结束时清空', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 430, y: 270, w: 490, h: 84, title: 'nextTick 递归会饿死事件循环', sub: '清空停不下来，I/O 和定时器永远轮不到\n需要递归时改用 setImmediate 让出', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 430, y: 372, w: 490, h: 84, title: 'libuv 线程池', sub: 'fs · dns.lookup · 部分异步 crypto\n做完把回调交回 poll 阶段', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 430, y: 520, w: 490, h: 84, title: '网络 I/O 不占线程池', sub: '非阻塞 socket + epoll / kqueue / IOCP\n内核通知后，同样在 poll 阶段回调', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[430, 412], [340, 412]], dashed: true }));
  s.push(k.arrow({ points: [[430, 562], [400, 562], [400, 412]], dashed: true, head: false }));

  return k.figure({
    h: 720,
    title: 'Node.js 事件循环：回调边界处理微任务',
    subtitle: '阶段相对顺序示意；Node 20 起 timers 在 poll 之后处理',
    body: s.join('') + k.note({ x: 40, y: 630, w: 880, h: 52, lead: '顺序陷阱：', text: '顶层 timeout / immediate 先后不定；在 I/O 回调内新注册的 immediate 先。' }),
  });
};
