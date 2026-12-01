export const meta = {
  name: 'java-thread-local-map-v1',
  article: 'knowledge/backend/java/java-thread-local.md',
  alt: '两个工作线程各自持有 ThreadLocalMap，同一个 ThreadLocal 对象在两张表里都是弱引用 key，各自的 value 是强引用；key 被回收后 value 仍挂在活着的线程上，所以请求结束要 remove',
};
export default (k) => k.figure({
  h: 620,
  title: 'ThreadLocal：值存在线程自己的表里',
  subtitle: '同一个 ThreadLocal 对象当 key，每个线程一份独立的 Entry（OpenJDK 21 实现）',
  body: [
    k.box({ x: 40, y: 130, w: 180, h: 72, title: '工作线程 A', sub: 'threadLocals 字段', tone: 'muted' }),
    k.box({ x: 290, y: 130, w: 280, h: 72, title: 'A 的 ThreadLocalMap', sub: 'Entry：key ｜ value', tone: 'info' }),
    k.box({ x: 680, y: 130, w: 240, h: 72, title: 'A 的值', sub: 'requestId = a-17', tone: 'accent' }),
    k.box({ x: 290, y: 270, w: 280, h: 72, title: 'ThreadLocal 对象', sub: 'static REQUEST_ID', tone: 'default' }),
    k.box({ x: 40, y: 410, w: 180, h: 72, title: '工作线程 B', sub: 'threadLocals 字段', tone: 'muted' }),
    k.box({ x: 290, y: 410, w: 280, h: 72, title: 'B 的 ThreadLocalMap', sub: 'Entry：key ｜ value', tone: 'info' }),
    k.box({ x: 680, y: 410, w: 240, h: 72, title: 'B 的值', sub: 'requestId = b-03', tone: 'accent' }),
    k.arrow({ points: [[220, 166], [290, 166]], label: '持有' }),
    k.arrow({ points: [[220, 446], [290, 446]], label: '持有' }),
    k.arrow({ points: [[570, 166], [680, 166]], tone: 'accent', label: 'value 强引用' }),
    k.arrow({ points: [[570, 446], [680, 446]], tone: 'accent', label: 'value 强引用' }),
    k.arrow({ points: [[430, 202], [430, 270]], dashed: true, label: 'key 弱引用', labelAt: [442, 242], labelAnchor: 'start' }),
    k.arrow({ points: [[430, 410], [430, 342]], dashed: true, label: 'key 弱引用', labelAt: [442, 382], labelAnchor: 'start' }),
    k.note({ x: 40, y: 526, w: 880, h: 56, lead: '线程不死值就不走：', text: '线程池复用线程时，请求结束在 finally 里 remove()。' }),
  ].join(''),
});
