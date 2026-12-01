export const meta = {
  name: 'algorithm-hash-jdk7-cycle-v1',
  article: 'knowledge/data-structure/algorithm/algorithm-hash.md',
  alt: 'JDK7 HashMap 头插扩容的成环交错：旧链 A→B；T1 记下 e=A、next=B 后暂停；T2 完成迁移，链被头插反转成 B→A；T1 恢复后先插 A，再处理 B，读到的 B.next 已是 A，于是又去处理 A，把 A.next 指向 B，最终 A 和 B 互相指向形成环',
};
const ROW = (k, y, label, sub, chain, extra) => [
  k.text({ x: 40, y: y + 4, text: label, size: 'body', weight: 600 }),
  k.text({ x: 40, y: y + 30, text: sub, size: 'label', tone: 'muted' }),
  chain,
  extra ? k.text({ x: 600, y: y + 18, text: extra, size: 'label', tone: 'sec' }) : '',
].join('');
const node = (k, x, y, l, tone = 'info') => k.node({ x, y, label: l, tone, filled: true });
const link = (k, x1, x2, y, tone) => k.arrow({ points: [[x1 + 24, y], [x2 - 26, y]], tone });
export default (k) => k.figure({
  h: 640,
  title: 'JDK7 HashMap 并发扩容：头插迁移可能把链表连成环',
  subtitle: '两个线程各有自己的新桶数组，但操作的是同一批节点；这是依据旧版源码构造的可能交错',
  body: [
    ROW(k, 150, '① 旧链', 'T1 记下 e=A、next=B 后暂停', node(k, 380, 156, 'A') + link(k, 380, 480, 156) + node(k, 480, 156, 'B') + k.text({ x: 530, y: 162, text: '→ null', size: 'label', tone: 'muted' })),
    ROW(k, 260, '② T2 迁移完', '头插让链反转', node(k, 380, 266, 'B') + link(k, 380, 480, 266) + node(k, 480, 266, 'A') + k.text({ x: 530, y: 272, text: '→ null', size: 'label', tone: 'muted' }), 'B.next 已被改成 A'),
    ROW(k, 370, '③ T1 恢复', '插入 A，再处理 B', node(k, 380, 376, 'B') + link(k, 380, 480, 376) + node(k, 480, 376, 'A') + k.text({ x: 530, y: 382, text: '→ null', size: 'label', tone: 'muted' }), '读 B.next 得到 A，于是再处理 A'),
    ROW(k, 480, '④ 再处理 A', 'A 头插到 B 前面', node(k, 380, 486, 'A', 'bad') + k.arrow({ points: [[404, 476], [454, 476]], tone: 'bad' }) + k.arrow({ points: [[454, 496], [404, 496]], tone: 'bad' }) + node(k, 480, 486, 'B', 'bad'), 'A.next = B，B.next = A：成环'),
    k.note({ x: 40, y: 560, w: 880, h: 52, lead: '查一个落在这个桶、又不存在的 key 会死循环：', text: '并发写请用 ConcurrentHashMap。' }),
  ].join(''),
});
