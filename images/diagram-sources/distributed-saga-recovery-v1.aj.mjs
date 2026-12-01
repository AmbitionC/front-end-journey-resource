export const meta = {
  name: 'distributed-saga-recovery-v1',
  article: 'knowledge/backend/storage/distributed-saga-consistency.md',
  alt: '下单 Saga 的恢复路径：先预留库存，再授权支付，成功就确认订单；支付确定失败就释放库存；超时或结果未知先用稳定操作 ID 查询，实际成功则确认订单、实际失败再释放库存；补偿本身失败时持久化恢复任务继续重试',
};
export default (k) => k.figure({
  h: 600,
  title: 'Saga：结果未知先查，再决定确认还是补偿',
  subtitle: '每一步是一个本地事务；流程状态和尝试记录要落库，不能只靠内存里的 catch',
  body: [
    k.box({ x: 40, y: 140, w: 200, h: 80, title: '预留库存', tone: 'info' }),
    k.box({ x: 340, y: 140, w: 240, h: 80, title: '授权支付', sub: '带稳定操作 ID', tone: 'info' }),
    k.box({ x: 680, y: 140, w: 240, h: 80, title: '确认订单', tone: 'ok' }),
    k.arrow({ points: [[240, 180], [340, 180]] }),
    k.arrow({ points: [[580, 180], [680, 180]], tone: 'ok', label: '成功' }),
    k.box({ x: 40, y: 330, w: 200, h: 80, title: '释放库存', sub: '补偿动作', tone: 'bad' }),
    k.box({ x: 340, y: 330, w: 240, h: 80, title: '查询支付结果', sub: '按同一个操作 ID', tone: 'warn' }),
    k.arrow({ points: [[390, 220], [390, 270], [140, 270], [140, 330]], tone: 'bad', label: '确定失败', labelAt: [152, 260], labelAnchor: 'start' }),
    k.arrow({ points: [[500, 220], [500, 330]], tone: 'warn', label: '超时 / 未知', labelAt: [512, 280], labelAnchor: 'start' }),
    k.arrow({ points: [[340, 370], [240, 370]], tone: 'bad', label: '实际失败' }),
    k.arrow({ points: [[580, 370], [800, 370], [800, 220]], tone: 'ok', label: '实际成功', labelAt: [620, 360], labelAnchor: 'start' }),
    k.box({ x: 40, y: 450, w: 540, h: 64, title: '补偿也失败：写入恢复任务，持续重试，必要时人工处理', tone: 'muted', dashed: true }),
    k.arrow({ points: [[140, 410], [140, 450]], dashed: true }),
    k.note({ x: 40, y: 530, w: 880, h: 48, lead: '补偿是新的业务动作：', text: '退款、释放不等于把历史抹掉，也可能再次失败。' }),
  ].join(''),
});
