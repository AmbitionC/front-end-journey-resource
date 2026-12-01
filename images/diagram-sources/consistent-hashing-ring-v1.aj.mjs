export const meta = {
  name: 'consistent-hashing-ring-v1',
  article: 'knowledge/backend/database/consistent-hashing.md',
  alt: '一致性哈希环示例：环为 0 到 100，节点 A、B、C 的 Token 为 10、40、80，键顺时针找第一个不小于自身哈希的 Token，25 归 B，90 绕回 A；新增 D=30 后只有原属 B 的区间 10 到 30 改归 D，键 25 迁到 D，35 仍归 B',
};
const pt = (cx, cy, r, v) => { const a = (v / 100) * 2 * Math.PI; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
const ring = (k, cx, cy, R, tokens, keys, hl) => {
  // 环按节点切成几段弧，弧端留出节点半径，免得线压在节点字上
  const gap = (25 / (2 * Math.PI * R)) * 100;
  const arc = (v1, v2, stroke, w) => { const [x1, y1] = pt(cx, cy, R, v1 + gap); const [x2, y2] = pt(cx, cy, R, v2 - gap); const large = v2 - v1 - 2 * gap > 50 ? 1 : 0; return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const vs = tokens.map((t) => t[0]).sort((a, b) => a - b);
  let s = vs.map((v, i) => arc(v, i + 1 < vs.length ? vs[i + 1] : vs[0] + 100, k.t.line, 2)).join('');
  if (hl) s += arc(hl[0], hl[1], k.color('accent'), 7);
  for (const [v, l, tone] of keys) { const [x, y] = pt(cx, cy, R, v); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${k.color(tone)}"/>`; const [tx, ty] = pt(cx, cy, R - 34, v); s += k.text({ x: tx, y: ty + 6, text: l, size: 'label', tone, anchor: 'middle' }); }
  for (const [v, l, tone] of tokens) { const [x, y] = pt(cx, cy, R, v); s += k.node({ x, y, label: l, tone, filled: true }); const [tx, ty] = pt(cx, cy, R + 42, v); s += k.text({ x: tx, y: ty + 6, text: String(v), size: 'label', tone: 'muted', anchor: 'middle' }); }
  return s;
};
export default (k) => k.figure({
  h: 640,
  title: '一致性哈希：加一个节点，只搬一段区间',
  subtitle: '教学环 [0,100)，键顺时针找第一个 Token；数字只为说明规则',
  body: [
    k.panel({ x: 40, y: 112, w: 430, h: 420, label: '原来：A=10、B=40、C=80' }),
    ring(k, 255, 330, 140, [[10, 'A', 'info'], [40, 'B', 'warn'], [80, 'C', 'muted']], [[25, '25', 'warn'], [35, '35', 'warn'], [90, '90', 'info']]),
    k.panel({ x: 490, y: 112, w: 430, h: 420, label: '新增 D=30 之后' }),
    ring(k, 705, 330, 140, [[10, 'A', 'info'], [30, 'D', 'accent'], [40, 'B', 'warn'], [80, 'C', 'muted']], [[25, '25', 'accent'], [35, '35', 'warn'], [90, '90', 'info']], [10, 30]),
    k.text({ x: 255, y: 512, text: '25 → B，35 → B，90 绕回 A', size: 'label', tone: 'sec', anchor: 'middle' }),
    k.text({ x: 705, y: 512, text: '只有 (10,30] 改归 D：25 → D，35 仍归 B', size: 'label', tone: 'sec', anchor: 'middle' }),
    k.note({ x: 40, y: 556, w: 880, h: 52, lead: '只解决「归谁」：', text: '副本放几份、数据怎么迁、迁移中怎么读，另有协议。' }),
  ].join(''),
});
