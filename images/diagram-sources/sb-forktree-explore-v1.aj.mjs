export const meta = {
  name: 'sb-forktree-explore-v1',
  article: 'project/agent-sandbox/sb-forktree.md',
  alt: '分叉树的一次探索：父沙箱里 clamp 函数有 bug，测试 4 条只过 2 条；从它分出三支，分别改上界判断、去掉加一、整个函数重写，三支并行跑测试，得分 3、4、4；同分取先列出的，留下「去掉 +1」那支成为当前，另外两支剪掉并关闭；父沙箱保留，可以回滚到岔路口之前。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 330, y: 130, w: 300, h: 60, title: '父沙箱：clamp 有 bug', sub: '测试 2 / 4　保留，可回滚', tone: 'muted' }));
  s.push(k.text({ x: 660, y: 166, text: '① 串行分叉三次', size: 'label', tone: 'muted' }));
  const kids = [
    [70, '改上界判断', '分数 3　剪掉', 'bad', false],
    [360, '去掉 +1', '分数 4　留下，成为当前', 'accent', true],
    [650, '整个函数重写', '分数 4　同分排后，剪掉', 'bad', false],
  ];
  kids.forEach(([x, t, sub, tone, strong]) => {
    s.push(k.arrow({ points: [[480, 190], [480, 225], [x + 120, 225], [x + 120, 262]], tone: strong ? 'accent' : 'line' }));
    s.push(k.box({ x, y: 264, w: 240, h: 64, title: t, sub, tone, strong, dashed: !strong }));
  });
  s.push(k.text({ x: 496, y: 374, text: '② 三支并行：各自改代码、跑测试打分', size: 'label', tone: 'muted', anchor: 'start' }));
  s.push(k.arrow({ points: [[480, 328], [480, 410]], tone: 'accent' }));
  s.push(k.box({ x: 330, y: 412, w: 300, h: 60, title: '③ 在胜出的一支上继续干活', sub: '后悔了就 rollback() 回到父沙箱', tone: 'accent' }));
  s.push(k.note({ x: 40, y: 510, w: 880, lead: '基座只给快照原语：', text: '树、并行打分、剪枝、回滚这一层是自己做的，三个后端共用' }));
  return k.figure({
    h: 590,
    title: '分叉树：一个岔路口试三条路，留最好的一条',
    subtitle: 'agent-sandbox tree 演示的真实结果（mini 后端）',
    body: s.join(''),
  });
};
