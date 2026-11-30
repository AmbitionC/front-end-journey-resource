export const meta = {
  name: 'numpy-ndarray-shape-stride-broadcast-v2',
  article: 'knowledge/data/processing/numpy-basics.md',
  alt: 'NumPy 数组的内存模型和广播。一个 ndarray 由元数据和一块连续内存组成：shape 为 (2, 3)，dtype 为 int64，每格 8 字节，strides 为 (24, 8)，即行步长 24 字节跨 3 格、列步长 8 字节跨 1 格；六个元素 0,0 到 1,2 按行依次排在内存里。切片通常是视图：b = a[:, 1:] 和 a 共享内存，改 b 会改到 a；a.copy() 得到独立内存，互不影响。广播：形状 (3, 1) 的列向量加 (1, 4) 的行向量，长度为 1 的维度被拉伸，并不真的复制内存，结果形状是 (3, 4)。规则是从右往左逐维比较，相等或其中一个是 1 才能广播',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 288, h: 112, title: 'ndarray 元数据', sub: 'shape (2, 3)\ndtype int64，每格 8 字节\nstrides (24, 8)', titleSize: 'label', tone: 'info', strong: true }));
  s.push(k.arrow({ points: [[328, 169], [352, 169]] }));
  ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2'].forEach((t, i) => s.push(k.box({ x: 352 + i * 94, y: 140, w: 86, h: 58, title: t, titleSize: 'label', tone: i < 3 ? 'accent' : 'ok' })));
  s.push(k.text({ x: 352, y: 232, text: '一块连续内存：行步长 24 字节跨 3 格，列步长 8 字节跨 1 格', size: 'label', tone: 'muted' }));
  [['切片是视图', 'b = a[:, 1:]\n共享内存，改 b 会改到 a', 'warn'], ['拷贝是独立的', 'c = a.copy()\n独立内存，互不影响', 'ok']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 280, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));
  const bc = [['(3, 1) + (1, 4)', '列向量\n加行向量', 'info'], ['拉伸长度 1 的维', '逻辑上复制\n不真的占内存', 'accent'], ['结果 (3, 4)', '逐元素相加\n得到 12 个值', 'ok']];
  bc.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 400, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 208, 442], [x + 224, 442]] }));
  });
  s.push(k.box({ x: 712, y: 400, w: 208, h: 84, title: '广播规则', sub: '从右往左逐维比较\n相等或有一个是 1', titleSize: 'label', tone: 'muted', dashed: true }));

  return k.figure({
    h: 620,
    title: 'NumPy 数组：形状、步长与广播',
    subtitle: '同一块内存，换个 shape 和 strides 就是另一种看法',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: '注意：', text: '多数切片返回视图，想要独立数据就显式 copy()。' }),
  });
};
