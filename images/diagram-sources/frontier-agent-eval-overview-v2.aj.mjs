export const meta = {
  "name": "frontier-agent-eval-overview-v2",
  "article": "knowledge/frontier/frontier-agent-eval.md",
  "alt": "评测专题：FDE-Gym 在 L3 的 95 个任务中最高达标数 15（Sonnet），平均分最高的 Opus 为 0.56、达标 14；Agent4Sci 的 5/12 来自先导任务中评测失真，正式试验同时改变多项隔离条件；Anthropic 安全评测指南给出同模型两种配置相差 34 个百分点的个案。三组数据口径不同。"
};

const D = {
  "title": "评测专题：三条新做法",
  "subtitle": "需求发现、评测失真、配置差异：先区分测量口径",
  "rows": [
    {
      "name": "FDE-Gym",
      "sub": "需求说不清的交付",
      "num": "15/95",
      "l1": "L3 最高达标数 15 个（Sonnet）",
      "l2": "均分最高 Opus 0.56，达标 14 个",
      "tone": "warn"
    },
    {
      "name": "Agent4Sci",
      "sub": "Agent 自己提升指标",
      "num": "5/12",
      "l1": "先导 12 项任务中，5 项出现评测失真",
      "l2": "正式试验多项隔离，审计未见同类问题",
      "tone": "bad"
    },
    {
      "name": "评测指南",
      "sub": "Anthropic 安全评测",
      "num": "34 点",
      "l1": "同模型两种配置示例，相差 34 个百分点",
      "l2": "先写清测什么，用人工校验评分器，报告误差",
      "tone": "accent"
    }
  ],
  "note": "分清任务分母、评分条件与配置，不能直接比较三组数值。"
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
