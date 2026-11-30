export const meta = {
  name: 'on-policy-distillation-student-distribution-v2',
  article: 'knowledge/llm/basics/on-policy-distillation.md',
  alt: '离线蒸馏和在线策略蒸馏 OPD 的对比。离线蒸馏的训练分布是固定的：固定数据来自人工语料或教师预先生成的轨迹，学生在上面训练，部署后会遇到训练里没见过的状态，误差沿着轨迹累积。OPD 的训练分布跟着学生走：学生按当前策略生成回答或 Agent 轨迹，系统记录学生访问的状态，一个或多个领域教师在这些状态上给出全词表概率分布，用 KL 等分布损失更新学生，新学生再次采样，形成循环。下方三点：KL 方向不同效果不同，学生对教师更关注学生已放概率的地方，教师对学生要求覆盖教师认为可能的 Token；多教师要按任务路由，冲突要有规则，词表要对齐；代价是教师全词表前向，计算、网络和存储开销都大。OPD 仍是蒸馏，数据来自学生，监督来自教师分布，不等于强化学习',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 880, h: 140, label: '离线蒸馏：训练分布固定' }));
  [['固定数据', '人工语料\n或教师预先生成', 'muted'], ['学生训练', '只见过\n这批状态', 'muted'], ['部署后', '遇到没见过\n的状态', 'warn'], ['误差累积', '一步错\n后面跟着错', 'warn']].forEach(([t, sub, tone], i) => {
    const x = 56 + i * 216;
    s.push(k.box({ x, y: 172, w: 200, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 200, 214], [x + 216, 214]] }));
  });
  s.push(k.panel({ x: 40, y: 300, w: 880, h: 196, label: 'OPD：训练分布跟着学生走' }));
  [['学生生成', '按当前策略\n写回答或轨迹', 'info'], ['记录状态', '保留学生\n真正走到的状态', 'info'], ['教师给分布', '领域教师返回\n全词表概率', 'accent'], ['更新学生', 'KL 等分布损失\n逼近教师', 'ok']].forEach(([t, sub, tone], i) => {
    const x = 56 + i * 216;
    s.push(k.box({ x, y: 342, w: 200, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 200, 384], [x + 216, 384]] }));
  });
  s.push(k.arrow({ points: [[804, 426], [804, 450], [156, 450], [156, 426]], dashed: true }));
  s.push(k.text({ x: 400, y: 480, text: '新学生再采样，训练分布随之更新', size: 'label', tone: 'muted' }));
  [['KL 方向', '学生对教师：盯住学生已有的\n教师对学生：要求覆盖教师的', 'muted'], ['多教师', '按任务路由，冲突有规则\n词表要先对齐', 'muted'], ['代价', '教师全词表前向\n计算和传输开销大', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 526, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 746,
    title: '在线策略蒸馏 OPD：在学生会犯错的地方教',
    subtitle: '离线蒸馏的数据固定，OPD 的数据来自学生自己',
    body: s.join('') + k.note({ x: 40, y: 640, w: 880, h: 64, lead: '区分：', text: 'OPD 仍是蒸馏，数据来自学生，监督来自教师分布，不等于强化学习。' }),
  });
};
