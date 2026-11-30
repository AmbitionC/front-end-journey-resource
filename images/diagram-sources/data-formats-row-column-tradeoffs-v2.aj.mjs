export const meta = {
  name: 'data-formats-row-column-tradeoffs-v2',
  article: 'knowledge/data/processing/data-formats.md',
  alt: 'JSON、CSV 和 Parquet 的取舍。同一张小表（id、name、age 三列三行）可以按行存，也可以按列存。行式的 CSV 和 JSON Lines 一行写一条记录：1 Ann 30、2 Bob 25、3 Cat 41；列式的 Parquet 一列写一块：id 1 2 3、name Ann Bob Cat、age 30 25 41，只读 age 这一列时就只扫这一块，这就是列裁剪。三种格式：JSON 嵌套灵活、自带字段名，但类型少、体积大，适合交换数据和 API；CSV 没有 schema 和类型，引号、换行、编码是常见的坑，适合人工查看；Parquet 带 schema，支持列裁剪和压缩，不适合逐行修改，适合分析和训练集。没有通用最优，要看 schema 是否稳定、要不要列裁剪、下游用什么工具读',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 110, w: 430, h: 188, label: '行式：CSV / JSON Lines' }));
  ['1 · Ann · 30', '2 · Bob · 25', '3 · Cat · 41'].forEach((t, i) => s.push(k.box({ x: 56, y: 148 + i * 48, w: 398, h: 40, title: t, titleSize: 'label', tone: 'muted' })));
  s.push(k.panel({ x: 490, y: 110, w: 430, h: 188, label: '列式：Parquet' }));
  [['id：1 2 3', 'muted'], ['name：Ann Bob Cat', 'muted'], ['age：30 25 41', 'ok']].forEach(([t, tone], i) => s.push(k.box({ x: 506, y: 148 + i * 48, w: 398, h: 40, title: t, titleSize: 'label', tone, strong: i === 2 })));
  s.push(k.text({ x: 490, y: 324, text: '只读 age 这一列，就只扫这一块（列裁剪）', size: 'label', tone: 'ok' }));
  [['JSON', '嵌套灵活 · 自带字段名\n类型少，体积大\n适合交换数据和 API', 'info'], ['CSV', '没有 schema 和类型\n引号、换行、编码是坑\n适合人工查看', 'warn'], ['Parquet', '带 schema · 列裁剪 · 压缩\n不适合逐行修改\n适合分析和训练集', 'accent']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 350, w: 288, h: 112, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 600,
    title: '数据格式：行存还是列存，决定了怎么读最快',
    subtitle: '同一张小表，CSV / JSON 一行一行写，Parquet 一列一列写',
    body: s.join('') + k.note({ x: 40, y: 494, w: 880, h: 64, lead: '没有通用最优：', text: '看 schema 稳不稳定、要不要列裁剪、下游用什么工具读。' }),
  });
};
