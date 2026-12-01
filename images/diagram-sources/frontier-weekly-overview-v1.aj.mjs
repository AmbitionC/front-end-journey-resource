export const meta = {
  "name": "frontier-weekly-overview-v1",
  "article": "knowledge/frontier/frontier-weekly-2026-11-25.md",
  "alt": "MCP 与上下文：三条新动态。MCP Skills 扩展（官方扩展定稿）：Skill 可以跟着 MCP 服务器一起分发，连接时只拉名字和描述，用到才读正文；ClashBench（并行 Agent 互相破坏）：默认情况下 44.5% 的运行里，新任务成功了，原任务却被搞挂；短上下文（论文新结论）：待在短上下文里，频繁压缩，准确率多在正负几个点内波动，成本降数倍。"
};

const D = {
  "title": "MCP 与上下文：三条新动态",
  "subtitle": "2026 年 11 月上中旬",
  "rows": [
    {
      "name": "MCP Skills 扩展",
      "sub": "官方扩展定稿",
      "num": "按需加载",
      "l1": "Skill 可以跟着 MCP 服务器一起分发",
      "l2": "连接时只拉名字和描述，用到才读正文",
      "tone": "accent"
    },
    {
      "name": "ClashBench",
      "sub": "并行 Agent 互相破坏",
      "num": "44.5%",
      "l1": "默认情况下 44.5% 的运行里",
      "l2": "新任务成功了，原任务却被搞挂",
      "tone": "bad"
    },
    {
      "name": "短上下文",
      "sub": "论文新结论",
      "num": "12K-48K",
      "l1": "待在短上下文里，频繁压缩",
      "l2": "准确率多在正负几个点内波动，成本降数倍",
      "tone": "info"
    }
  ],
  "note": "Skill 能随 MCP 分发；并行 Agent 要防互相破坏；长上下文不是必需品。"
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
