export const meta = {
  "name": "frontier-harness-overview-v1",
  "article": "knowledge/frontier/frontier-harness-long-running.md",
  "alt": "Harness 与长任务：三条新做法。长任务 Harness（规划·生成·评估）：分工做成了单 Agent 那次没做成的应用，换了更强的模型后，又拆掉了其中一部分；Managed Agents（大脑和手分开）：模型循环、执行环境、会话日志拆成三块，首个 token 等待时间中位数降了约 60%；SoL-Pi（只改 Harness）：不训练模型，在 EdgeBench 上少用 49.0% 的 token，保住了原方案 93.7% 的得分。"
};

const D = {
  "title": "Harness 与长任务：三条新做法",
  "subtitle": "同一个模型，外面那层不同，结果差很多",
  "rows": [
    {
      "name": "长任务 Harness",
      "sub": "规划·生成·评估",
      "num": "3 个角色",
      "l1": "分工做成了单 Agent 那次没做成的应用",
      "l2": "换了更强的模型后，又拆掉了其中一部分",
      "tone": "accent"
    },
    {
      "name": "Managed Agents",
      "sub": "大脑和手分开",
      "num": "-60%",
      "l1": "模型循环、执行环境、会话日志拆成三块",
      "l2": "首个 token 等待时间中位数降了约 60%",
      "tone": "ok"
    },
    {
      "name": "SoL-Pi",
      "sub": "只改 Harness",
      "num": "-49%",
      "l1": "不训练模型，在 EdgeBench 上少用 49.0% 的 token",
      "l2": "保住了原方案 93.7% 的得分",
      "tone": "info"
    }
  ],
  "note": "能连续干多久、干成什么样，很大程度取决于模型外面那一层。"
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
