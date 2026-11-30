export const meta = {
  name: 'c-object-storage-duration-lifetime-boundaries-v2',
  article: 'knowledge/cs/language/c-object-storage-duration.md',
  alt: 'C 语言对象生命周期的概念时间线，横向表示程序执行的先后，不表示实测时长，也不承诺栈或堆的布局。静态存储期的 count 贯穿整个程序执行。自动存储期的局部指针 p 只在 make_number 这次调用里存在，从进入调用到返回。分配存储期的对象 *p 从 malloc 成功开始，跨过函数返回点，一直持续到调用方 free。main 里的自动对象 value 接住返回的地址，之后由它负责释放。下方列出四种存储期：自动，从进入块到离开块；静态，贯穿程序执行；线程，_Thread_local，每个线程一份；分配，从成功分配到释放。函数返回只结束局部指针 p，不会释放它指向的分配对象',
};

export default (k) => {
  const s = [];
  const lanes = [
    ['静态存储期', 160, 760, '静态 count', '贯穿整个程序执行', 'ok'],
    ['自动存储期', 300, 220, '局部指针 p', '进入调用到返回', 'info'],
    ['分配存储期', 380, 420, '分配对象 *p', 'malloc 成功 → 调用方 free', 'warn'],
    ['自动存储期', 500, 300, 'main 的 value', '接住地址，负责释放', 'accent'],
  ];
  lanes.forEach(([lab, x, w, t, sub, tone], i) => {
    const y = 140 + i * 80;
    s.push(k.text({ x: 40, y: y + 34, text: lab, size: 'label', tone: 'muted' }));
    s.push(k.box({ x, y, w, h: 62, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
  });
  s.push(k.text({ x: 300, y: 480, text: '横向是执行先后，不是实测时长，也不代表栈或堆的布局', size: 'label', tone: 'muted' }));
  [['自动', '进入块\n到离开块'], ['静态', '贯穿\n程序执行'], ['线程', '_Thread_local\n每个线程一份'], ['分配', '成功分配\n到释放']].forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 224, y: 510, w: 208, h: 84, title: t, sub, titleSize: 'label', tone: 'muted' })));

  return k.figure({
    h: 730,
    title: 'C 对象的存储期：谁活多久',
    subtitle: '一次 make_number 调用里四个对象的生命周期',
    body: s.join('') + k.note({ x: 40, y: 624, w: 880, h: 64, lead: '关键：', text: '函数返回只结束局部指针 p，不会释放它指向的分配对象。' }),
  });
};
