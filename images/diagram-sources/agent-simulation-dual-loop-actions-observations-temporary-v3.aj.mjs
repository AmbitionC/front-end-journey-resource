export const meta = {
  name: 'agent-simulation-dual-loop-actions-observations-temporary-v3',
  article: 'knowledge/llm/production/agent-simulation.md',
  alt: '模拟测试的双循环。被测 Agent 在中间，左边是用户模拟器：按显式角色策略和随机种子行动，只知道角色允许知道的信息，看不到工具结果、系统 Prompt 和隐藏答案，输出消息、当前信念、是否继续和停止原因。右边是环境模拟器：用规则做状态转移，输入状态、动作、虚拟时钟和注入的故障，输出新状态和与生产接口同形的观察。Agent 只能收到同形观察、只能发正式工具动作，不能走测试捷径。场景由初始状态、角色、目标、可用能力、故障时间表和停止规则组成。停止条件是确定的：目标满足、不可恢复失败、用户放弃、最大轮数、成本或工具预算、虚拟截止时间。每个 episode 报告目标满足、真实状态是否正确、工具轨迹、安全不变量、轮数、成本和停止原因，不能只看模拟用户说满意',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 220, h: 170, title: '用户模拟器', sub: '角色策略 + 随机种子\n只知道角色允许的\n看不到工具结果', titleSize: 'body', tone: 'info' }));
  s.push(k.box({ x: 350, y: 140, w: 260, h: 130, title: '被测 Agent', sub: '生产同一套\nPrompt · 工具 · 策略', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.box({ x: 700, y: 120, w: 220, h: 170, title: '环境模拟器', sub: '规则做状态转移\n输入：动作 · 时钟 · 故障\n输出：新状态 + 观察', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[260, 180], [350, 180]] }));
  s.push(k.arrow({ points: [[350, 230], [260, 230]] }));
  s.push(k.text({ x: 305, y: 166, text: '消息', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.text({ x: 305, y: 254, text: '回复', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.arrow({ points: [[610, 180], [700, 180]] }));
  s.push(k.arrow({ points: [[700, 230], [610, 230]] }));
  s.push(k.text({ x: 655, y: 166, text: '工具动作', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.text({ x: 655, y: 254, text: '同形观察', size: 'label', anchor: 'middle', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 320, w: 420, h: 100, title: '确定的停止规则', sub: '目标满足 · 不可恢复 · 用户放弃\n最大轮数 · 成本/工具预算 · 虚拟截止', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.box({ x: 500, y: 320, w: 420, h: 100, title: '每个 episode 都要报', sub: '目标满足 · 真实状态 · 工具轨迹 · 安全不变量\n轮数 · 成本 · 停止原因', titleSize: 'label', tone: 'ok' }));

  return k.figure({
    h: 540,
    title: '模拟测试：用户和环境各跑一个循环，夹住被测 Agent',
    subtitle: '场景 = 初始状态 + 角色 + 目标 + 可用能力 + 故障时间表 + 停止规则',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 60, lead: '别只问模拟用户满不满意：', text: '模拟 LLM 会被流畅但错误的解释说服，要检查真实状态。' }),
  });
};
