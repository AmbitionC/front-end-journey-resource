export const meta = {
  name: 'java-aqs-reentrant-lock-acquire-v1',
  article: 'knowledge/backend/java/java-aqs-reentrant-lock.md',
  alt: 'ReentrantLock 获取锁的时序：调用线程先经 Sync 的 initialTryLock 初试，成功直接返回；初试失败才进入 AQS acquire，AQS 回调 tryAcquire，成功返回，失败则排队并可能 park，被唤醒后仍要重试 tryAcquire',
};
const X = [160, 480, 800];
const msg = (k, from, to, y, label, tone = 'line', dashed = false, at) =>
  k.arrow({ points: [[X[from] + (to > from ? 6 : -6), y], [X[to] + (to > from ? -6 : 6), y]], tone, dashed, label, labelAt: at });
export default (k) => k.figure({
  h: 720,
  title: 'ReentrantLock.lock()：先快路径，失败才进 AQS 排队',
  subtitle: 'OpenJDK 25 独占获取的正常路径；Sync 和 AQS 是同一把锁里的两层职责，不是两个线程',
  body: [
    k.box({ x: X[0] - 110, y: 116, w: 220, h: 56, title: '调用线程', tone: 'muted' }),
    k.box({ x: X[1] - 110, y: 116, w: 220, h: 56, title: 'Sync（锁策略）', tone: 'info' }),
    k.box({ x: X[2] - 110, y: 116, w: 220, h: 56, title: 'AQS（排队框架）', tone: 'info' }),
    ...X.map((x) => k.arrow({ points: [[x, 172], [x, 610]], tone: 'faint', dashed: true, head: false })),
    msg(k, 0, 1, 222, 'lock() → initialTryLock()', 'accent'),
    msg(k, 1, 0, 282, '初试成功：直接返回，持有锁', 'ok', true),
    msg(k, 1, 2, 342, '初试失败才调 acquire(1)', 'accent'),
    msg(k, 2, 1, 402, '回调 tryAcquire(1)'),
    msg(k, 1, 0, 462, '获取成功：返回，持有锁', 'ok', true),
    msg(k, 2, 0, 522, '仍失败：入队，必要时 park', 'bad', false, [320, 514]),
    msg(k, 2, 1, 582, '被唤醒后：再次 tryAcquire', 'warn'),
    k.note({ x: 40, y: 636, w: 880, h: 52, lead: '只有获取成功 lock() 才返回：', text: 'unpark 只是给等待线程一次重新竞争的机会。' }),
  ].join(''),
});
