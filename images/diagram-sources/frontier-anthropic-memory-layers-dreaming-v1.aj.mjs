export const meta = {
  name: 'frontier-anthropic-memory-layers-dreaming-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-memory-dreaming.md',
  alt: 'Agent 记忆的四层结构：最底层是完整的原始会话记录，像监控录像；往上是 Agent 在会话中随手写的笔记，像便利贴；再往上是整理好的 Wiki，像部门手册；最顶层是每次开局自动加载的一小段内容，像贴在显示器上的备忘。右侧的「做梦」是会话之外的离线整理过程，拿原始记录去核对笔记、把笔记整理成 Wiki、决定哪些提到顶层。越往上越小、越常用，越往下越全、越可靠。',
};

export default (k) => {
  const s = [];
  const rows = [
    { y: 130, w: 300, title: '④ 开局自动加载', sub: '像贴在显示器上的备忘', tone: 'accent' },
    { y: 222, w: 440, title: '③ 整理好的 Wiki', sub: '像部门手册，按主题互相链接', tone: 'info' },
    { y: 314, w: 580, title: '② Agent 随手写的笔记', sub: '像便利贴：及时，但可能写错、写太多', tone: 'muted' },
    { y: 406, w: 640, title: '① 原始会话记录', sub: '像监控录像：最全最可靠，但要翻找', tone: 'muted' },
  ];
  rows.forEach((r) => s.push(k.box({ x: 40 + (640 - r.w) / 2, y: r.y, w: r.w, h: 72, title: r.title, sub: r.sub, titleSize: 'body', tone: r.tone, strong: r.tone !== 'muted' })));
  s.push(k.box({ x: 740, y: 130, w: 180, h: 348, title: '做梦', sub: '会话之外离线整理\n核对纠错\n归纳成 Wiki\n决定提到顶层', titleSize: 'heading', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[680, 442], [736, 442]], tone: 'warn' }));
  s.push(k.text({ x: 703, y: 432, text: '读', size: 'label', tone: 'warn', anchor: 'middle' }));
  s.push(k.arrow({ points: [[740, 350], [650, 350]], tone: 'warn' }));
  s.push(k.arrow({ points: [[740, 258], [580, 258]], tone: 'warn' }));
  s.push(k.arrow({ points: [[740, 166], [510, 166]], tone: 'warn' }));
  s.push(k.text({ x: 655, y: 248, text: '写回', size: 'label', tone: 'warn', anchor: 'middle' }));
  s.push(k.text({ x: 40, y: 506, text: '越往上：越小、越常用、错了影响越大', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 680, y: 506, text: '越往下：越全、越可靠', size: 'label', tone: 'muted', anchor: 'end' }));
  return k.figure({
    h: 620,
    title: 'Agent 记忆分四层，「做梦」负责在层间整理',
    subtitle: '会话里只管快速记，会话外再慢慢核对和整理，类似人睡觉时巩固记忆',
    body: s.join('') + k.note({ x: 40, y: 530, w: 880, h: 60, lead: '关键约束：', text: '最顶层每次都要占上下文，一条错的备忘会带进每一次会话，所以必须很小。' }),
  });
};
