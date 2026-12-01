export const meta = {
  name: 'chain-of-responsibility-validation-gates-v1',
  article: 'knowledge/backend/framework/chain-of-responsibility-validation.md',
  alt: '校验责任链：请求依次经过只读的格式校验和业务规则校验，再进入事务内重新核对并幂等写入，全部通过才成功；任一环节失败立即停止并返回明确错误',
};
export default (k) => k.figure({
  h: 480,
  title: '校验责任链：第一条失败就停，全过才写',
  subtitle: '前两关只读；真正的权威判断在事务里重新做一次',
  body: [
    k.box({ x: 40, y: 140, w: 190, h: 84, title: '格式校验', sub: '必填、类型、长度', tone: 'info' }),
    k.box({ x: 270, y: 140, w: 190, h: 84, title: '业务规则', sub: '额度、状态、权限', tone: 'info' }),
    k.box({ x: 500, y: 140, w: 210, h: 84, title: '事务内再核对', sub: '加锁读最新状态\n幂等写入', tone: 'accent' }),
    k.box({ x: 750, y: 140, w: 170, h: 84, title: '成功', tone: 'ok' }),
    k.arrow({ points: [[230, 182], [270, 182]] }),
    k.arrow({ points: [[460, 182], [500, 182]] }),
    k.arrow({ points: [[710, 182], [750, 182]], tone: 'ok' }),
    k.box({ x: 40, y: 310, w: 670, h: 64, title: '返回明确错误（哪一关、什么原因），后面的关不再执行', tone: 'bad' }),
    ...[135, 365, 605].map((x) => k.arrow({ points: [[x, 224], [x, 310]], tone: 'bad', label: '失败', labelAt: [x + 12, 272], labelAnchor: 'start' })),
    k.note({ x: 40, y: 398, w: 880, h: 52, lead: '前面通过只说明「当时成立」：', text: '并发下状态会变，写入前必须在事务里再确认。' }),
  ].join(''),
});
