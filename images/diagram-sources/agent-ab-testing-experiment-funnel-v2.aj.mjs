export const meta = {
  name: 'agent-ab-testing-experiment-funnel-v2',
  article: 'knowledge/llm/production/agent-ab-testing.md',
  alt: 'Agent A/B 实验的流程。开始前写预注册实验卡并冻结：假设、人群、随机化单位、主指标、护栏、最小样本和分析窗口。随机化单位通常按用户，用稳定实验 ID 加单位 ID 做哈希分桶并保持粘性；按消息随机会让同一对话在 A、B 之间跳，污染状态和记忆。分配不等于曝光：曝光在确定版本、请求即将被处理时记录，失败的请求也要算进分母，只在成功时记曝光会让 B 看起来异常好。观察期要覆盖工作日、周末和任务周期，不能每天看显著性、在最好看的那天停。分析报告绝对差、相对差、置信区间、样本量和缺失。决策规则：主指标改善且护栏通过，考虑推广；只有成本或延迟改善，按预注册的非劣界判断；主指标改善但护栏失败，不推广；证据不足就延长或重新设计。安全违规、越权工具、重复副作用这类护栏不进加权总分，一次严重事件不能被平均质量抵消',
};

export default (k) => {
  const s = [];
  const st = [
    ['① 预注册', '假设 · 主指标\n护栏 · 最小样本', 'accent'],
    ['② 随机分配', '按用户稳定哈希\n实验期间保持粘性', 'info'],
    ['③ 记曝光', '版本确定即记\n失败也进分母', 'warn'],
    ['④ 观察窗口', '覆盖工作日和周末\n不每天偷看', 'info'],
    ['⑤ 分析', '绝对差 · 相对差\n置信区间 · 缺失', 'info'],
  ];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 100, title: t, sub, titleSize: 'body', tone, strong: i === 0 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 180], [x + 180, 180]] }));
  });
  s.push(k.box({ x: 40, y: 254, w: 340, h: 64, title: '按消息随机 ✗', sub: '同一对话在 A、B 间跳，记忆被污染', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.box({ x: 400, y: 254, w: 340, h: 64, title: '只在成功时记曝光 ✗', sub: '失败从分母消失，B 显得特别好', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[210, 230], [210, 254]], tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[570, 230], [570, 254]], tone: 'bad', dashed: true }));

  s.push(k.arrow({ points: [[840, 230], [840, 376]] }));
  s.push(k.text({ x: 40, y: 362, text: '⑥ 按预注册的规则做决定', size: 'label', tone: 'muted', weight: 600 }));
  const d = [
    ['主指标好 + 护栏过', '考虑推广，仍走灰度', 'ok'],
    ['只省了成本或延迟', '按非劣界判断', 'info'],
    ['主指标好 + 护栏没过', '不推广', 'bad'],
    ['证据不足', '延长或重新设计', 'warn'],
  ];
  d.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 376, w: 208, h: 68, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 560,
    title: 'Agent A/B 实验：先写死规则，再看数据',
    subtitle: '否则很容易从几十个指标里挑出一条“显著”的故事',
    body: s.join('') + k.note({ x: 40, y: 468, w: 880, h: 64, lead: '护栏不进加权总分：', text: '越权工具、数据泄露、重复副作用单独阻断，不能被平均质量的提升抵消。' }),
  });
};
