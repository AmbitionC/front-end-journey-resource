export const meta = {
  name: 'agent-project-evaluation-gates-v4',
  article: 'knowledge/career/agent-project-evaluation.md',
  alt: '决定 Agent 能不能扩大上线的四道门槛。先固定比较基线，用同一批任务和同一套标准。然后依次判断：质量是否达到预定目标（看离线集、切片和区间）；安全硬门槛是否通过（越权、注入、副作用）；影子运行检查输出差异和延迟，灰度真实用户评估业务结果；算上 SLO 和全流程成本后净收益是否成立。任何一道没过，或者证据不足，都暂停扩量，保留失败案例，修订后重新评测。四道全过才逐步扩大上线，放量后仍持续监控，越线就停止或回滚',
};

export default (k) => {
  const s = [];
  const Y = 136, H = 120, W = 130, G = 20;
  const items = [
    ['固定基线', '同任务\n同标准', 'accent', true],
    ['① 质量', '达到目标？\n离线集·切片', 'warn'],
    ['② 安全', '硬门槛？\n越权·注入', 'warn'],
    ['③ 业务结果', '改善了吗？\n灰度用户', 'warn'],
    ['④ 净收益', '成立吗？\nSLO·全成本', 'warn'],
    ['逐步放量', '持续监控\n越线回滚', 'ok', true],
  ];
  items.forEach(([title, sub, tone, strong], i) => {
    const x = 40 + i * (W + G);
    s.push(k.box({ x, y: Y, w: W, h: H, title, sub, titleSize: 'label', tone, strong }));
    if (i < 5) s.push(k.arrow({ points: [[x + W, Y + H / 2], [x + W + G, Y + H / 2]], tone: 'ok' }));
  });
  s.push(k.text({ x: 480, y: Y - 14, text: '每道都过才往右走', size: 'label', tone: 'ok', anchor: 'middle' }));
  [1, 2, 3, 4, 5].forEach((i) => {
    const cx = 40 + i * (W + G) + W / 2;
    s.push(k.arrow({ points: [[cx, Y + H], [cx, 336]], dashed: true, tone: 'bad' }));
  });
  s.push(k.text({ x: 245, y: 300, text: '未通过', size: 'label', tone: 'bad', anchor: 'end' }));
  s.push(k.box({ x: 190, y: 336, w: 730, h: 76, title: '暂停扩量', sub: '证据不足也算未通过；保留失败案例，修订后重新评测', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[190, 374], [105, 374], [105, Y + H]], dashed: true, tone: 'accent' }));

  return k.figure({
    h: 530,
    title: '要不要扩大上线：四道门槛依次过',
    subtitle: '先固定基线，再看质量、安全、业务结果和净收益',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 52, lead: '放量不是终点：', text: '上线后仍按同一套指标监控，越线就停止或回滚。' }),
  });
};
