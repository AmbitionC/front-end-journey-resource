export const meta = {
  name: 'browser-worker-tasks-latest-id-v1',
  article: 'knowledge/fe/browser/browser-worker-tasks.md',
  alt: '主线程先发任务 A（id 1）再发任务 B（id 2），latestId 变为 2；Worker 分片计算，片与片之间才能处理取消消息；B 先完成，回复 id 2 等于 latestId 被提交，A 迟到的 id 1 不等于 2 被丢弃',
};
const X = [300, 640];
export default (k) => k.figure({
  h: 600,
  title: 'Worker 连续请求：只提交最新 ID 的结果',
  subtitle: '教学假设：先发 A 再发 B，B 先算完；错误消息同样要带 ID',
  body: [
    k.box({ x: X[0] - 110, y: 116, w: 220, h: 64, title: '主线程', sub: 'latestId', tone: 'muted' }),
    k.box({ x: X[1] - 110, y: 116, w: 220, h: 64, title: 'Worker', tone: 'muted' }),
    ...X.map((x) => k.arrow({ points: [[x, 180], [x, 470]], tone: 'faint', dashed: true, head: false })),
    k.arrow({ points: [[X[0] + 6, 222], [X[1] - 6, 222]], label: '任务 A · id 1' }),
    k.arrow({ points: [[X[0] + 6, 272], [X[1] - 6, 272]], tone: 'accent', label: '任务 B · id 2（latestId = 2）' }),
    k.arrow({ points: [[X[1] - 6, 342], [X[0] + 6, 342]], tone: 'ok', dashed: true, label: '结果 · id 2' }),
    k.arrow({ points: [[X[1] - 6, 422], [X[0] + 6, 422]], tone: 'bad', dashed: true, label: '结果 · id 1（迟到）' }),
    k.box({ x: 40, y: 320, w: 220, h: 44, title: '2 = latest：提交', tone: 'ok' }),
    k.box({ x: 40, y: 400, w: 220, h: 44, title: '1 ≠ 2：丢弃', tone: 'bad' }),
    k.box({ x: 690, y: 222, w: 230, h: 200, title: '分片计算', sub: '每片之间让出事件循环\n才能收到取消消息\n同步长循环收不到', tone: 'info' }),
    k.note({ x: 40, y: 500, w: 880, h: 64, lead: 'ID 管结果归属，分片管能不能停：', text: '丢弃旧结果不会省掉已经在跑的旧计算，两者互不替代。' }),
  ].join(''),
});
