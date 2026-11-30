export const meta = {
  name: 'rag-table-retrieval-query-routing-v2',
  article: 'knowledge/llm/rag/rag-table-retrieval.md',
  alt: '结构化数据上的检索先过门禁再分流。自然语言问题先经过 Schema 与 ACL 门禁：确认用户能看哪些表、列和行，授权失败直接拒绝，不进入任何查询。通过后由查询路由按问题类型分三条路径：计数、聚合、排序、连接、时间窗口这类可计算问题走 SQL 路径，由数据库计算，并受超时和行数上限约束；找某个产品、订单或指标的原始记录走单元格和行检索路径；解释字段定义、业务口径、报表备注走文本解释路径，查数据字典和语义层。三条路径的结果汇到证据，保留执行过的查询、命中的行、来源文档和数据时间，供回答引用。例子：华东区上季度退款最多的三类商品以及退款率口径，需要 SQL 算排名，再从语义层取退款率定义',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 236, w: 130, h: 76, title: '自然语言\n问题', titleSize: 'body', tone: 'muted', strong: true }));
  s.push(k.arrow({ points: [[170, 274], [196, 274]] }));
  s.push(k.box({ x: 196, y: 222, w: 140, h: 104, title: 'Schema\n+ ACL 门禁', sub: '能看哪些表、\n列和行', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[266, 326], [266, 378]], tone: 'bad', dashed: true, label: '授权失败', labelAt: [276, 358], labelAnchor: 'start' }));
  s.push(k.box({ x: 196, y: 378, w: 140, h: 52, title: '直接拒绝', titleSize: 'body', tone: 'bad' }));
  s.push(k.arrow({ points: [[336, 274], [362, 274]] }));
  s.push(k.box({ x: 362, y: 236, w: 110, h: 76, title: '查询\n路由', titleSize: 'body', tone: 'accent', strong: true }));

  const routes = [
    ['SQL 路径', '计数、聚合、排序、连接', '超时 + 行数上限', 'accent', 130],
    ['单元格 / 行检索', '找某个产品、订单、指标', '返回原始记录', 'info', 240],
    ['文本解释', '字段定义、业务口径、备注', '查数据字典和语义层', 'info', 350],
  ];
  s.push(`<path d="M 472 274 H 492 M 492 174 V 394" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  routes.forEach(([t, sub, sub2, tone, y]) => {
    s.push(k.arrow({ points: [[492, y + 44], [512, y + 44]] }));
    s.push(k.box({ x: 512, y, w: 220, h: 88, title: t, sub: `${sub}\n${sub2}`, titleSize: 'body', tone }));
    s.push(k.arrow({ points: [[732, y + 44], [760, y + 44]] }));
  });
  s.push(k.box({ x: 760, y: 130, w: 160, h: 308, title: '证据', sub: '执行过的查询\n命中的行\n来源文档\n数据时间', titleSize: 'body', tone: 'ok', strong: true }));

  return k.figure({
    h: 560,
    title: '表格 RAG：先过权限，再按问题类型分流',
    subtitle: '能算的交给数据库算，要原文的取记录，要口径的查语义层',
    body: s.join('') + k.note({ x: 40, y: 470, w: 880, h: 60, lead: '例：', text: '“华东区上季度退款最多的三类商品，退款率怎么算？”——SQL 算排名，语义层给口径。' }),
  });
};
