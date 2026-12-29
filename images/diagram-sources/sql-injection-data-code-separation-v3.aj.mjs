export const meta = {
  name: 'sql-injection-data-code-separation-v3',
  article: 'knowledge/backend/auth/sql-injection.md',
  alt: 'SQL 注入与参数化查询对比。危险路径：用户输入像 \' OR 1=1 -- 这样的内容，被字符串拼接直接嵌进 SQL，改变了语法树，条件恒为真、后半句被注释掉，结果是越权读取、修改或删除数据。安全路径：先写固定模板 WHERE name = ?，数据库先确定语法结构，再把输入绑定为参数，输入永远只被当作数据，结构不会变。另外三点：表名、列名、排序方向这类结构没法参数化，必须走固定 allowlist；数据库账号最小权限，限制注入后的读写范围；只读账号仍须防越权读取；Text-to-SQL Agent 里模型生成的 SQL 同样不可信，用只读账号并做校验。根源是数据库分不清指令和数据，参数化让两者从结构上分开',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 120, text: '危险：字符串拼接', size: 'label', tone: 'bad' }));
  const bad = [['用户输入', "' OR 1=1 --"], ['拼进 SQL', '输入直接嵌进语句'], ['语法树被改', '条件恒为真\n后半句被注释'], ['后果', '越权读 · 改 · 删']];
  bad.forEach(([t, sub], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 134, w: 208, h: 84, title: t, sub, titleSize: 'label', tone: 'bad' }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 176], [x + 224, 176]], tone: 'bad' }));
  });
  s.push(k.text({ x: 40, y: 254, text: '安全：参数化查询', size: 'label', tone: 'ok' }));
  const ok = [['固定模板', 'WHERE name = ?'], ['先定结构', '数据库先确定语法'], ['绑定参数', '输入只当数据'], ['结果', '结构不会被改']];
  ok.forEach(([t, sub], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 268, w: 208, h: 84, title: t, sub, titleSize: 'label', tone: 'ok' }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 310], [x + 224, 310]], tone: 'ok' }));
  });
  [['表名 / 排序字段', '没法参数化\n走固定 allowlist', 'warn'], ['数据库账号', '最小权限\n限制读写范围', 'info'], ['Text-to-SQL Agent', '模型写的 SQL 也不可信\n只读账号 + 校验', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 384, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'SQL 注入：输入改了语句结构；参数化让数据只是数据',
    subtitle: '参数化保护的是值，动态的表名和列名要另外处理',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 64, lead: '根源：', text: '数据库分不清指令和数据；参数化让两者从结构上分开。' }),
  });
};
