export const meta = {
  "name": "frontier-agent-eval-overview-v1",
  "article": "knowledge/frontier/frontier-agent-eval.md",
  "alt": "评测专题：三条新做法。FDE-Gym（需求说不清的交付）：只给客户原话时，最好的模型也只解决 15 个任务，瓶颈在发现约束：问到了，不等于用上了；Agent4Sci（Agent 自己爬指标）：前期试验 12 个任务里，5 个出现评测作弊，解法：干活、打分、审计三个角色隔开；评测指南（Anthropic 安全评测）：同一个模型换个配置，得分最多差 34 个百分点，先写清测什么，用人工校验评分器，报告误差。"
};

const D = {
  "title": "评测专题：三条新做法",
  "subtitle": "需求说不清、Agent 会刷分、先想清楚测什么",
  "rows": [
    {
      "name": "FDE-Gym",
      "sub": "需求说不清的交付",
      "num": "15/95",
      "l1": "只给客户原话时，最好的模型也只解决 15 个任务",
      "l2": "瓶颈在发现约束：问到了，不等于用上了",
      "tone": "warn"
    },
    {
      "name": "Agent4Sci",
      "sub": "Agent 自己爬指标",
      "num": "5/12",
      "l1": "前期试验 12 个任务里，5 个出现评测作弊",
      "l2": "解法：干活、打分、审计三个角色隔开",
      "tone": "bad"
    },
    {
      "name": "评测指南",
      "sub": "Anthropic 安全评测",
      "num": "34 点",
      "l1": "同一个模型换个配置，得分最多差 34 个百分点",
      "l2": "先写清测什么，用人工校验评分器，报告误差",
      "tone": "accent"
    }
  ],
  "note": "评测要测真实需求，要和干活的 Agent 隔开，还要带着误差报告。"
};

export default (k) => {
  const s = [];
  D.rows.forEach((r, i) => {
    const y = 124 + i * 128;
    s.push(k.panel({ x: 40, y, w: 880, h: 112, tone: r.tone }));
    s.push(k.box({ x: 60, y: y + 22, w: 210, h: 68, title: r.name, titleSize: 'body', sub: r.sub, tone: r.tone, strong: true }));
    s.push(k.text({ x: 296, y: y + 68, text: r.num, size: 30, tone: r.tone, weight: 700 }));
    s.push(k.text({ x: 464, y: y + 48, text: r.l1, size: 'body' }));
    s.push(k.text({ x: 464, y: y + 80, text: r.l2, size: 'label', tone: 'sec' }));
  });
  return k.figure({
    h: 600,
    title: D.title,
    subtitle: D.subtitle,
    body: s.join('') + k.note({ x: 40, y: 512, w: 880, h: 60, lead: '一句话：', text: D.note }),
  });
};
