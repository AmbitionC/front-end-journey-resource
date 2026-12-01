export const meta = {
  name: 'agent-intent-clarification-gate-v1',
  article: 'knowledge/llm/agent/agent-intent-clarification.md',
  alt: '意图澄清的判断：把用户输入拆成目标、对象、约束、授权四个槽位；信息够、可撤销且低风险就直接执行，缺关键槽位或解释有分歧就问一个最小问题后重新填槽，有副作用或超出授权就先让用户确认，最后进入路由、执行与评估',
};
const SLOTS = ['目标', '对象', '约束', '授权'];
export default (k) => k.figure({
  h: 600,
  title: '意图澄清：先判断能不能行动，再决定问不问',
  subtitle: '例：「把上周的异常订单处理掉」可能是导出清单、标记异常，或真的退款',
  body: [
    k.box({ x: 60, y: 124, w: 220, h: 72, title: '用户一句话', sub: '常缺目标、对象或范围', tone: 'muted' }),
    k.arrow({ points: [[280, 160], [320, 160]] }),
    ...SLOTS.map((s, i) => k.box({ x: 320 + i * 147, y: 124, w: 135, h: 72, title: s, tone: 'info' })),
    k.arrow({ points: [[605, 196], [605, 226]], head: false }),
    k.arrow({ points: [[190, 226], [770, 226]], head: false }),
    ...[190, 480, 770].map((x) => k.arrow({ points: [[x, 226], [x, 260]] })),
    k.box({ x: 60, y: 260, w: 260, h: 84, title: '直接执行', sub: '信息够、可撤销、低风险', tone: 'ok' }),
    k.box({ x: 350, y: 260, w: 260, h: 84, title: '问一个最小问题', sub: '缺关键槽位或解释分歧\n回答后重新填槽', tone: 'warn' }),
    k.box({ x: 640, y: 260, w: 260, h: 84, title: '先确认再做', sub: '有副作用或超出授权', tone: 'bad' }),
    k.arrow({ points: [[190, 344], [190, 410]], tone: 'ok' }),
    k.arrow({ points: [[770, 344], [770, 410]], tone: 'bad', label: '用户确认后', labelAt: [782, 380], labelAnchor: 'start' }),
    k.box({ x: 60, y: 410, w: 840, h: 64, title: '路由、执行、评估结果', tone: 'accent' }),
    k.note({ x: 40, y: 506, w: 880, h: 56, lead: '两条线各管一件事：', text: '置信度决定要不要继续问，风险和授权范围决定能不能做。' }),
  ].join(''),
});
