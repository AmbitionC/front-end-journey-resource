export const meta = {
  name: 'algorithm-trie-prefix-search-v2',
  article: 'knowledge/cs/algorithm/algorithm-trie.md',
  alt: 'Trie 前缀树示例，存了 car、cart、cat、dog 四个词。根节点下分出 c 和 d；c 下是 a，a 下分出 r 和 t；r 是 car 的结尾，再往下的 t 是 cart 的结尾；a 下的 t 是 cat 的结尾；d 下是 o 再是 g，g 是 dog 的结尾。绿色节点带终止标记，表示一个完整单词在这里结束。查前缀 ca：沿 c、a 走到 a 节点，它的子树里就是全部候选。右侧要点：精确查找走完 key 之后还要检查终止标记；前缀查找先定位到前缀节点，再遍历子树；自动补全的子树只给候选，排序靠频次、新鲜度等元数据；子边用数组表示转移快但费空间，用 HashMap 节省稀疏节点的空间。查找成本取决于 key 的长度，和词典里有多少个词无关',
};

export default (k) => {
  const s = [];
  const P = { root: [280, 140, '·'], c: [190, 220, 'c'], d: [400, 220, 'd'], a: [190, 300, 'a'], o: [400, 300, 'o'], r: [130, 380, 'r'], t1: [250, 380, 't'], g: [400, 380, 'g'], t2: [130, 460, 't'] };
  const E = [['root', 'c', 1], ['root', 'd', 0], ['c', 'a', 1], ['d', 'o', 0], ['a', 'r', 1], ['a', 't1', 1], ['o', 'g', 0], ['r', 't2', 1]];
  const R = 22;
  E.forEach(([u, v, hot]) => {
    const [x1, y1] = P[u], [x2, y2] = P[v];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    const ax = x1 + dx / L * R, ay = y1 + dy / L * R, bx = x2 - dx / L * R, by = y2 - dy / L * R;
    s.push(`<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${hot ? k.color('accent') : k.t.line}" stroke-width="${hot ? 2.4 : 1.6}"/>`);
  });
  const term = ['r', 't1', 'g', 't2'];
  Object.entries(P).forEach(([id, [x, y, l]]) => {
    const tone = term.includes(id) ? 'ok' : (['root', 'c', 'a'].includes(id) ? 'accent' : 'muted');
    s.push(k.node({ x, y, label: l, tone, filled: term.includes(id) }));
  });
  s.push(k.panel({ x: 96, y: 270, w: 200, h: 220 }));
  s.push(k.text({ x: 40, y: 524, text: '绿色 = 单词结尾：car · cart · cat · dog', size: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 548, text: '查前缀 ca：走到 a，框里的子树就是全部候选', size: 'label', tone: 'accent' }));
  const pts = [['精确查找', '走完 key 之后\n还要看终止标记', 'info'], ['前缀查找', '先定位到前缀节点\n再遍历子树', 'accent'], ['自动补全', '子树只给候选\n排序靠频次 · 新鲜度', 'muted'], ['子边表示', '数组：转移快但费空间\nHashMap：省稀疏空间', 'muted']];
  pts.forEach(([t, sub, tone], i) => s.push(k.box({ x: 560, y: 120 + i * 104, w: 360, h: 88, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 680,
    title: 'Trie：公共前缀共享一条路径，终止标记区分完整词',
    subtitle: '前缀检索、自动补全、路由匹配都靠它',
    body: s.join('') + k.note({ x: 40, y: 580, w: 880, h: 64, lead: '成本看 key 长度：', text: '查找快慢和词典里有多少词无关，只看要查的串有多长。' }),
  });
};
