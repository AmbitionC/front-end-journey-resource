export const meta = {
  name: 'spring-external-config-snapshot-v1',
  article: 'knowledge/backend/java/spring-external-config.md',
  alt: '动态配置的应用流程：配置中心发布带单调版本的完整快照，应用收到通知后拉取完整版本、解析并校验，通过就原子替换当前快照，业务每次请求只读一份快照；校验失败保留最后有效版本；定时对账发现漏掉的版本时重新拉取全量',
};
export default (k) => k.figure({
  h: 620,
  title: '动态配置：整版校验，一次替换',
  subtitle: '通知只是加快更新，版本对账才是兜底；不要一边收事件一边改共享对象',
  body: [
    k.box({ x: 40, y: 140, w: 180, h: 76, title: '配置中心', sub: '发布单调递增版本', tone: 'muted' }),
    k.box({ x: 330, y: 140, w: 240, h: 76, title: '拉取完整快照', sub: '按版本号取全量', tone: 'info' }),
    k.box({ x: 680, y: 140, w: 240, h: 76, title: '解析 + 校验', sub: 'Schema 与业务约束', tone: 'info' }),
    k.arrow({ points: [[220, 178], [330, 178]], label: '变更通知' }),
    k.arrow({ points: [[570, 178], [680, 178]] }),
    k.box({ x: 40, y: 300, w: 180, h: 76, title: '定时对账', sub: '比对已应用版本', tone: 'muted' }),
    k.arrow({ points: [[220, 338], [400, 338], [400, 216]], dashed: true, label: '发现漏掉的版本', labelAt: [232, 328], labelAnchor: 'start' }),
    k.box({ x: 680, y: 300, w: 240, h: 76, title: '原子替换当前快照', sub: '一次引用切换', tone: 'accent' }),
    k.arrow({ points: [[800, 216], [800, 300]], tone: 'accent', label: '通过', labelAt: [812, 264], labelAnchor: 'start' }),
    k.box({ x: 680, y: 440, w: 240, h: 76, title: '业务请求', sub: '开头取一次快照用到底', tone: 'accent' }),
    k.arrow({ points: [[800, 376], [800, 440]], tone: 'accent' }),
    k.box({ x: 330, y: 440, w: 240, h: 76, title: '保留最后有效版本', sub: '暴露错误，等下一版', tone: 'bad' }),
    k.arrow({ points: [[700, 216], [700, 262], [500, 262], [500, 440]], tone: 'bad', label: '失败', labelAt: [512, 300], labelAnchor: 'start' }),
    k.note({ x: 40, y: 544, w: 880, h: 52, lead: '回滚也发新版本：', text: '把旧内容作为更大的版本号重新发布，别把版本号往回拨。' }),
  ].join(''),
});
