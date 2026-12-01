export const meta = {
  name: 'sql-left-join-scope-v1',
  article: 'knowledge/data/sql/sql-core.md',
  alt: 'orders LEFT JOIN customers 的保留范围：A 是只在 orders 里的订单（customer_id 为 NULL 或找不到客户），保留并把 c.name 补 NULL；B 是两表匹配的订单，保留；C 是只在 customers 里、没有订单的客户，不输出；图不表示每行输出的重复次数',
};
export default (k) => k.figure({
  h: 560,
  title: 'LEFT JOIN：左表一行不丢，右表只取对得上的',
  subtitle: 'orders o LEFT JOIN customers c ON o.customer_id = c.id',
  body: [
    k.frame({ x: 40, y: 124, w: 580, h: 196, label: 'orders（左表）', tone: 'accent' }),
    k.frame({ x: 340, y: 150, w: 580, h: 150, label: 'customers（右表）', tone: 'info' }),
    k.box({ x: 60, y: 190, w: 240, h: 90, title: 'A：只在 orders', sub: '无客户或 customer_id 为 NULL\nc.name 补 NULL', tone: 'accent' }),
    k.box({ x: 360, y: 190, w: 240, h: 90, title: 'B：两表匹配', sub: '按匹配对输出', tone: 'accent', strong: true }),
    k.box({ x: 640, y: 190, w: 260, h: 90, title: 'C：只在 customers', sub: '没有订单的客户', tone: 'muted', dashed: true }),
    k.box({ x: 60, y: 350, w: 540, h: 64, title: 'LEFT JOIN 输出 = A + B', tone: 'ok' }),
    k.box({ x: 640, y: 350, w: 260, h: 64, title: 'C 不输出', tone: 'muted', dashed: true }),
    k.note({ x: 40, y: 450, w: 880, h: 64, lead: '这张图不表示行数：', text: '一个客户对应多笔订单就输出多行；要唯一结果得另外显式去重。' }),
  ].join(''),
});
