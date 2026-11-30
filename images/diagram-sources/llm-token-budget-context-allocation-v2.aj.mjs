export const meta = {
  name: 'llm-token-budget-context-allocation-v2',
  article: 'knowledge/llm/dev/llm-token-budget.md',
  alt: '上下文窗口 W 按预算分成八块：S 系统与安全指令、P 受保护的业务事实、H 会话摘要与近期历史、R 检索证据、T 工具定义与结果、U 当前用户输入、O 预留输出、M 估算误差和协议开销的安全余量，总和不超过 W。预算器先锁定 S、U、最低输出 O 和余量 M，这几块受保护；剩下的再在 P、H、R、T 之间按任务分配。超出窗口时按顺序收缩：先删重复检索块和低相关候选，再把工具结果投影成任务需要的字段，再压缩旧历史、保留近期原文，再缩短可选示例和描述，再降低输出目标或拆成分阶段任务，仍然超限就明确失败或请用户缩小范围。不能从数组头部机械截断，那里常放系统规则；也不能静默截掉用户输入尾部，否定条件、日期和输出格式可能正好在最后',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 130, text: 'S + P + H + R + T + U + O + M ≤ W（宽度示意）', size: 'label', tone: 'muted', weight: 600 }));
  const seg = [
    ['S', '系统规则', 70, 'accent', true], ['P', '业务事实', 80, 'info', false], ['H', '历史', 120, 'info', false],
    ['R', '检索证据', 190, 'info', false], ['T', '工具', 110, 'info', false], ['U', '用户输入', 80, 'accent', true],
    ['O', '预留输出', 170, 'accent', true], ['M', '余量', 60, 'accent', true],
  ];
  let x = 40;
  seg.forEach(([t, sub, w, tone, locked]) => {
    s.push(k.box({ x, y: 146, w, h: 64, title: t, sub, titleSize: 'body', tone, strong: locked }));
    x += w;
  });
  s.push(k.text({ x: 40, y: 238, text: '粗框 = 先锁定，不参与挤占', size: 'note', tone: 'accent' }));
  s.push(k.text({ x: 920, y: 238, text: 'P / H / R / T 按任务分配剩下的空间', size: 'note', tone: 'sec', anchor: 'end' }));

  s.push(k.text({ x: 40, y: 286, text: '超出 W 时，按这个顺序收缩', size: 'label', tone: 'muted', weight: 600 }));
  const steps = [
    ['① 删重复检索块和低相关候选', 'muted'], ['② 工具结果只投影任务字段', 'muted'], ['③ 压缩旧历史，保留近期原文', 'muted'],
    ['④ 缩短可选示例和描述', 'warn'], ['⑤ 降低输出目标或分阶段', 'warn'], ['⑥ 仍超限：明确失败或请用户缩小范围', 'bad'],
  ];
  steps.forEach(([t, tone], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    s.push(k.box({ x: 40 + col * 450, y: 300 + row * 58, w: 430, h: 46, title: t, titleSize: 'label', tone, align: 'start' }));
  });

  return k.figure({
    h: 570,
    title: 'Token 预算：先锁住不能丢的，再分剩下的',
    subtitle: '输出预留不是“剩多少用多少”，否则一段长检索就会把答案挤断',
    body: s.join('') + k.note({ x: 40, y: 486, w: 880, h: 60, lead: '两种错误截断：', text: '从数组头部 slice 会删掉系统规则；从用户输入尾部截，会丢掉否定条件和格式要求。' }),
  });
};
