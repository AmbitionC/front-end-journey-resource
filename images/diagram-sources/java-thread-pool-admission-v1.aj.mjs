export const meta = {
  name: 'java-thread-pool-admission-v1',
  article: 'knowledge/backend/java/java-thread-pool.md',
  alt: 'ThreadPoolExecutor 接纳任务的三道判断：线程数小于核心数就新建核心线程；否则队列能放下就入队；队列满且线程数小于最大数才新建非核心线程；都不行或池已关闭进入拒绝处理器，CallerRuns 让提交线程自己执行',
};
const L = 40, LW = 260, R = 420, RW = 500, H = 72;
const ys = [228, 336, 444, 552];
export default (k) => k.figure({
  h: 760,
  title: '线程池接纳任务：先核心线程，再排队，最后才扩容',
  subtitle: 'JDK 21 ThreadPoolExecutor.execute 的简化路径；实现会在并发关闭时复核状态',
  body: [
    k.box({ x: L, y: 120, w: LW, h: 64, title: 'execute(task)', sub: '由提交线程调用', tone: 'muted' }),
    k.box({ x: L, y: ys[0], w: LW, h: H, title: '线程数 < core？', tone: 'info' }),
    k.box({ x: L, y: ys[1], w: LW, h: H, title: '队列还放得下？', tone: 'info' }),
    k.box({ x: L, y: ys[2], w: LW, h: H, title: '线程数 < max？', tone: 'info' }),
    k.box({ x: L, y: ys[3], w: LW, h: H, title: '拒绝处理器', sub: '饱和，或池已关闭', tone: 'bad' }),
    k.arrow({ points: [[L + LW / 2, 184], [L + LW / 2, ys[0]]] }),
    ...[0, 1, 2].map((i) => k.arrow({ points: [[L + LW / 2, ys[i] + H], [L + LW / 2, ys[i + 1]]], label: '否', labelAt: [L + LW / 2 + 14, ys[i] + H + 24], labelAnchor: 'start' })),
    k.box({ x: R, y: ys[0], w: RW, h: H, title: '新建核心线程', sub: '这个任务直接交给新线程执行', tone: 'accent' }),
    k.box({ x: R, y: ys[1], w: RW, h: H, title: '入队等待', sub: '空闲的工作线程从队列里领取', tone: 'accent' }),
    k.box({ x: R, y: ys[2], w: RW, h: H, title: '新建非核心线程', sub: '空闲超过 keepAliveTime 后回收', tone: 'accent' }),
    k.box({ x: R, y: ys[3], w: RW, h: H, title: '按策略处理', sub: 'Abort 抛异常 · CallerRuns 提交线程自己跑 · Discard 丢弃', tone: 'bad' }),
    ...[0, 1, 2].map((i) => k.arrow({ points: [[L + LW, ys[i] + H / 2], [R, ys[i] + H / 2]], tone: 'accent', label: '是' })),
    k.arrow({ points: [[L + LW, ys[3] + H / 2], [R, ys[3] + H / 2]], tone: 'bad' }),
    k.note({ x: 40, y: 660, w: 880, h: 56, lead: '推演 core=1、max=2、队列容量=1：', text: 'A 建核心线程，B 入队，C 建第二个线程，D 被拒。' }),
  ].join(''),
});
