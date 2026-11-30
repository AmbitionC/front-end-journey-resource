export const meta = {
  name: 'agent-disaster-recovery-checkpoint-replay-v2',
  article: 'knowledge/llm/production/agent-disaster-recovery.md',
  alt: 'Agent 灾难恢复：备份、演练、恢复与安全重放。备份范围包括任务、线程、检查点、事件、幂等账本和 outbox；Prompt、工具、策略、工作流和模型 bundle 的不可变版本；对象存储与元数据；数据库 Schema 和迁移；密钥材料与版本映射；身份授权、网络与基础设施定义；审计完整性根和运行手册。跨区域复制不是备份，误删和坏迁移会立即复制过去，要保留不可变、隔离权限的历史版本。恢复演练在隔离账户从备份启动最小系统：恢复密钥和身份根、恢复数据并校验摘要、应用匹配的 Schema 和版本、验证审计链和引用完整性、只读重放代表性 Run、验证幂等和补偿、测量实际 RTO 和 RPO。真正恢复时先建立恢复 fence 阻止旧 Worker 写入，产生新的 executionEpoch，状态更新带 fencing token。重放只重复可重构的决策，不重复已确认的副作用：按 operationId 查幂等账本，已提交就读结果，未开始才执行，状态未知进入对账或人工',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 260, h: 150, title: '备份', sub: '检查点 · 事件 · 幂等账本\n不可变版本 bundle\n密钥映射 · 身份配置\n审计完整性根', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[300, 195], [330, 195]] }));
  s.push(k.box({ x: 330, y: 120, w: 280, h: 150, title: '恢复演练', sub: '隔离账户从备份起最小系统\n校验摘要 · 审计链\n只读重放代表 Run\n测实际 RTO / RPO', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[610, 195], [640, 195]] }));
  s.push(k.box({ x: 640, y: 120, w: 280, h: 150, title: '恢复', sub: '恢复 fence：旧 Worker 停写\n新 executionEpoch\n状态更新带 fencing token', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[780, 270], [780, 300]] }));

  s.push(k.text({ x: 40, y: 318, text: '安全重放：按 operationId 查幂等账本', size: 'label', tone: 'muted' }));
  const r = [['已提交', '读取已有结果，不重做', 'ok'], ['未开始', '可以执行', 'info'], ['状态未知', '对账或转人工', 'warn']];
  r.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 300, y: 332, w: 280, h: 64, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 520,
    title: '灾难恢复：备份要演练过才算数，重放不能重复副作用',
    subtitle: '只重放可重构的决策，已确认的副作用按幂等账本去重',
    body: s.join('') + k.note({ x: 40, y: 420, w: 880, h: 64, lead: '复制不是备份：', text: '误删、勒索和坏迁移会立刻复制到另一个区域，要留不可变、隔离权限的历史版本。' }),
  });
};
