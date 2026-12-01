export const meta = {
  name: 'algorithm-trie-ac-fail-v1',
  article: 'knowledge/cs/algorithm/algorithm-trie.md',
  alt: '模式 he、she、hers 构成的 Trie：根下分 h 和 s 两支，he、she、hers 是终止状态；she 的失败指针指向 he。扫描 ushers 时，到 she 同时输出 she 和后缀 he，读 r 时 she 无路可走，沿失败指针到 he 再走到 her，最后读 s 到 hers 输出',
};
const N = { root: [280, 150], h: [170, 240], he: [170, 330], her: [170, 420], hers: [170, 510], s: [390, 240], sh: [390, 330], she: [390, 420] };
const END = ['he', 'she', 'hers'];
export default (k) => k.figure({
  h: 620,
  title: 'AC 自动机：失败指针让输出沿后缀传下去',
  subtitle: '模式 {he, she, hers}，扫描文本 ushers；只画出 she → he 这一条失败指针',
  body: [
    ...[['root', 'h', 'h'], ['h', 'he', 'e'], ['he', 'her', 'r'], ['her', 'hers', 's'], ['root', 's', 's'], ['s', 'sh', 'h'], ['sh', 'she', 'e']].map(([a, b, c]) =>
      k.edge({ from: N[a], to: N[b], r: 26 }) + k.text({ x: (N[a][0] + N[b][0]) / 2 + (N[a][0] === N[b][0] ? 14 : N[b][0] < N[a][0] ? -22 : 14), y: (N[a][1] + N[b][1]) / 2 + 2, text: c, size: 'label', tone: 'muted', mono: true })),
    k.edge({ from: N.she, to: N.he, r: 26, tone: 'info', dashed: true, arrow: true }),
    k.text({ x: 280, y: 396, text: 'fail', size: 'label', tone: 'info', anchor: 'middle', mono: true }),
    ...Object.entries(N).map(([key, [x, y]]) => k.node({ x, y, r: 26, label: key === 'root' ? '根' : key, tone: END.includes(key) ? 'ok' : 'muted', filled: END.includes(key) })),
    k.panel({ x: 500, y: 112, w: 420, h: 420, label: '扫描 ushers' }),
    k.box({ x: 520, y: 150, w: 380, h: 64, title: '读 u', sub: '根下没有 u，留在根', tone: 'muted', titleSize: 'label' }),
    k.box({ x: 520, y: 228, w: 380, h: 72, title: '读 s、h、e → 到 she', sub: '输出 she，再沿 fail 输出 he', tone: 'ok', titleSize: 'label' }),
    k.box({ x: 520, y: 314, w: 380, h: 72, title: '读 r', sub: 'she 没有 r → 走 fail 到 he → 到 her', tone: 'info', titleSize: 'label' }),
    k.box({ x: 520, y: 400, w: 380, h: 64, title: '读 s → 到 hers', sub: '输出 hers', tone: 'ok', titleSize: 'label' }),
    k.text({ x: 520, y: 500, text: '共命中 she、he、hers 三个', size: 'label', tone: 'sec' }),
    k.note({ x: 40, y: 552, w: 880, h: 48, lead: '只报当前状态的终止标记会漏掉 he：', text: '输出要沿失败链收集。' }),
  ].join(''),
});
