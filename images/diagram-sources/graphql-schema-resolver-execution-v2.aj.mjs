export const meta = {
  name: 'graphql-schema-resolver-execution-v2',
  article: 'knowledge/backend/api/graphql-core.md',
  alt: 'GraphQL 请求的执行过程。客户端发来查询文本，先 parse 成语法树，再对照 schema 做 validate，检查字段、参数和类型；execute 按选择集逐层调用 resolver，最后返回 data 和 errors。N+1 问题：Query.user 返回 100 个用户后，User.posts 的 resolver 会对每个用户各调一次，变成 100 次数据库查询；DataLoader 把同一轮里的这些调用合并成一次批量查询。错误传播：可空字段出错时该字段置为 null，错误写进 errors，其余数据照常返回；非空字段出错会向上冒泡到最近的可空父字段。context 每个请求创建一份，所有 resolver 共享，用来传认证信息和 DataLoader 实例。所以 HTTP 200 也可能有错，要看响应里的 errors，data 可能只返回了一部分',
};

export default (k) => {
  const s = [];
  const st = [['查询文本', 'query { user … }', 'muted'], ['parse', '变成语法树', 'muted'], ['validate', '对照 schema\n字段 · 参数 · 类型', 'info'], ['execute', '按选择集\n逐层调 resolver', 'accent'], ['响应', 'data + errors', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 3 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.text({ x: 40, y: 258, text: 'N+1 问题：', size: 'label', tone: 'muted' }));
  const n1 = [['Query.user', '返回 100 个用户', 'muted'], ['User.posts', '每个用户各调一次\n= 100 次查询', 'bad'], ['DataLoader', '同一轮的调用\n合并成 1 次批量查询', 'ok']];
  n1.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 300;
    s.push(k.box({ x, y: 270, w: 280, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 2) s.push(k.arrow({ points: [[x + 280, 312], [x + 300, 312]] }));
  });
  const er = [['可空字段出错', '该字段置 null\n其余数据照常返回', 'warn'], ['非空字段出错', '向上冒泡到\n最近的可空父字段', 'bad'], ['context', '每个请求一份\n认证信息 · DataLoader', 'info']];
  er.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 386, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'GraphQL：解析、校验、按选择集执行 resolver',
    subtitle: '客户端声明要什么字段，服务端按 schema 一层层解析',
    body: s.join('') + k.note({ x: 40, y: 502, w: 880, h: 64, lead: 'HTTP 200 也可能有错：', text: '要看响应里的 errors，data 可能只返回了一部分。' }),
  });
};
