import still from './node-event-loop-phases-v3.aj.mjs';

export const meta = {
  name: 'node-event-loop-phases-anim-v2',
  article: 'knowledge/backend/nodejs/node-event-loop-deep.md',
  alt: 'Node.js I/O 回调的实际示例：fs.readFile 回调内注册 setTimeout C、setImmediate D、nextTick E 和 Promise F。回调返回后先处理 E、F，再在 check 执行 D，定时器到期后处理 C，顺序 E F D C。Node 20 起 poll 之后处理 timers；顶层与 ESM 微任务顺序另见正文',
};

const PH = [
  ['timers', '到期的 setTimeout / setInterval', 'info'],
  ['pending callbacks', '上一轮推迟的 I/O 错误回调', 'muted'],
  ['idle / prepare', 'libuv 内部用，用户代码不在这', 'muted'],
  ['poll', '取新 I/O 事件并执行回调；空了就等', 'ok'],
  ['check', 'setImmediate 回调', 'warn'],
  ['close callbacks', 'socket close 等关闭回调', 'muted'],
];
const CODE = [
  "fs.readFile('a.txt', () => {",
  "  setTimeout(() => log('C'), 0)",
  "  setImmediate(() => log('D'))",
  "  process.nextTick(() => log('E'))",
  "  Promise.resolve().then(() => log('F'))",
  '})',
];

export default (k) => {
  if (k.mode === 'still') return still(k);
  const hl = (key, x, y, w, h, tone = 'warn') => k.keyed(key, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${k.color(tone)}" stroke-width="3.2"/>`);
  const phase = (i) => hl('cur', 40, 140 + i * 80, 300, 64);
  const micro = (i) => k.keyed('cur', `<circle cx="190" cy="${140 + i * 80 + 72}" r="10" fill="none" stroke="${k.color('warn')}" stroke-width="3"/>`);
  const line = (a, b = a) => hl('code', 446, 171 + a * 26, 460, (b - a + 1) * 26 + 2, 'info');
  const out = (s) => k.text({ x: 450, y: 410, text: s || '（还没有输出）', size: 'heading', mono: true, weight: 600, tone: s ? 'ok' : 'muted' });
  const queues = (text) => k.text({ x: 450, y: 438, text, size: 'note', tone: 'sec' });
  const pool = (sub, tone = 'info') => k.box({ x: 430, y: 470, w: 490, h: 72, title: 'libuv 线程池', sub, titleSize: 'body', tone });
  const f = (caption, parts) => ({ caption, body: parts.join('') });

  return k.figure({
    h: 720,
    title: 'Node.js 事件循环：回调边界处理微任务',
    subtitle: '阶段相对顺序示意；Node 20 起 timers 在 poll 之后处理',
    body: [
      ...PH.map(([t, sub, tone], i) => {
        const y = 140 + i * 80;
        return k.box({ x: 40, y, w: 300, h: 64, title: t, sub, titleSize: 'body', tone, strong: t === 'poll' }) +
          (i < PH.length - 1 ? k.arrow({ points: [[190, y + 64], [190, y + 80]] }) : '');
      }),
      k.arrow({ points: [[340, 572], [366, 572], [366, 172], [340, 172]] }),
      k.text({ x: 376, y: 330, text: '循环', size: 'note', tone: 'muted' }),
      k.panel({ x: 430, y: 140, w: 490, h: 198, label: '代码' }),
      ...CODE.map((c, i) => k.text({ x: 456, y: 191 + i * 26, text: c, size: 'note', mono: true })),
      k.panel({ x: 430, y: 352, w: 490, h: 104, label: '输出' }),
      k.text({ x: 430, y: 574, text: '本例 I/O 回调返回：nextTick → Promise', size: 'note', tone: 'accent' }),
      k.note({ x: 40, y: 630, w: 880, h: 52, lead: '顺序陷阱：', text: '顶层 timeout / immediate 先后不定；在 I/O 回调内新注册的 immediate 先。' }),
    ].join(''),
    frames: [
      f('主模块执行 fs.readFile：读文件交给 libuv 线程池，主线程不等，直接进入事件循环', [line(0), out(''), queues('各队列都是空的'), pool('读 a.txt 中…')]),
      f('循环转到 poll 阶段等 I/O：线程池读完了，把回调交回 poll 执行。回调里注册了 C、D、E、F 四件事', [phase(3), line(1, 4), out(''), queues('timers: C　check: D　nextTick: E　Promise: F'), pool('读完 → 回调交回 poll', 'ok')]),
      f('本例 fs.readFile 的 JavaScript 回调返回：先处理 nextTick 的 E，再处理 Promise 的 F', [micro(3), out('E F'), queues('timers: C　check: D'), pool('空闲')]),
      f('接着就是 check 阶段，执行 setImmediate 的 D', [phase(4), out('E F D'), queues('timers: C'), pool('空闲')]),
      f('close callbacks 无任务；定时器达到阈值并被处理时，输出 C', [phase(0), out('E F D C'), queues('各队列都空了'), pool('空闲')]),
      f('本例 I/O 回调注册的 setImmediate 先于 setTimeout(0)：poll 之后有 check，timers 处理在后', [phase(4), hl('code', 446, 197, 460, 54, 'ok'), out('E F D C'), queues('D 在 C 前面'), pool('空闲')]),
    ],
  });
};
