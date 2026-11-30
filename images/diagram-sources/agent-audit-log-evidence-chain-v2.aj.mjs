export const meta = {
  name: 'agent-audit-log-evidence-chain-v2',
  article: 'knowledge/llm/production/agent-audit-log.md',
  alt: 'Agent 审计日志的证据链。各服务先把领域事件映射到受控词表，形成规范记录：事件 ID、序号、事件时间和观察时间、租户、操作者和代理 Agent（含 runId）、动作、资源、授权决定和策略版本、结果、操作 ID、traceId、Schema 版本和证据引用。记录默认只存标识符、分类、摘要和对象引用，不存完整 Prompt、模型输出、文件内容和令牌，需要调查的原文放在受控证据仓库。中央写入管道对规范序列化后的记录算摘要，把前一批摘要写进下一批形成哈希链，周期性签名批次根，写入只追加归档。写入账号只有追加权限，查询账号不能改写，保留期处置由单独角色批准，签名密钥在受管密钥系统。独立验证器周期性重算链，断链、重复序号、时间回退或 Schema 不可解析都报警。归档端暂时不可用时用受限本地缓冲或可靠队列，不能悄悄丢事件',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 180, h: 120, title: '领域事件', sub: '各服务产生\n映射到受控词表', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[220, 180], [250, 180]] }));
  s.push(k.box({ x: 250, y: 120, w: 230, h: 120, title: '规范记录', sub: '序号 · 时间 · 租户\n操作者 · 动作 · 资源\n决定 · 策略版本', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[480, 180], [510, 180]] }));
  ['批次 n−1', '批次 n', '批次 n+1'].forEach((t, i) => {
    const x = 510 + i * 140;
    s.push(k.box({ x, y: 120, w: 120, h: 72, title: t, sub: i === 0 ? '摘要 h₁' : '含上一批摘要', titleSize: 'label', tone: 'accent' }));
    if (i < 2) s.push(k.arrow({ points: [[x + 120, 156], [x + 140, 156]], tone: 'accent' }));
  });
  s.push(k.box({ x: 510, y: 204, w: 400, h: 36, title: '周期性签名批次根 → 只追加归档', titleSize: 'label', tone: 'ok', strong: true }));

  s.push(k.box({ x: 40, y: 268, w: 280, h: 96, title: '只存引用', sub: 'Prompt、输出、文件内容\n放受控证据仓库', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 340, y: 268, w: 280, h: 96, title: '权限分开', sub: '写入只能追加 · 查询不能改\n处置由单独角色批准', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 640, y: 268, w: 280, h: 96, title: '独立验证器', sub: '定期重算链\n断链 · 重复序号 · 时间回退报警', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 500,
    title: '审计日志：可验证来自顺序、链和独立校验',
    subtitle: '不是来自一个叫 immutable 的布尔字段',
    body: s.join('') + k.note({ x: 40, y: 390, w: 880, h: 64, lead: '不能悄悄丢：', text: '归档端暂时不可用时，用受限本地缓冲或可靠队列，并设积压上限和告警。' }),
  });
};
