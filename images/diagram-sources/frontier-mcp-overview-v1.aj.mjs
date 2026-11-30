export const meta = {
  "name": "frontier-mcp-overview-v1",
  "article": "knowledge/frontier/frontier-mcp-skills-tasks-elicitation.md",
  "alt": "MCP 两周年：服务器能做的事变多了。Skills over MCP（服务器自带说明）：服务器把「工具该怎么配合用」写成 Skill，连接时只加载名字和描述；Tasks（后台任务）：一次工具调用变成后台任务，先返回任务编号，客户端轮询或订阅结果，中途还能要输入；Elicitation（中途问用户）：执行到一半向用户提问，分表单和链接两种，密码、密钥、支付信息必须走链接。"
};

const D = {
  "title": "MCP 两周年：服务器能做的事变多了",
  "subtitle": "能教 Agent 怎么用、能干长活、能停下来问人",
  "rows": [
    {
      "name": "Skills over MCP",
      "sub": "服务器自带说明",
      "num": "公测",
      "l1": "服务器把「工具该怎么配合用」写成 Skill",
      "l2": "连接时只加载名字和描述",
      "tone": "accent"
    },
    {
      "name": "Tasks",
      "sub": "后台任务",
      "num": "正式可用",
      "l1": "一次工具调用变成后台任务，先返回任务编号",
      "l2": "客户端轮询或订阅结果，中途还能要输入",
      "tone": "info"
    },
    {
      "name": "Elicitation",
      "sub": "中途问用户",
      "num": "表单/链接",
      "l1": "执行到一半向用户提问，分表单和链接两种",
      "l2": "密码、密钥、支付信息必须走链接",
      "tone": "warn"
    }
  ],
  "note": "MCP 服务器不再只是一问一答的工具。"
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
