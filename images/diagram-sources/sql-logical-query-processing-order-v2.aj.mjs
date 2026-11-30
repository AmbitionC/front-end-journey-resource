export const meta = {
  name: 'sql-logical-query-processing-order-v2',
  article: 'knowledge/data/sql/sql-core.md',
  alt: 'SQL 的逻辑执行顺序与 NULL 的三值逻辑。书写顺序和执行顺序不同，逻辑上依次是：FROM 和 JOIN 取表并连接；WHERE 按行过滤，这里还不能用聚合；GROUP BY 分组；HAVING 按组过滤；SELECT 计算表达式、起别名；DISTINCT 去重；ORDER BY 排序，可以用 SELECT 里的别名；LIMIT 截取。所以 WHERE 里用不了 SELECT 的别名，ORDER BY 可以。NULL 参与比较时结果是 UNKNOWN：WHERE 只保留结果为 TRUE 的行，FALSE 和 UNKNOWN 都被过滤掉，NULL = NULL 也是 UNKNOWN，要判断空值得用 IS NULL',
};

export default (k) => {
  const s = [];
  const st = [['① FROM / JOIN', '取表并连接', 'muted'], ['② WHERE', '按行过滤\n还不能用聚合', 'info'], ['③ GROUP BY', '分组', 'muted'], ['④ HAVING', '按组过滤', 'info'], ['⑤ SELECT', '算表达式\n起别名', 'accent'], ['⑥ DISTINCT', '去重', 'muted'], ['⑦ ORDER BY', '排序\n能用别名', 'muted'], ['⑧ LIMIT', '截取', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + (i % 4) * 226, y = i < 4 ? 130 : 260;
    s.push(k.box({ x, y, w: 202, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i % 4 < 3) s.push(k.arrow({ points: [[x + 202, y + 42], [x + 226, y + 42]] }));
  });
  s.push(k.arrow({ points: [[819, 214], [819, 237], [141, 237], [141, 260]] }));
  s.push(k.text({ x: 40, y: 384, text: 'NULL 比较的结果是 UNKNOWN，WHERE 只留 TRUE：', size: 'label', tone: 'muted' }));
  [['TRUE', '保留', 'ok'], ['FALSE', '过滤掉', 'bad'], ['UNKNOWN', '也被过滤掉（NULL = NULL 也是它）', 'warn']].forEach(([t, sub, tone], i) => {
    const w = i < 2 ? 200 : 432;
    s.push(k.box({ x: 40 + i * 224, y: 400, w, h: 58, title: t, sub, titleSize: 'label', tone }));
  });

  return k.figure({
    h: 600,
    title: 'SQL 逻辑执行顺序：先 FROM，SELECT 排第五',
    subtitle: '书写顺序和执行顺序不同，很多报错都出在这里',
    body: s.join('') + k.note({ x: 40, y: 494, w: 880, h: 64, lead: '书写 ≠ 执行：', text: 'WHERE 里用不了 SELECT 的别名，ORDER BY 可以；判空用 IS NULL。' }),
  });
};
