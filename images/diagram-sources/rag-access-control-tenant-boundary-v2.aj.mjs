export const meta = {
  name: 'rag-access-control-tenant-boundary-v2',
  article: 'knowledge/llm/rag/rag-access-control.md',
  alt: 'RAG 权限要沿整条派生链复制。可信身份（用户、租户、组）交给策略引擎，按主体、资源、动作、环境四要素求值，返回允许或拒绝、可用 namespace、编译好的过滤条件、策略版本和审计原因；tenant 过滤器不能来自客户端参数。同一份授权决策贯穿七个环节：摄取时把 ACL 复制到每个 chunk 和向量；检索在 namespace 内带过滤；重排只看已授权候选；缓存键包含租户、权限摘要和策略版本；组装上下文前再核对一次 tenant 和 ACL；工具读取全文时重新授权；删除与撤权沿派生链清理原文、chunk、向量、缓存和快照。日志只记 ID、策略版本和允许拒绝，不写完整片段。安全测试要看候选 ID、trace 和缓存，不能只看答案文本',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 190, h: 92, title: '可信身份', sub: '用户 · 租户 · 组\n不收客户端 tenant', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[230, 166], [270, 166]] }));
  s.push(k.box({ x: 270, y: 120, w: 260, h: 92, title: '策略引擎', sub: '主体 · 资源 · 动作 · 环境', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[530, 166], [570, 166]] }));
  s.push(k.box({ x: 570, y: 120, w: 350, h: 92, title: '授权决策', sub: '允许/拒绝 · namespace · 过滤条件\n策略版本 · 审计原因', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[745, 212], [745, 232], [480, 232], [480, 252]], tone: 'accent' }));

  s.push(k.panel({ x: 40, y: 252, w: 880, h: 176, title: '同一份决策贯穿整条派生链' }));
  const st = [['摄取', 'ACL 复制到\nchunk 和向量'], ['检索', 'namespace\n内带过滤'], ['重排', '只看已授权\n候选'], ['缓存', '键含租户\n和策略版本'], ['上下文', '组装前\n再核对'], ['工具', '读全文\n重新授权'], ['删除撤权', '沿派生链\n清理']];
  st.forEach(([t, sub], i) => {
    const x = 60 + i * 122;
    s.push(k.box({ x, y: 300, w: 110, h: 104, title: t, sub, titleSize: 'label', tone: i === 3 ? 'warn' : 'info' }));
  });

  return k.figure({
    h: 560,
    title: 'RAG 权限：边界要跟着数据走完整条链',
    subtitle: '只在最后一步让模型“别泄漏”没有意义：无权片段一旦被召回就已经越界',
    body: s.join('') + k.note({ x: 40, y: 452, w: 880, h: 72, lead: '缓存最容易漏：', text: '缓存键要带租户和权限摘要；安全测试查候选 ID 和缓存，不只看答案。' }),
  });
};
