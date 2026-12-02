export const meta = {
  name: 'frontier-openai-perf-factory-arch-v1',
  article: 'knowledge/frontier/frontier-openai-performance-factory.md',
  alt: '性能工厂的四个零件：任务服务保存每个任务的状态和发现，工作流用配置文件和 Markdown 提示词定义；调度循环定期检查哪些任务可以往下走，就为它启动一个 Codex 回合；Codex 回合在 OpenAI 内网的云端运行，用专门的服务身份，能读代码库、指标、日志、链路追踪、CPU 剖析和内存快照；订阅让等待中的任务在 PR 评论、CI 失败、部署完成时重新变成就绪，再由调度循环派给 Agent。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 140, w: 260, h: 96, title: '① 任务服务', titleSize: 'heading', sub: '存状态和发现，人和 Agent 接力', tone: 'info' }));
  s.push(k.text({ x: 40, y: 262, text: '工作流 = 配置文件 + Markdown 提示词', size: 'note', tone: 'muted' }));
  s.push(k.arrow({ points: [[300, 188], [350, 188]], tone: 'accent' }));
  s.push(k.box({ x: 350, y: 140, w: 260, h: 96, title: '② 调度循环', titleSize: 'heading', sub: '定期找出可以往下走的任务', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[610, 188], [660, 188]], tone: 'accent' }));
  s.push(k.box({ x: 660, y: 140, w: 260, h: 96, title: '③ 云端 Codex 回合', titleSize: 'heading', sub: '按当前状态的提示词干一步', tone: 'ok' }));
  s.push(k.panel({ x: 660, y: 276, w: 260, h: 148, label: 'Agent 能用的东西', tone: 'ok' }));
  s.push(k.text({ x: 680, y: 334, text: '代码库 · 指标 · 日志', size: 'label' }));
  s.push(k.text({ x: 680, y: 364, text: '链路追踪 · CPU 剖析', size: 'label' }));
  s.push(k.text({ x: 680, y: 394, text: '内存快照 · 部署记录', size: 'label' }));
  s.push(k.box({ x: 350, y: 300, w: 260, h: 96, title: '④ 订阅', titleSize: 'heading', sub: 'PR 评论、CI 失败、部署完成', tone: 'warn' }));
  s.push(k.arrow({ points: [[480, 300], [480, 236]], tone: 'warn' }));
  s.push(k.text({ x: 492, y: 274, text: '事件到了就唤醒', size: 'note', tone: 'warn' }));
  s.push(k.text({ x: 40, y: 330, text: '用专门的服务身份运行：', size: 'label', weight: 600 }));
  s.push(k.text({ x: 40, y: 360, text: '权限单独收紧，', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 40, y: 390, text: '分得清哪些操作是 Agent 做的', size: 'label', tone: 'sec' }));
  return k.figure({
    h: 560,
    title: '四个零件，拼成一座「Agent 工厂」',
    subtitle: '新的工作流只要写配置和提示词，不用重写系统',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 64, lead: '经验：', text: '把大活拆成多个专注的 Codex 回合，比一个 Agent 从头干到尾更稳。' }),
  });
};
