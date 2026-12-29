export const meta = {
  name: 'clickhouse-mergetree-column-parts-v3',
  article: 'knowledge/data/sql/clickhouse-intro.md',
  alt: 'ClickHouse MergeTree 的写入和查询。写入时按批插入，同步写入按批次与分区形成一个或多个新 part，part 不可变、按列存储、按排序键排好序；后台不断把小 part 合并成大 part。一个 part 内部有稀疏主键索引，每粒度记录首行键，默认行数上限 8192 还受字节阈值影响；Wide part 各列独立文件，Compact part 多列共用数据文件，压缩和内存依规模实测。查询时依次做分区裁剪，跳过整个分区目录；用稀疏索引只读可能命中的数据块；只读查询用到的列；向量化地一批一批聚合。适合大表扫描聚合，比如日志、事件和报表；不适合高频单行更新、按主键点查和事务',
};

export default (k) => {
  const s = [];
  [['批量写入', '按量批量写入\n别逐行写', 'muted'], ['生成新 part', '不可变 · 按列存\n按排序键排好', 'info'], ['后台合并', '小 part 合成大 part\n写入不用等它', 'accent']].forEach(([t, sub, tone], i) => {
    const x = 40 + i * 296;
    s.push(k.box({ x, y: 130, w: 288, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 288, 172], [x + 296, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 168, label: '一个 part 内部' }));
  s.push(k.box({ x: 56, y: 292, w: 200, h: 112, title: '稀疏主键索引', sub: '默认最多 8192 行/粒度\n亦受字节阈值限制\n保存粒度首键', titleSize: 'label', tone: 'warn', strong: true }));
  ['user_id', 'event_time', 'amount'].forEach((c, i) => s.push(k.box({ x: 272 + i * 216, y: 292, w: 200, h: 112, title: `列文件 ${c}`, sub: 'Wide 各列独立\nCompact 可共文件', titleSize: 'label', tone: 'info' })));
  const q = [['分区裁剪', '跳过整个\n分区目录', 'muted'], ['稀疏索引过滤', '只读可能命中\n的数据块', 'warn'], ['只读用到的列', '只读所需列\n依布局读取', 'info'], ['向量化聚合', '一批一批算\n不是逐行', 'ok']];
  q.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 448, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 490], [x + 224, 490]] }));
  });
  [['适合', '大表扫描聚合\n日志 · 事件 · 报表', 'ok'], ['不适合', '高频单行更新\n按主键点查 · 事务', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 562, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 780,
    title: 'ClickHouse MergeTree：按列存、分 part、稀疏索引',
    subtitle: '查询少读数据，靠的是裁剪、跳块和只读需要的列',
    body: s.join('') + k.note({ x: 40, y: 676, w: 880, h: 64, lead: '设计关键：', text: 'ORDER BY 排序键决定稀疏索引能跳过多少数据，按最常用的过滤条件选。' }),
  });
};
