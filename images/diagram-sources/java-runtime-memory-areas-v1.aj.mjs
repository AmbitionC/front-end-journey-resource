export const meta = {
  name: 'java-runtime-memory-areas-v1',
  article: 'knowledge/backend/java/java-runtime-memory.md',
  alt: 'JVM 运行时数据区：所有线程共享堆和方法区，每个线程私有程序计数器、JVM 栈和可选的本地方法栈；直接内存等本地资源不在堆里。每个区域出问题时看的证据不同',
};
export default (k) => k.figure({
  h: 640,
  title: 'JVM 运行时数据区：先分共享和私有，再按区域取证',
  subtitle: 'JVMS 只规定逻辑区域，物理布局由实现决定；这张图不是 JMM（内存模型）',
  body: [
    k.panel({ x: 40, y: 112, w: 420, h: 340, label: '所有线程共享' }),
    k.box({ x: 60, y: 160, w: 380, h: 120, title: '堆', sub: '对象实例与数组，由 GC 管理\n出问题看：GC 趋势、堆快照引用链', tone: 'accent' }),
    k.box({ x: 60, y: 300, w: 380, h: 132, title: '方法区（含运行时常量池）', sub: '类结构、字段和方法信息\n出问题看：类数量、类加载器生命周期', tone: 'info' }),
    k.panel({ x: 500, y: 112, w: 420, h: 340, label: '每个线程一份' }),
    k.box({ x: 520, y: 160, w: 180, h: 72, title: '线程 1', sub: 'PC 计数器', tone: 'muted' }),
    k.box({ x: 720, y: 160, w: 180, h: 72, title: '线程 2', sub: 'PC 计数器', tone: 'muted' }),
    k.box({ x: 520, y: 248, w: 180, h: 84, title: 'JVM 栈', sub: '调用帧、局部变量', tone: 'warn' }),
    k.box({ x: 720, y: 248, w: 180, h: 84, title: 'JVM 栈', sub: '调用帧、局部变量', tone: 'warn' }),
    k.box({ x: 520, y: 348, w: 180, h: 84, title: '本地方法栈', sub: '实现可选', tone: 'muted', dashed: true }),
    k.box({ x: 720, y: 348, w: 180, h: 84, title: '本地方法栈', sub: '实现可选', tone: 'muted', dashed: true }),
    k.box({ x: 40, y: 476, w: 880, h: 64, title: '堆外：直接内存、VM 内部和其他本地分配', sub: '不算在 -Xmx 里，出问题看进程内存和本地内存跟踪', tone: 'muted', dashed: true }),
    k.note({ x: 40, y: 560, w: 880, h: 52, lead: '栈溢出看调用深度，线程太多看线程数：', text: '栈问题和堆问题的证据不一样。' }),
  ].join(''),
});
