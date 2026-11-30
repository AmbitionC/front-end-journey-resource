export const meta = {
  name: 'agent-first-demo-loop-v3',
  article: 'knowledge/llm/agent/agent-first-demo.md',
  alt: '最小智能体循环。用户问题交给模型思考（Thought），模型判断能否直接返回最终回答：能就结束；不能就提出 Action，也就是结构化的工具调用。程序先校验参数再真实执行工具，结果无论成功还是错误都变成 Observation 写回轨迹，作为下一轮输入交还模型。循环外有停止条件：达到最大步数、超时、权限不足或预算耗尽时强制停止。有副作用的 Action 要走模型提议、程序验证、用户批准、工具执行这条路',
};

export default (k) => {
  const s = [];
  const Y = 136, H = 84;
  s.push(k.box({ x: 40, y: Y, w: 130, h: H, title: '用户问题', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[170, Y + 42], [210, Y + 42]] }));
  s.push(k.box({ x: 210, y: Y, w: 190, h: H, title: '模型 Thought', sub: '读问题和轨迹', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[400, Y + 42], [440, Y + 42]] }));
  s.push(k.box({ x: 440, y: Y, w: 180, h: H, title: '能直接回答吗', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[620, Y + 42], [760, Y + 42]], tone: 'ok', label: '能', labelAt: [690, Y + 30] }));
  s.push(k.box({ x: 760, y: Y, w: 160, h: H, title: '最终回答', sub: 'Final', titleSize: 'label', tone: 'ok', strong: true }));
  // 不能 → Action
  s.push(k.arrow({ points: [[530, Y + H], [530, 262], [810, 262], [810, 300]], label: '不能', labelAt: [560, 254] }));
  const R = 300, RH = 96;
  s.push(k.box({ x: 700, y: R, w: 220, h: RH, title: 'Action', sub: '结构化工具调用\n不用正则解析', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[700, R + 48], [650, R + 48]] }));
  s.push(k.box({ x: 440, y: R, w: 210, h: RH, title: '工具执行', sub: '程序先校验参数\n再真实执行', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[440, R + 48], [400, R + 48]] }));
  s.push(k.box({ x: 210, y: R, w: 190, h: RH, title: 'Observation', sub: '成功或错误\n都写回轨迹', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[305, R], [305, Y + H]], tone: 'accent' }));
  s.push(k.text({ x: 292, y: 268, text: '下一轮输入', size: 'label', tone: 'accent', anchor: 'end' }));
  // 停止条件
  s.push(k.panel({ x: 40, y: 432, w: 880, h: 112, label: '停止条件：任一触发就强制结束，不再交给模型', tone: 'bad' }));
  const items = ['达到最大步数', '超时', '权限不足', '预算耗尽'];
  items.forEach((t, i) => s.push(k.box({ x: 60 + i * 212, y: 476, w: 196, h: 48, title: t, titleSize: 'label', tone: 'bad' })));

  return k.figure({
    h: 660,
    title: '最小智能体：一个受控的循环',
    subtitle: '模型提出动作，程序执行工具，结果回到上下文，循环决定继续还是结束',
    body: s.join('') + k.note({ x: 40, y: 572, w: 880, h: 52, lead: '有副作用的 Action：', text: '模型提议 → 程序验证 → 用户批准 → 工具执行。' }),
  });
};
