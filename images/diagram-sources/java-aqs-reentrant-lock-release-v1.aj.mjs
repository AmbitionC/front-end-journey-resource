export const meta = {
  name: 'java-aqs-reentrant-lock-release-v1',
  article: 'knowledge/backend/java/java-aqs-reentrant-lock.md',
  alt: 'ReentrantLock 释放锁的时序：持有者调用 unlock，经 release 和 tryRelease 把持有计数减一；未归零时仍持有锁，归零后才 unpark 一个等待线程，等待线程醒来仍须重新获取',
};
const X = [160, 480, 800];
const msg = (k, from, to, y, label, tone = 'line', dashed = false) =>
  k.arrow({ points: [[X[from] + (to > from ? 6 : -6), y], [X[to] + (to > from ? -6 : 6), y]], tone, dashed, label });
export default (k) => k.figure({
  h: 560,
  title: 'unlock()：计数归零才唤醒等待者',
  subtitle: '重入几次就要 unlock 几次；state 是持有计数，归零才算真正放锁',
  body: [
    k.box({ x: X[0] - 110, y: 116, w: 220, h: 56, title: '持有者', tone: 'muted' }),
    k.box({ x: X[1] - 110, y: 116, w: 220, h: 56, title: '锁（Sync / AQS）', tone: 'info' }),
    k.box({ x: X[2] - 110, y: 116, w: 220, h: 56, title: '等待线程', tone: 'muted' }),
    ...X.map((x) => k.arrow({ points: [[x, 172], [x, 450]], tone: 'faint', dashed: true, head: false })),
    msg(k, 0, 1, 222, 'unlock() → release(1)', 'accent'),
    msg(k, 1, 0, 282, '计数未归零：仍持有锁', 'warn', true),
    msg(k, 1, 2, 342, '计数归零：unpark 一个等待者', 'ok'),
    msg(k, 2, 1, 402, '醒来后重新 tryAcquire', 'accent'),
    k.note({ x: 40, y: 476, w: 880, h: 52, lead: '通知不转移所有权：', text: '非公平锁下，醒来的线程还可能被新来的线程抢先。' }),
  ].join(''),
});
