export const meta = {
  name: 'agent-data-privacy-data-lifecycle-v2',
  article: 'knowledge/llm/production/agent-data-privacy.md',
  alt: 'Agent 里敏感数据的生命周期：采集、模型上下文与工具、长期记忆与向量索引、日志与遥测、保留与删除。最小化发生在采集点，用允许列表只取任务需要的字段，凭证换成短期句柄；进上下文前按用途过滤并标注来源和敏感级别，工具只传必要字段、结果先清洗；记忆按租户和用户隔离，embedding 和摘要按原数据级别保护；日志默认只记事件和引用，不记完整 prompt 和 response，需要关联时用带密钥的 HMAC，因为普通哈希对低熵的邮箱、电话可以被字典反查；保留期按数据类别设置并自动过期。用户删除时发出幂等的删除事件，传播到主库、向量索引、缓存、trace、导出和分析副本，备份到期后清理、恢复后重放删除日志。审计只记录数据 owner 和用途，不复制敏感原文',
};

export default (k) => {
  const s = [];
  const st = [
    ['采集', '允许列表取字段\n凭证换短期句柄', 'accent'],
    ['上下文 · 工具', '按用途过滤\n结果先清洗再返回', 'info'],
    ['记忆 · 向量', '按用户隔离\n派生数据同级保护', 'info'],
    ['日志 · 遥测', '只记事件和引用\n关联用 HMAC', 'info'],
    ['保留 · 删除', '按类别设 TTL\n到期自动过期', 'warn'],
  ];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 100, title: t, sub, titleSize: 'body', tone, strong: i === 0 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 180], [x + 180, 180]] }));
  });
  s.push(k.text({ x: 40, y: 258, text: '最小化在最左边就做：没采集的数据不用脱敏，也不会泄露', size: 'note', tone: 'accent' }));

  s.push(k.box({ x: 40, y: 284, w: 430, h: 100, title: '普通哈希不等于匿名', sub: '邮箱、电话熵低，字典一跑就能反查\n要关联就用带密钥的 HMAC 或受控 token', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 490, y: 284, w: 430, h: 100, title: '用户删除：一个幂等删除事件', sub: '传到主库、向量索引、缓存、trace、导出\n备份到期清理，恢复后重放删除日志', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[840, 230], [840, 284]], tone: 'warn' }));

  return k.figure({
    h: 500,
    title: 'Agent 数据隐私：跟着数据走一遍生命周期',
    subtitle: '先知道数据在哪、为何处理、谁能访问、何时删除，再谈加密和脱敏',
    body: s.join('') + k.note({ x: 40, y: 408, w: 880, h: 60, lead: '审计不抄原文：', text: '审计记录数据 owner 和处理用途；只删聊天界面上的那条，不算删除完成。' }),
  });
};
