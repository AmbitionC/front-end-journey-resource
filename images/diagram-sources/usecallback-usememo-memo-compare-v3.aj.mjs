export const meta = {
  name: 'usecallback-usememo-memo-compare-v3',
  article: 'knowledge/framework/react/useCallback-useMemo.md',
  alt: '无 React Compiler 且父组件重新创建子元素的示例。新建对象或函数引用可能使 memo 浅比较不通过；依赖不变时可复用引用，其他 props、state、context 不变时 memo 子组件通常跳过渲染；普通子组件通常仍渲染，但稳定引用可能另有用途。useMemo 也可能省去重复计算；render 不等于 commit。依赖写全，结合实际命中和交互耗时，再用 Profiler 判断。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 880, h: 56, title: '父组件 state 更新 → 父组件函数重跑，为子组件重新创建 props', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(`<path d="M 46 186 V 438" fill="none" stroke="${k.t.faint}" stroke-width="1.5"/>`);
  const rows = [
    ['每次新建 {} / () => {}', 'memo 浅比较（Object.is）\n引用不相等', '子组件照样 render', 'bad'],
    ['useMemo / useCallback\n依赖没变', 'memo 浅比较\n引用相同', '其余条件不变时\n通常跳过 render', 'ok'],
    ['用了 useCallback\n但子组件没包 memo', '未做 memo 比较', '子组件通常仍 render', 'warn'],
  ];
  rows.forEach(([a, b, c, tone], i) => {
    const y = 210 + i * 92;
    s.push(k.arrow({ points: [[46, y + 34], [60, y + 34]] }));
    s.push(k.box({ x: 60, y, w: 260, h: 68, title: a, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[320, y + 34], [340, y + 34]] }));
    s.push(k.box({ x: 340, y, w: 280, h: 68, title: b, titleSize: 'label', tone: 'muted' }));
    s.push(k.arrow({ points: [[620, y + 34], [640, y + 34]], tone }));
    s.push(k.box({ x: 640, y, w: 280, h: 68, title: c, titleSize: 'body', tone }));
  });

  s.push(k.box({ x: 40, y: 500, w: 880, h: 84, title: 'render ≠ commit', sub: 'render 只计算下一棵 UI，commit 才把差异改到 DOM\n先用 Profiler 找到真正慢的地方，再决定要不要 memo', titleSize: 'body', tone: 'info' }));

  return k.figure({
    h: 700,
    title: 'useMemo / useCallback：稳定引用与子组件渲染',
    subtitle: '无 Compiler、父重建元素的示例；useMemo 本身也可省重算',
    body: s.join('') + k.note({ x: 40, y: 608, w: 880, h: 52, lead: '依赖要写全：', text: '漏写依赖可能形成过期闭包；结合实际命中和交互耗时决定是否保留。' }),
  });
};
