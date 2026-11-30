export const meta = {
  name: 'batch-stream-processing-time-model-v2',
  article: 'knowledge/data/pipeline/batch-stream-processing.md',
  alt: '流处理的时间模型。横轴是事件时间，从 10:00 到 10:10，分成两个 5 分钟的滚动窗口。事件按发生时间落进对应窗口。水位线（watermark）走到 10:05，表示系统认为 10:05 之前发生的事件基本到齐了，第一个窗口可以输出结果；水位线表达的是事件时间的进度，不是墙上时钟。一条 10:03 发生、但在水位线过后才到达的事件是迟到事件，要按显式策略处理：更新已输出的结果、写到旁路，或者丢弃。三种时间要分清：事件时间是业务实际发生的时间，摄取时间是平台接收的时间，处理时间是算子看到它的时间。去重和窗口聚合都要按 key 保存状态，状态大小取决于 key 的数量、窗口和 TTL，并靠 checkpoint 恢复。批和流的本质差别在于输入有没有边界、结果什么时候算完整，而不是多久跑一次',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 100, y: 150, w: 300, h: 120, label: '窗口 10:00–10:05' }));
  s.push(k.panel({ x: 400, y: 150, w: 300, h: 120, label: '窗口 10:05–10:10' }));
  s.push(`<line x1="60" y1="300" x2="900" y2="300" stroke="${k.t.line}" stroke-width="1.6"/>`);
  [[100, '10:00'], [400, '10:05'], [700, '10:10']].forEach(([x, t]) => {
    s.push(`<line x1="${x}" y1="294" x2="${x}" y2="306" stroke="${k.t.line}" stroke-width="1.6"/>`);
    s.push(k.text({ x, y: 328, text: t, size: 'label', anchor: 'middle', tone: 'muted' }));
  });
  s.push(k.text({ x: 760, y: 328, text: '事件时间 →', size: 'label', tone: 'muted' }));
  const dot = (x, tone) => `<circle cx="${x}" cy="232" r="9" fill="${k.t.box}" stroke="${k.color(tone)}" stroke-width="2.2"/>`;
  [150, 230, 360].forEach((x) => s.push(dot(x, 'ok')));
  [470, 560, 640].forEach((x) => s.push(dot(x, 'info')));
  s.push(dot(300, 'bad'));
  s.push(`<line x1="400" y1="130" x2="400" y2="290" stroke="${k.color('accent')}" stroke-width="2.2" stroke-dasharray="6 5"/>`);
  s.push(k.text({ x: 410, y: 124, text: 'watermark = 10:05：更早的基本到齐，窗口 1 可以出结果', size: 'label', tone: 'accent' }));
  s.push(k.text({ x: 120, y: 360, text: '红点：10:03 发生，水位线过后才到 → 迟到事件', size: 'label', tone: 'bad' }));

  [['三种时间', '事件时间 · 摄取时间\n处理时间', 'info'], ['迟到事件', '显式选一种：更新结果\n写旁路 · 丢弃', 'bad'], ['状态与 checkpoint', '去重和窗口要存状态\n大小看 key 数和 TTL', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 390, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 620,
    title: '批流处理：按事件时间开窗，水位线决定何时算完',
    subtitle: 'watermark 表达的是事件时间的进度，不是墙上时钟',
    body: s.join('') + k.note({ x: 40, y: 506, w: 880, h: 64, lead: '批和流的差别：', text: '在输入有没有边界、结果何时算完整，不在多久跑一次。' }),
  });
};
