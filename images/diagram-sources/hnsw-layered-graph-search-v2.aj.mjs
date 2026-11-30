export const meta = {
  name: 'hnsw-layered-graph-search-v2',
  article: 'knowledge/data/vector/ann-hnsw.md',
  alt: 'HNSW 分层图搜索。像跳表一样分层：第 2 层节点最少、边最长，第 1 层更密，第 0 层包含全部向量。查询从顶层的入口点出发，每层贪心地走到离查询最近的点，然后下到下一层继续；到第 0 层后维护大小为 efSearch 的候选集扩展搜索，返回 top-K。右侧三个参数：M 是每个点的邻居数，越大召回越高、内存越大；efConstruction 是建图时的候选集大小，越大图质量越好、建索引越慢；efSearch 是查询时的候选集大小，必须不小于 K，越大召回越高、延迟越高。M 和 efConstruction 在建索引时定死，efSearch 查询时可以随时调',
};

export default (k) => {
  const s = [];
  const line = (a, b, y) => `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${k.t.line}" stroke-width="1.4"/>`;
  const dot = (x, y, tone) => `<circle cx="${x}" cy="${y}" r="9" fill="${k.t.box}" stroke="${k.color(tone || 'muted')}" stroke-width="2"/>`;
  const layers = [
    { y: 120, title: '第 2 层：点最少，边最长', xs: [100, 380] },
    { y: 236, title: '第 1 层：更密', xs: [100, 200, 300, 380, 480] },
    { y: 352, title: '第 0 层：全部向量', xs: [80, 130, 180, 230, 280, 330, 380, 430, 480, 530, 580] },
  ];
  layers.forEach((L) => {
    s.push(k.panel({ x: 40, y: L.y, w: 580, h: 96, label: L.title }));
    const cy = L.y + 66;
    s.push(line(L.xs[0], L.xs[L.xs.length - 1], cy));
  });
  // 贪心路径：L2 100→380，下到 L1 380→480，下到 L0 480→530
  s.push(k.arrow({ points: [[110, 186], [370, 186]], tone: 'accent' }));
  s.push(k.arrow({ points: [[380, 195], [380, 293]], tone: 'accent', dashed: true }));
  s.push(k.arrow({ points: [[390, 302], [470, 302]], tone: 'accent' }));
  s.push(k.arrow({ points: [[480, 311], [480, 409]], tone: 'accent', dashed: true }));
  layers.forEach((L, li) => {
    const cy = L.y + 66;
    L.xs.forEach((x) => {
      let tone = 'muted';
      if (li === 0 && x === 100) tone = 'warn';
      if ((li === 0 && x === 380) || (li === 1 && (x === 380 || x === 480))) tone = 'accent';
      if (li === 2 && [430, 480, 530, 580].includes(x)) tone = 'ok';
      s.push(dot(x, cy, tone));
    });
  });
  s.push(k.text({ x: 112, y: 174, text: '入口', size: 'label', tone: 'warn' }));
  s.push(k.text({ x: 492, y: 392, text: '候选集 → top-K', size: 'label', tone: 'ok' }));

  const ps = [['M', '每个点的邻居数\n大：召回高、内存大', 'info'], ['efConstruction', '建图时的候选集\n大：图更好、建得慢', 'muted'], ['efSearch（≥ K）', '查询时的候选集\n大：召回高、延迟高', 'ok']];
  ps.forEach(([t, sub, tone], i) => s.push(k.box({ x: 650, y: 120 + i * 116, w: 270, h: 96, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 600,
    title: 'HNSW：从稀疏顶层贪心下降，在底层扩大候选集',
    subtitle: '高层长跳快速接近目标，底层短边精细搜索，查询量级约 O(log N)',
    body: s.join('') + k.note({ x: 40, y: 478, w: 880, h: 64, lead: '参数分两类：', text: 'M 和 efConstruction 建索引时定死，efSearch 查询时随时调。' }),
  });
};
