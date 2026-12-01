export const meta = {
  name: 'java-thread-pool-shutdown-v1',
  article: 'knowledge/backend/java/java-thread-pool.md',
  alt: '线程池关闭：shutdown 后拒绝新任务、继续处理已接纳任务；shutdownNow 尝试中断运行中任务并返回队列中未开始的任务；两条路都要等任务实际结束，awaitTermination 返回 true 才算已终止',
};
export default (k) => k.figure({
  h: 560,
  title: '关闭线程池：发起关闭不等于已经终止',
  subtitle: 'shutdown / shutdownNow 都不等待；只有 awaitTermination 返回 true（或 isTerminated）才说明结束了',
  body: [
    k.box({ x: 40, y: 140, w: 170, h: 84, title: '正常运行', sub: '接纳新任务', tone: 'muted' }),
    k.box({ x: 310, y: 140, w: 240, h: 84, title: '有序关闭', sub: '拒绝新任务\n已接纳的继续跑完', tone: 'accent' }),
    k.box({ x: 310, y: 330, w: 240, h: 104, title: '尽力停止', sub: '中断运行中的任务\n返回队列里未开始的任务', tone: 'warn' }),
    k.box({ x: 680, y: 140, w: 240, h: 84, title: '已终止', sub: 'isTerminated() = true', tone: 'ok' }),
    k.arrow({ points: [[210, 182], [310, 182]], tone: 'accent', label: 'shutdown()' }),
    k.arrow({ points: [[550, 182], [680, 182]], tone: 'ok', label: '任务全部结束' }),
    k.arrow({ points: [[125, 224], [125, 382], [310, 382]], tone: 'warn', label: 'shutdownNow()', labelAt: [137, 300], labelAnchor: 'start' }),
    k.arrow({ points: [[430, 224], [430, 330]], tone: 'warn', label: 'shutdownNow()', labelAt: [442, 284], labelAnchor: 'start' }),
    k.arrow({ points: [[550, 382], [800, 382], [800, 224]], tone: 'ok', label: '任务实际结束', labelAt: [675, 372] }),
    k.text({ x: 570, y: 420, text: '不响应中断的任务可能一直停不下来', size: 'label', tone: 'muted' }),
    k.note({ x: 40, y: 476, w: 880, h: 52, lead: '收尾要分开处理：', text: '返回的任务、结果未知的任务、还在等结果的调用方。' }),
  ].join(''),
});
