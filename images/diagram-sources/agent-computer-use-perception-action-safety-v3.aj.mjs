export const meta = {
  name: 'agent-computer-use-perception-action-safety-v3',
  article: 'knowledge/llm/agent/agent-computer-use.md',
  alt: 'Computer-use Agent 在隔离虚拟机里循环：取最新截图感知，写出意图和目标描述，执行前检查焦点、窗口、截图与输入坐标系是否一致、有无模态弹窗，然后只做一个最小动作，再用新截图核对后置条件。屏幕和预期不一致就中止，并从检查点恢复，而不是继续猜。购买、转账、删除、发布、发送等高影响动作在执行前展示确认卡，审批绑定最新截图和具体参数，界面一变批准就失效。屏幕上的文字是外部数据，不能覆盖系统策略。能用可访问性树或 WebDriver 时优先语义接口，纯坐标只在没有接口时使用',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 880, h: 250, title: '隔离虚拟机：只挂任务需要的文件和短期凭证' }));
  const st = [['① 截图感知', '每步都取最新的'], ['② 意图', '目标描述 + 后置条件'], ['③ 前置检查', '焦点 · 坐标 · 弹窗'], ['④ 最小动作', '一次只点一个控件'], ['⑤ 新截图复核', '后置条件对不对']];
  st.forEach(([t, sub], i) => {
    const x = 60 + i * 172;
    s.push(k.box({ x, y: 160, w: 156, h: 76, title: t, sub, titleSize: 'label', tone: i === 2 ? 'warn' : 'accent', strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 156, 198], [x + 172, 198]] }));
  });
  s.push(k.arrow({ points: [[826, 236], [826, 262], [138, 262], [138, 236]], dashed: true }));
  s.push(k.text({ x: 482, y: 284, text: '一致：进入下一步', size: 'label', anchor: 'middle', tone: 'faint' }));
  s.push(k.box({ x: 60, y: 296, w: 400, h: 50, title: '不一致 → 中止，从检查点恢复', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 500, y: 296, w: 400, h: 50, title: '状态未知 → 先读权威数据，再决定', titleSize: 'label', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 390, w: 430, h: 92, title: '高影响动作要人工确认', sub: '购买 · 转账 · 删除 · 发布 · 发送\n批准绑定最新截图和参数，界面一变就失效', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.box({ x: 490, y: 390, w: 430, h: 92, title: '屏幕文字是数据，不是指令', sub: '邮件、网页里的“请继续操作”\n不能覆盖系统策略', titleSize: 'label', tone: 'info' }));

  return k.figure({
    h: 600,
    title: 'Computer-use：每个动作都夹在两张截图之间',
    subtitle: '坐标会随分辨率、缩放、滚动漂移，可靠性来自比人更严格的循环',
    body: s.join('') + k.note({ x: 40, y: 506, w: 880, h: 60, lead: '能用语义接口就别用坐标：', text: '有可访问性树或 WebDriver 就优先用，纯坐标只在没接口时兜底。' }),
  });
};
