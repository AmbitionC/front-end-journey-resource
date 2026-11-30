export const meta = {
  name: 'pandas-index-alignment-cleaning-flow-v2',
  article: 'knowledge/data/processing/pandas-basics.md',
  alt: 'pandas 的索引对齐和清洗流程。上排：s1 的索引是 a、b、c，值 1、2、3；s2 的索引是 b、c、d，值 10、20、30；两者相加时按标签对齐而不是按位置，结果 a 为 NA，b 为 12，c 为 23，d 为 NA。中排是常见清洗管线：读取时指定 dtype，dtype 规范化（日期、类别、可空整数），缺失处理（fillna 或 dropna，按业务决定），过滤，groupby 聚合。下排两条风险：链式赋值可能改在副本上，应该用 df.loc 加条件一次赋值；优先用向量化运算，apply 逐行调用 Python 函数会慢很多',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 260, h: 84, title: 's1：索引 a · b · c', sub: '值 1 · 2 · 3', titleSize: 'label', tone: 'info' }));
  s.push(k.text({ x: 320, y: 178, text: '+', size: 'label', anchor: 'middle' }));
  s.push(k.box({ x: 340, y: 130, w: 260, h: 84, title: 's2：索引 b · c · d', sub: '值 10 · 20 · 30', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[600, 172], [640, 172]] }));
  s.push(k.box({ x: 640, y: 130, w: 280, h: 84, title: '按标签对齐的结果', sub: 'a NA · b 12 · c 23 · d NA\n对不上的位置变成缺失', titleSize: 'label', tone: 'warn', strong: true }));
  const st = [['读取', '指定 dtype\n别全靠推断', 'muted'], ['dtype 规范化', '日期 · 类别\n可空整数', 'info'], ['缺失处理', 'fillna / dropna\n按业务决定', 'warn'], ['过滤', '布尔条件\n用 loc 选取', 'accent'], ['groupby 聚合', '分组后 agg\n一次算多列', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 260, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 302], [x + 180, 302]] }));
  });
  [['链式赋值的坑', 'df[mask][\'y\'] = 1 可能改在副本上\n改成 df.loc[mask, \'y\'] = 1', 'warn'], ['向量化优先', '整列运算交给底层数组\napply 逐行调 Python 会慢很多', 'ok']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 390, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'pandas：按标签对齐，再走清洗管线',
    subtitle: '运算看的是索引，不是行号',
    body: s.join('') + k.note({ x: 40, y: 504, w: 880, h: 64, lead: '排查：', text: '合并后突然冒出很多 NA，先查两边索引是不是对得上。' }),
  });
};
