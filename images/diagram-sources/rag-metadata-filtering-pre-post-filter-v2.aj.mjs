export const meta = {
  name: 'rag-metadata-filtering-pre-post-filter-v2',
  article: 'knowledge/llm/rag/rag-metadata-filtering.md',
  alt: 'RAG 元数据过滤的三个位置。预过滤先用元数据把集合缩小，再在子集里做向量检索，严格隔离最可靠，但过滤后集合很小时 ANN 图里合格近邻少，数据库需要扩大搜索或改用精确搜索。检索内过滤让向量引擎在 ANN 遍历过程中结合元数据索引判断候选，兼顾召回和隔离。后过滤先从全库取 top-k，再在应用层删掉不匹配项，有两个问题：无权或过期的文档已经进入候选处理链，过滤后可能只剩很少结果。严格授权必须在候选生成前或过程中执行，后过滤只能用来整理结果。过滤器由服务端构造：客户端只能表达语言、产品这类偏好，租户和权限条件来自认证会话和策略引擎。强租户隔离用 namespace，租户内的产品、语言、时间用 metadata',
};

export default (k) => {
  const s = [];
  const rows = [
    ['预过滤', '元数据缩小集合 → 子集内向量检索', '隔离最稳；集合太小要扩大搜索', 'ok'],
    ['检索内过滤', 'ANN 遍历时结合元数据索引判断', '兼顾召回和隔离，看引擎实现', 'ok'],
    ['后过滤', '全库 top-k → 应用层删掉不匹配', '无权内容已进候选；删完可能没几条', 'bad'],
  ];
  rows.forEach(([t, how, note, tone], i) => {
    const y = 120 + i * 92;
    s.push(k.box({ x: 40, y, w: 170, h: 76, title: t, titleSize: 'body', tone, strong: true }));
    s.push(k.box({ x: 230, y, w: 330, h: 76, title: how, titleSize: 'label', tone: 'muted' }));
    s.push(k.box({ x: 580, y, w: 340, h: 76, title: note, titleSize: 'label', tone: tone === 'bad' ? 'bad' : 'muted' }));
  });
  s.push(k.box({ x: 40, y: 400, w: 430, h: 84, title: '过滤器由服务端构造', sub: '客户端只给语言、产品偏好\n租户和权限来自会话与策略', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 400, w: 430, h: 84, title: 'namespace 还是 metadata', sub: '强租户隔离 → namespace\n产品 · 语言 · 时间 → metadata', titleSize: 'label', tone: 'info' }));

  return k.figure({
    h: 610,
    title: 'RAG 元数据过滤：在哪一步过滤，决定会不会越权',
    subtitle: '严格授权要在候选生成前或过程中执行，检索后的筛除只能整理结果',
    body: s.join('') + k.note({ x: 40, y: 508, w: 880, h: 64, lead: '摄取时就要一致：', text: '文档和每个块在同一事务里拿到元数据，不能出现“向量已写入、ACL 没写”的半状态。' }),
  });
};
