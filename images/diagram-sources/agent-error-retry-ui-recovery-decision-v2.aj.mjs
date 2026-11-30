export const meta = {
  name: 'agent-error-retry-ui-recovery-decision-v2',
  article: 'knowledge/frontend/agent-ui/agent-error-retry-ui.md',
  alt: 'Agent 错误恢复决策。先给错误分类，每类对应不同动作：暂时故障（断网、超时、5xx、服务拥塞）有限次自动重试，指数退避加抖动并遵守 Retry-After；输入或工具参数错误让用户改输入，错误和字段关联；登录或授权过期引导重新授权，保留草稿和附件；策略拒绝说明可以修改的范围，但不泄露检测细节；流式回答中途断开保留已生成内容，标记未完成，提供从断点继续或重新生成；副作用未知（外部可能已执行但响应丢失）先按 operationId 对账，不能把没收到 200 当成没发生而直接重试。只有可安全重放的暂时错误才自动重试，其余先保住用户的工作',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 150, h: 412, title: '出错了', sub: '先分类\n再决定动作', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.text({ x: 230, y: 116, text: '错误类型', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 540, y: 116, text: '该做什么', size: 'label', tone: 'muted' }));
  const rows = [
    ['暂时故障', '断网 · 5xx · 服务拥塞', '有限次自动重试', '退避加抖动，遵守 Retry-After', 'ok'],
    ['输入 / 参数错误', '工具参数无效', '让用户改输入', '错误和对应字段关联', 'info'],
    ['授权过期', '登录或授权失效', '引导重新授权', '草稿和附件都保留', 'info'],
    ['策略拒绝', '能力或内容被拒', '说明可改的范围', '不泄露检测细节', 'muted'],
    ['流式中断', '回答写到一半断开', '保留已生成部分', '从断点继续或重新生成', 'warn'],
    ['副作用未知', '外部可能已执行', '先按 operationId 对账', '没收到 200 ≠ 没发生', 'bad'],
  ];
  rows.forEach(([a, as, b, bs, tone], i) => {
    const y = 130 + i * 70;
    s.push(k.arrow({ points: [[190, y + 29], [230, y + 29]] }));
    s.push(k.box({ x: 230, y, w: 270, h: 58, title: a, sub: as, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[500, y + 29], [540, y + 29]], tone }));
    s.push(k.box({ x: 540, y, w: 380, h: 58, title: b, sub: bs, titleSize: 'label', tone, strong: i === 5 }));
  });

  return k.figure({
    h: 680,
    title: 'Agent 错误恢复：先分类，只有能安全重放的才重试',
    subtitle: '错误对象由懂副作用的服务端声明能否重试，不靠 HTTP 方法猜',
    body: s.join('') + k.note({ x: 40, y: 574, w: 880, h: 64, lead: '好的错误体验：', text: '不是把失败藏起来，而是保住已完成的工作，只给安全的下一步。' }),
  });
};
