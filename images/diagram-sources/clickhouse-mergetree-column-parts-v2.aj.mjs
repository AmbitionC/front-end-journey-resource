export const meta = {
  name: 'clickhouse-mergetree-column-parts-v2',
  article: 'knowledge/data/sql/clickhouse-intro.md',
  alt: 'ClickHouse MergeTree 的写入和查询。写入时按批插入，每批生成一个新的数据 part，part 不可变、按列存储、按排序键排好序；后台不断把小 part 合并成大 part。一个 part 内部有稀疏主键索引，每 8192 行一个标记，只存每组第一行的键，可以整个放进内存；每一列是单独的文件，有序且压缩率高。查询时依次做分区裁剪，跳过整个分区目录；用稀疏索引只读可能命中的数据块；只读查询用到的列；向量化地一批一批聚合。适合大表扫描聚合，比如日志、事件和报表；不适合高频单行更新、按主键点查和事务',
};

export default (k) => {
  const s = [];
  [['批量写入', '一次插入成千上万行\n别逐行写', 'muted'], ['生成新 part', '不可变 · 按列存\n按排序键排好', 'info'], ['后台合并', '小 part 合成大 part\n写入不用等它', 'accent']].forEach(([t, sub, tone], i) => {
    const x = 40 + i * 296;
    s.push(k.box({ x, y: 130, w: 288, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 288, 172], [x + 296, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 168, label: '一个 part 内部' }));
  s.push(k.box({ x: 56, y: 292, w: 200, h: 112, title: '稀疏主键索引', sub: '每 8192 行一个标记\n只存每组首行的键\n整个放得进内存', titleSize: 'label', tone: 'warn', strong: true }));
  ['user_id', 'event_time', 'amount'].forEach((c, i) => s.push(k.box({ x: 272 + i * 216, y: 292, w: 200, h: 112, title: `列文件 ${c}`, sub: '单独一个文件\n有序，压缩率高', titleSize: 'label', tone: 'info' })));
  const q = [['分区裁剪', '跳过整个\n分区目录', 'muted'], ['稀疏索引过滤', '只读可能命中\n的数据块', 'warn'], ['只读用到的列', '查三列\n就读三个文件', 'info'], ['向量化聚合', '一批一批算\n不是逐行', 'ok']];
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
