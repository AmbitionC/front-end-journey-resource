export const meta = {
  name: 'agent-citation-ui-claim-source-evidence-v2',
  article: 'knowledge/frontend/agent-ui/agent-citation-ui.md',
  alt: 'Agent 引用界面的数据模型和展示。四层结构：Claim 是回答里的可验证陈述，保存 claimId 和文本位置；Citation 把 claimId 连到 evidenceId，并记录支持类型和置信度；Evidence 保存定位、摘录、检索时间和内容 hash；Source 保存规范 URL、发布方、日期和文档类型。一条主张可以由多条证据支持，同一来源也可以支持多条主张。检索相似度高不等于支持，Citation 要标明关系：支持、部分支持、冲突或只是背景。界面上，引用标记放在对应句子后面，键盘可聚焦，点开侧栏先显示定位和支持片段；来源拉取失败时保留主张，标注来源暂不可访问；分享或导出时重新检查来源权限，citationId 不是访问授权。互相转载不算独立来源，要按规范地址、域名和内容 hash 聚类，追到原始报告',
};

export default (k) => {
  const s = [];
  const layers = [['Claim', '回答里的可验证陈述\nclaimId + 文本位置', 'accent'], ['Citation', 'claimId → evidenceId\n支持类型 · 置信度', 'info'], ['Evidence', '定位 · 摘录\n检索时间 · hash', 'muted'], ['Source', '规范 URL · 发布方\n日期 · 文档类型', 'muted']];
  layers.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 226;
    s.push(k.box({ x, y: 130, w: 202, h: 90, title: t, sub, titleSize: 'label', tone, strong: i === 1 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 202, 175], [x + 226, 175]] }));
  });
  s.push(k.text({ x: 40, y: 254, text: '一条主张可有多条证据，一个来源可支持多条主张；相似度高 ≠ 支持，关系要标出来：', size: 'label', tone: 'muted' }));
  const rel = [['supports', '支持', 'ok'], ['partially', '只支持一部分', 'warn'], ['contradicts', '与主张冲突', 'bad'], ['background', '只是背景', 'muted']];
  rel.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 226, y: 270, w: 202, h: 58, title: t, sub, titleSize: 'label', tone })));
  const ui = [['标记放在句子后', '键盘可聚焦\n侧栏先给定位和片段', 'info'], ['来源拉取失败', '保留主张\n标注来源暂不可访问', 'warn'], ['分享 / 导出', '重新检查来源权限\ncitationId 不是授权', 'bad']];
  ui.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 360, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 580,
    title: 'Agent 引用：主张、引用、证据、来源四层分开存',
    subtitle: '目标是把核查路径缩短：一句话一步到证据，再一步到原始来源',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 64, lead: '转载不算独立来源：', text: '按规范地址、域名和内容 hash 聚类，追到原始报告。' }),
  });
};
