export const meta = {
  name: 'garbage-collection-reachability-v1',
  article: 'knowledge/cs/os/garbage-collection.md',
  alt: '追踪式 GC 的可达性：根集合（栈上的局部变量、静态字段等）引用 A，A 引用 B，A 和 B 可达；C 和 D 互相引用但没有任何从根出发的路径，追踪式回收会把它们一起判为不可达并回收',
};
export default (k) => k.figure({
  h: 500,
  title: 'GC 可达性：从根走得到的才活着',
  subtitle: '追踪式回收只看引用路径，不看业务「以后还用不用」',
  body: [
    k.box({ x: 40, y: 170, w: 200, h: 100, title: '根集合', sub: '栈上局部变量\n静态字段、JNI 引用', tone: 'info' }),
    k.panel({ x: 300, y: 120, w: 300, h: 200, label: '可达：保留', tone: 'ok' }),
    k.box({ x: 320, y: 186, w: 110, h: 68, title: 'A', tone: 'ok' }),
    k.box({ x: 470, y: 186, w: 110, h: 68, title: 'B', tone: 'ok' }),
    k.arrow({ points: [[240, 220], [320, 220]], tone: 'accent' }),
    k.arrow({ points: [[430, 220], [470, 220]], tone: 'accent' }),
    k.panel({ x: 640, y: 120, w: 280, h: 200, label: '不可达：回收', tone: 'bad' }),
    k.box({ x: 660, y: 186, w: 100, h: 68, title: 'C', tone: 'muted' }),
    k.box({ x: 800, y: 186, w: 100, h: 68, title: 'D', tone: 'muted' }),
    k.arrow({ points: [[760, 208], [800, 208]] }),
    k.arrow({ points: [[800, 232], [760, 232]] }),
    k.text({ x: 780, y: 290, text: 'C ⇄ D 互相引用', size: 'label', tone: 'muted', anchor: 'middle' }),
    k.text({ x: 40, y: 368, text: '只做引用计数：C、D 的计数都不为 0，会一直漏着 → 循环引用要靠追踪或弱引用解决', size: 'label', tone: 'sec' }),
    k.text({ x: 40, y: 400, text: '内存泄漏常见的反面：对象其实还被缓存、监听器、静态集合引用着，GC 认为它活着', size: 'label', tone: 'sec' }),
    k.note({ x: 40, y: 428, w: 880, h: 48, lead: '可达 ≠ 有用：', text: '要释放就断开引用；文件、连接等资源还要显式关闭。' }),
  ].join(''),
});
