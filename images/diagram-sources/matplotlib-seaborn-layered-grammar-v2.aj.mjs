export const meta = {
  name: 'matplotlib-seaborn-layered-grammar-v2',
  article: 'knowledge/data/analysis/matplotlib-seaborn.md',
  alt: '从数据到图形的分层。tidy DataFrame 一行一个观测、一列一个变量；Seaborn 做语义映射，把列名映射到 x、y、hue、style 等视觉通道；落到 Matplotlib 的 Figure，即整张画布，可以包含多个 Axes；Axes 是一个坐标系，包括坐标轴、刻度和图例；Artist 是最底层的线、点、文字。同一份数据按问题选图：分布用 histplot 或 kdeplot，看数据怎么分布；关系用 scatterplot 或 lineplot，看两个变量怎么变化；分类用 boxplot 或 barplot，比较各组。建议用面向对象接口 fig, ax = plt.subplots()，显式指定画在哪个 Axes；配色用色盲安全的方案，不只靠颜色区分系列',
};

export default (k) => {
  const s = [];
  const st = [['tidy DataFrame', '一行一个观测\n一列一个变量', 'muted'], ['Seaborn 映射', 'x · y · hue 等\n列名到视觉通道', 'accent'], ['Figure', '整张画布\n含多个 Axes', 'info'], ['Axes', '一个坐标系\n轴 · 刻度 · 图例', 'info'], ['Artist', '线 · 点 · 文字\n最底层元素', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 1 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: '同一份数据，按问题选图' }));
  [['分布', 'histplot / kdeplot\n数据怎么分布'], ['关系', 'scatterplot / lineplot\n两个变量怎么变化'], ['分类比较', 'boxplot / barplot\n各组怎么比较']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 288, y: 292, w: 272, h: 84, title: t, sub, titleSize: 'label', tone: 'ok' })));
  [['用面向对象接口', 'fig, ax = plt.subplots()\n显式指定画在哪个 Axes', 'info'], ['可访问性', '色盲安全配色\n不只靠颜色区分系列', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 420, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: 'Matplotlib 与 Seaborn：从数据到图形的分层',
    subtitle: 'Seaborn 管映射，Matplotlib 管画布和细节',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '分工：', text: 'Seaborn 画完之后，细节调整都落到 Matplotlib 的 Axes 上。' }),
  });
};
