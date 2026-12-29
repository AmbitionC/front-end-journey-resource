export const meta = {
  name: 'sql-window-partition-order-frame-v3',
  article: 'knowledge/data/sql/sql-window-function.md',
  alt: 'SQL 窗口函数示例表：按部门分区、按月份排序。部门 A 三行（1 月 100、2 月 120、3 月 90），部门 B 两行（1 月 200、2 月 150）。ROW_NUMBER 在每个分区内从 1 开始编号；LAG(金额) 取同一分区上一行的金额，分区第一行是 NULL；累计 SUM 是从分区开头到当前行的和，A 依次为 100、220、310，B 依次为 200、350，换分区就重置。对 A 的 3 月这一行，frame 是从分区开头到当前行。三个控制项：PARTITION BY 部门让每个分区独立计算；ORDER BY 月份决定排名和累计的方向；有 ORDER BY 时常见聚合窗口默认累计到当前行及同值行；按固定行数滑动平均应显式写 ROWS 并给稳定排序键。和 GROUP BY 不同，窗口函数不折叠行，每行都保留，只是多了一列计算结果',
};

export default (k) => {
  const s = [];
  const cols = [['部门', 40, 90], ['月份', 130, 90], ['金额', 220, 90], ['ROW_NUMBER', 310, 120], ['LAG(金额)', 430, 100], ['累计 SUM', 530, 90]];
  const rows = [['A', '1 月', '100', '1', 'NULL', '100'], ['A', '2 月', '120', '2', '100', '220'], ['A', '3 月', '90', '3', '120', '310'], ['B', '1 月', '200', '1', 'NULL', '200'], ['B', '2 月', '150', '2', '200', '350']];
  const y0 = 120, rh = 40, x1 = 40, x2 = 620;
  s.push(`<rect x="${x1}" y="${y0}" width="${x2 - x1}" height="${rh * 6}" rx="8" fill="${k.t.box}" stroke="${k.t.line}" stroke-width="1.4"/>`);
  s.push(`<rect x="${x1}" y="${y0}" width="${x2 - x1}" height="${rh}" rx="8" fill="${k.t.boxStrong}" stroke="none"/>`);
  cols.forEach(([t, x, w]) => s.push(k.text({ x: x + w / 2, y: y0 + 26, text: t, size: 'label', anchor: 'middle', tone: x >= 310 ? 'accent' : 'muted' })));
  rows.forEach((r, i) => {
    const top = y0 + rh * (i + 1);
    const sep = i === 3;
    s.push(`<line x1="${x1}" y1="${top}" x2="${x2}" y2="${top}" stroke="${sep ? k.color('warn') : k.t.line}" stroke-width="${sep ? 2.4 : 1}"/>`);
    r.forEach((v, j) => {
      const [, x, w] = cols[j];
      s.push(k.text({ x: x + w / 2, y: top + 26, text: v, size: 'label', anchor: 'middle', tone: v === 'NULL' ? 'muted' : (j >= 3 ? 'accent' : undefined) }));
    });
  });
  s.push(`<rect x="224" y="${y0 + rh + 4}" width="82" height="${rh * 3 - 8}" rx="6" fill="none" stroke="${k.color('ok')}" stroke-width="2" stroke-dasharray="6 5"/>`);
  s.push(k.text({ x: 40, y: 394, text: '虚线框：A 部门 3 月这行的 frame，累计 SUM 加的就是这三个金额', size: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 418, text: '橙线：分区边界，ROW_NUMBER 和累计都在这里重置', size: 'label', tone: 'warn' }));

  const ctl = [['PARTITION BY 部门', '分区内独立计算\n换分区就重置', 'warn'], ['ORDER BY 月份', '决定排名和\n累计的方向', 'info'], ['frame', '有序聚合默认含同值行\n固定行数窗口用 ROWS', 'ok']];
  ctl.forEach(([t, sub, tone], i) => s.push(k.box({ x: 660, y: 120 + i * 104, w: 260, h: 88, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 560,
    title: 'SQL 窗口函数：分区、排序、窗口帧三件事',
    subtitle: '对“和当前行相关的一组行”做计算，同时保留每一行',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 64, lead: '不折叠行：', text: 'GROUP BY 一组变一行；窗口函数每行都在，只是多一列结果。' }),
  });
};
