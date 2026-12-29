export const meta = {
  name: 'node-stream-backpressure-flow-v3',
  article: 'knowledge/backend/nodejs/node-stream.md',
  alt: 'Node Stream 管道与背压。数据按块从 Readable 经 Transform 流到 Writable，每一段都有按 highWaterMark 设定的内部缓冲区。Writable 的 write() 返回 false 表示当前缓冲达到或超过背压阈值，上游应暂停读取；Writable 把缓冲排空后触发 drain 事件，上游再恢复。这样快速的 Readable 不会压垮慢速的 Writable，块、缓冲与处理状态有界时可控制内存峰值。pipe() 会处理背压但不会自动处理错误，也不会在失败时销毁其他流；推荐用 stream.pipeline()，它把错误传播给回调或 Promise，并在失败时按规范清理仍活跃的流，避免文件句柄泄漏',
};

export default (k) => {
  const s = [];
  const st = [['Readable', '产出 chunk', 'info'], ['Transform', '解析 · 转换', 'accent'], ['Writable', '写盘 · 网络', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 320;
    s.push(k.box({ x, y: 130, w: 240, h: 84, title: t, sub, titleSize: 'body', tone, strong: true }));
    s.push(k.box({ x: x + 10, y: 230, w: 220, h: 36, title: '阈值 highWaterMark', titleSize: 'label', tone: 'muted', dashed: true }));
    if (i < 2) s.push(k.arrow({ points: [[x + 240, 160], [x + 320, 160]] }));
  });
  s.push(k.text({ x: 320, y: 148, text: 'chunk', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.text({ x: 640, y: 148, text: 'chunk', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.arrow({ points: [[800, 266], [800, 300], [160, 300], [160, 266]], tone: 'bad' }));
  s.push(k.text({ x: 480, y: 320, text: 'write() 返回 false → 上游暂停读取', size: 'label', anchor: 'middle', tone: 'bad' }));
  s.push(k.arrow({ points: [[840, 266], [840, 346], [120, 346], [120, 266]], tone: 'ok', dashed: true }));
  s.push(k.text({ x: 480, y: 366, text: '缓冲排空触发 drain → 上游恢复', size: 'label', anchor: 'middle', tone: 'ok' }));

  s.push(k.box({ x: 40, y: 390, w: 430, h: 64, title: 'pipe()', sub: '处理背压，但不传错误、不销毁其他流', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 390, w: 430, h: 64, title: 'pipeline()（推荐）', sub: '错误传给回调/Promise，失败时清理仍活跃的流', titleSize: 'label', tone: 'ok', strong: true }));

  return k.figure({
    h: 580,
    title: 'Node Stream：按块流动，写不动就让上游停',
    subtitle: '块与中间状态有界，背压可控制内存峰值',
    body: s.join('') + k.note({ x: 40, y: 478, w: 880, h: 64, lead: '忽略 false 的后果：', text: '继续 write 会让缓冲持续增长，甚至耗尽内存，快 Readable 把慢 Writable 撑爆内存。' }),
  });
};
