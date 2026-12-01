export const meta = {
  name: 'kafka-core-commit-window-v1',
  article: 'knowledge/backend/api/kafka-core.md',
  alt: 'Kafka 手动提交 offset 的流程：生产者把事件追加到分区日志末尾；消费组已提交位置为 5，消费者拉取 5、写入业务库成功后再提交 6；如果在写库成功和提交之间崩溃，重启后仍从 5 读，第 5 条会被处理两次，所以业务写入要幂等',
};
export default (k) => k.figure({
  h: 620,
  title: 'Kafka：处理成功再提交 offset，中间仍有重复窗口',
  subtitle: '只画正常流程，省略副本和生产确认；offset 提交的是「下一条要读的位置」',
  body: [
    k.text({ x: 40, y: 138, text: '分区 0 的日志', size: 'label', tone: 'muted' }),
    k.cells({ x: 40, y: 176, values: [0, 1, 2, 3, 4, 5, 6, 7], cw: 60, ch: 50, mark: { 5: 'accent' }, dim: [0, 1, 2, 3, 4], pointers: [{ i: 5, label: '已提交 = 5', tone: 'accent', side: 'top' }], indices: false }),
    k.box({ x: 680, y: 170, w: 240, h: 62, title: '生产者', sub: '追加到日志末尾', tone: 'muted' }),
    k.arrow({ points: [[680, 201], [526, 201]], label: '写入' }),
    k.box({ x: 40, y: 320, w: 250, h: 76, title: '1 拉取第 5 条', sub: '从已提交位置开始读', tone: 'info' }),
    k.box({ x: 355, y: 320, w: 250, h: 76, title: '2 写业务库', sub: '处理第 5 条，事务提交', tone: 'info' }),
    k.box({ x: 670, y: 320, w: 250, h: 76, title: '3 提交 offset = 6', sub: '写到消费组进度', tone: 'accent' }),
    k.arrow({ points: [[290, 358], [355, 358]] }),
    k.arrow({ points: [[605, 358], [670, 358]] }),
    k.box({ x: 355, y: 450, w: 565, h: 72, title: '2 和 3 之间崩溃：重启后仍从 5 读，第 5 条处理两次', tone: 'bad' }),
    k.arrow({ points: [[637, 396], [637, 450]], tone: 'bad' }),
    k.note({ x: 40, y: 546, w: 880, h: 52, lead: '两步不是一个原子操作：', text: '业务写入按事件 ID 幂等，重复投递就无害。' }),
  ].join(''),
});
