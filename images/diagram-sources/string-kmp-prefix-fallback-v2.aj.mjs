export const meta = {
  name: 'string-kmp-prefix-fallback-v2',
  article: 'knowledge/data-structure/algorithm/algorithm-string.md',
  alt: 'KMP 失配回退示意。文本是 ABABAC，模式串是 ABAC，前缀表 lps 为 0、0、1、0。第一步：前三位 ABA 都对上，在 text[3]=B 与 pattern[3]=C 处失配。第二步：文本指针 i 保持在 3 不动，模式指针 j 退到 lps[2]=1，相当于模式串右移两格，因为已匹配的 ABA 前后缀都是 A，开头的 A 不用再比，接着比较 text[3]=B 和 pattern[1]=B。文本指针从不回退，建表 O(m)、搜索 O(n)。下方提醒字符有三个层次：JavaScript 的 length 和下标按 UTF-16 code unit 计，for...of 按 code point 走，用户看到的字符是 grapheme cluster，可能由多个 code point 组成',
};

export default (k) => {
  const s = [];
  const X = 150, CW = 52;
  const rowLabel = (y, t) => s.push(k.text({ x: 60, y: y + 29, text: t, size: 'label', tone: 'muted' }));
  // ① 失配
  s.push(k.panel({ x: 40, y: 108, w: 560, h: 228, label: '① 前三位对上，第四位失配' }));
  rowLabel(176, '文本');
  s.push(k.cells({ x: X, y: 176, values: ['A', 'B', 'A', 'B', 'A', 'C'], mark: { 3: 'info' } }));
  rowLabel(240, '模式串');
  s.push(k.cells({ x: X, y: 240, values: ['A', 'B', 'A', 'C'], mark: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'bad' }, indices: false }));
  s.push(k.text({ x: 60, y: 316, text: 'text[3] = B，pattern[3] = C，对不上', size: 'label', tone: 'bad' }));
  // ② 回退后
  s.push(k.panel({ x: 40, y: 356, w: 560, h: 228, label: '② i 不动，j 退到 lps[2] = 1' }));
  rowLabel(424, '文本');
  s.push(k.cells({ x: X, y: 424, values: ['A', 'B', 'A', 'B', 'A', 'C'], mark: { 3: 'info' } }));
  rowLabel(488, '模式串');
  s.push(k.cells({ x: X + 2 * CW, y: 488, values: ['A', 'B', 'A', 'C'], mark: { 0: 'ok', 1: 'info' }, dim: [2, 3], indices: false }));
  s.push(k.text({ x: 60, y: 564, text: '模式串右移两格，开头的 A 不用再比', size: 'label', tone: 'accent' }));
  // 右侧：前缀表
  s.push(k.panel({ x: 630, y: 108, w: 290, h: 228, label: 'lps 前缀表', tone: 'info' }));
  s.push(k.cells({ x: 671, y: 176, values: ['A', 'B', 'A', 'C'] }));
  s.push(k.cells({ x: 671, y: 222, values: ['0', '0', '1', '0'], mark: { 2: 'warn' }, indices: false }));
  s.push(k.text({ x: 650, y: 300, text: 'ABA 的前后缀都是 A', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 650, y: 322, text: '所以 lps[2] = 1', size: 'label', tone: 'warn', weight: 600 }));
  s.push(k.box({ x: 630, y: 356, w: 290, h: 228, title: '文本指针从不回退', sub: '失配时只挪模式串\n建表 O(m)\n搜索 O(n)', titleSize: 'body', tone: 'ok', strong: true }));
  // Unicode 三层
  s.push(k.text({ x: 40, y: 624, text: '先想清楚「字符」指哪一层', size: 'label', tone: 'muted', weight: 600 }));
  s.push(k.box({ x: 40, y: 640, w: 260, h: 76, title: 'UTF-16 code unit', sub: 'length 和下标按它算', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[300, 678], [350, 678]] }));
  s.push(k.box({ x: 350, y: 640, w: 260, h: 76, title: 'code point', sub: 'for...of 按它走', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[610, 678], [660, 678]] }));
  s.push(k.box({ x: 660, y: 640, w: 260, h: 76, title: 'grapheme cluster', sub: '用户看到的一个字符', titleSize: 'label', tone: 'warn', strong: true }));

  return k.figure({
    h: 820,
    title: 'KMP：失配时只退模式串，不退文本',
    subtitle: '用已经匹配上的前后缀，算出模式串该跳到哪里',
    body: s.join('') + k.note({ x: 40, y: 740, w: 880, h: 52, lead: '例子按 code unit 匹配：', text: '一个 emoji 或组合字符可能占多个单位。' }),
  });
};
