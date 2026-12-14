export const meta = {
  name: 'project-ga-runtime-inbox-v1',
  article: 'project/general-agent/ga-runtime.md',
  alt: 'Runtime 层的一轮：用户插话、后台任务完成、闹钟到点、外部事件、系统提醒都先进收件箱；每轮开始时把收件箱里的消息注入上下文，再压缩上下文、调模型、过防御检查、执行工具，然后进入下一轮。模型不再调用工具时先做自检，没通过就把缺的事交回去继续干，通过了才收工并休眠，等收件箱来新消息再被唤醒。',
};

export default (k) => {
  const s = [];
  const SRC = [
    ['用户插话', '补充 · 改方向 · 中断'],
    ['后台任务完成', '命令 · 子 Agent'],
    ['闹钟到点', 'Agent 给自己定的'],
    ['外部事件', 'Webhook · 文件变化'],
    ['系统提醒', '预算 · 时间 · 文件被改'],
  ];
  const ys = [164, 244, 324, 404, 484];
  SRC.forEach(([t, sub], i) => {
    s.push(k.box({ x: 40, y: ys[i], w: 200, h: 58, title: t, sub, titleSize: 'body', tone: 'warn' }));
    s.push(k.arrow({ points: [[240, ys[i] + 29], [276, ys[i] + 29]], tone: 'warn' }));
  });
  s.push(k.box({ x: 278, y: 164, w: 150, h: 378, title: '收件箱', sub: '按到达顺序排队\n中断不排队', tone: 'warn' }));

  const STEP = [
    ['① 注入', '收件箱消息排进上下文', 'warn'],
    ['② 上下文压缩', '三级压缩', 'muted'],
    ['③ 调模型', '带上工具清单', 'muted'],
    ['④ 防御', '权限 · 污点 · 预算', 'info'],
    ['⑤ 执行工具', '只读并行，写操作串行', 'muted'],
  ];
  STEP.forEach(([t, sub, tone], i) => {
    s.push(k.box({ x: 470, y: ys[i], w: 210, h: 58, title: t, sub, titleSize: 'body', tone }));
    if (i < STEP.length - 1) s.push(k.arrow({ points: [[575, ys[i] + 58], [575, ys[i + 1]]] }));
  });
  s.push(k.arrow({ points: [[428, 193], [468, 193]], tone: 'warn' }));
  // 下一轮
  s.push(k.arrow({ points: [[680, 513], [704, 513], [704, 203], [682, 203]] }));
  s.push(k.text({ x: 712, y: 262, text: '下一轮', size: 'note', tone: 'muted' }));

  // 收工分支
  s.push(k.arrow({ points: [[680, 353], [758, 353]], tone: 'info' }));
  s.push(k.text({ x: 760, y: 314, text: '不再调用工具', size: 'note', tone: 'muted' }));
  s.push(k.box({ x: 760, y: 324, w: 160, h: 58, title: '自检', sub: '独立核验交付物', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[880, 324], [880, 146], [575, 146], [575, 162]], tone: 'info', dashed: true }));
  s.push(k.text({ x: 870, y: 136, text: '自检没通过：把缺的事交回去', size: 'note', tone: 'info', anchor: 'end' }));
  s.push(k.arrow({ points: [[840, 382], [840, 432]], tone: 'info' }));
  s.push(k.text({ x: 850, y: 413, text: '通过', size: 'note', tone: 'info' }));
  s.push(k.box({ x: 760, y: 434, w: 160, h: 58, title: '收工 · 休眠', sub: '进程常驻，不退出', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[840, 492], [840, 574], [353, 574], [353, 544]], tone: 'warn', dashed: true }));
  s.push(k.text({ x: 600, y: 596, text: '收件箱来新消息 → 被唤醒，从 ① 接着干', size: 'label', tone: 'warn', anchor: 'middle' }));

  return k.figure({
    h: 710,
    title: 'Runtime：一切新消息先进收件箱，每轮开头统一注入',
    subtitle: '橙色是运行时加的口子，蓝色是收工前和执行前的两道检查，灰色是原来的执行循环',
    body: s.join('') + k.note({ x: 40, y: 622, w: 880, h: 52, lead: '不再一问一答：', text: '干活时能被插话，收工后能被叫醒，交付前先过一遍自检。' }),
  });
};
