export const meta = {
  name: 'async-job-queue-cancel-states-v1',
  article: 'knowledge/backend/api/async-job-queue.md',
  alt: '延迟任务的开始与取消：待执行时 Worker 领取和用户取消用同一个条件更新抢，只有一方成功；已经运行时取消只记录停止请求，Worker 在安全点停下并确认后才算已取消，若来不及已经做完则保留已完成，不被取消覆盖',
};
export default (k) => k.figure({
  h: 540,
  title: '取消延迟任务：抢条件更新，已完成不能被擦掉',
  subtitle: '省略到期扫描、续租等状态；状态改动都用「当前状态 = X 才更新」的条件写',
  body: [
    k.box({ x: 40, y: 140, w: 220, h: 80, title: '待执行', sub: 'pending', tone: 'muted' }),
    k.box({ x: 360, y: 140, w: 240, h: 80, title: '运行中', sub: 'running', tone: 'info' }),
    k.box({ x: 700, y: 140, w: 220, h: 80, title: '已完成', sub: '事实保留', tone: 'ok' }),
    k.box({ x: 40, y: 330, w: 220, h: 80, title: '已取消', sub: 'cancelled', tone: 'muted' }),
    k.box({ x: 360, y: 330, w: 240, h: 80, title: '停止请求已记录', sub: 'running + cancelRequested', tone: 'warn' }),
    k.arrow({ points: [[260, 180], [360, 180]], tone: 'accent', label: 'Worker 领取' }),
    k.arrow({ points: [[600, 180], [700, 180]], tone: 'ok', label: '正常跑完' }),
    k.arrow({ points: [[150, 220], [150, 330]], tone: 'bad', label: '取消先抢到', labelAt: [162, 280], labelAnchor: 'start' }),
    k.arrow({ points: [[480, 220], [480, 330]], tone: 'warn', label: '运行中收到取消', labelAt: [492, 280], labelAnchor: 'start' }),
    k.arrow({ points: [[360, 370], [260, 370]], label: '安全点停下' }),
    k.arrow({ points: [[600, 370], [810, 370], [810, 220]], tone: 'ok', label: '来不及，已经做完', labelAt: [620, 360], labelAnchor: 'start' }),
    k.note({ x: 40, y: 450, w: 880, h: 52, lead: '「已请求停止」和「已经停止」是两件事：', text: '外部调用发出去了还要对账，删记录撤不回副作用。' }),
  ].join(''),
});
