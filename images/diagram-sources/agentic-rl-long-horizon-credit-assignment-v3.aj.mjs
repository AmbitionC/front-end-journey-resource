export const meta = {
  name: 'agentic-rl-long-horizon-credit-assignment-v3',
  article: 'knowledge/llm/agent/agentic-rl.md',
  alt: 'Agentic RL 的长轨迹信用分配与优化方法。Agent 轨迹由多步组成，每一步读取观察、选择动作或调用工具、环境返回新观察：比如第 1 步澄清需求、第 2 步搜索、第 3 步改代码，最后测试通过才拿到一个稀疏的终局奖励。难点是把这一个奖励分给前面每一步，即信用分配。四种优化方法：PPO 用 Critic 估计状态价值，用 GAE 算优势；GRPO 对同一问题采样一组回答，用组内相对表现代替 Critic；DAPO 面向长推理训练，组合了 Clip-Higher、动态采样、Token 级损失和过长惩罚；DSPO 用整条轨迹的序列级重要性比，让优化单位贴近终局奖励。另外两个边界：上下文压缩要当成环境转移，训练器保留完整历史，避免不同历史压成同一摘要导致状态混叠；Agent 能修改测试和评分输入，奖励和隐藏测试要和 Agent 隔离，防止 reward hacking。先定义轨迹，再选算法',
};

export default (k) => {
  const s = [];
  const st = [['第 1 步', '看观察\n澄清需求', 'muted'], ['第 2 步', '调工具\n搜索资料', 'muted'], ['第 3 步', '改代码\n跑测试', 'muted'], ['……', '中间奖励\n都是 0', 'muted'], ['终局', '测试通过\n奖励 R = 1', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[840, 214], [840, 240], [120, 240], [120, 214]], tone: 'warn', dashed: true }));
  s.push(k.text({ x: 160, y: 268, text: '信用分配：一个稀疏奖励，要分给前面每一步', size: 'label', tone: 'warn' }));
  const al = [['PPO', 'Critic 估状态价值\nGAE 算优势', 'info'], ['GRPO', '同题采样一组\n组内相对优势', 'accent'], ['DAPO', 'Clip-Higher · 动态采样\nToken 级损失', 'info'], ['DSPO', '序列级重要性比\n贴近终局奖励', 'info']];
  al.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 300, w: 208, h: 84, title: t, sub, titleSize: 'label', tone })));
  s.push(k.box({ x: 40, y: 410, w: 430, h: 84, title: '上下文压缩 = 环境转移', sub: '训练器保留完整历史\n防止不同历史压成同一摘要', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 490, y: 410, w: 430, h: 84, title: 'Reward Hacking', sub: 'Agent 能改测试和评分输入\n奖励和隐藏测试要隔离', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 630,
    title: 'Agentic RL：长轨迹只有终局奖励，难在信用分配',
    subtitle: '模型在会变化的环境里连续读观察、选动作、调工具',
    body: s.join('') + k.note({ x: 40, y: 526, w: 880, h: 64, lead: '先定义轨迹：', text: '状态、动作、环境和终止条件都有版本，再选算法。' }),
  });
};
