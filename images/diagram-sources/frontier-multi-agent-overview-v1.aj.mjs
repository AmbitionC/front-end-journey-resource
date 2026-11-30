export const meta = {
  "name": "frontier-multi-agent-overview-v1",
  "article": "knowledge/frontier/frontier-multi-agent-skill.md",
  "alt": "多 Agent 与 Skill：风向在往回收。收回子 Agent（Anthropic 的建议）：多个企业部署对比：带 Skill 的单 Agent 质量常更好，成本和延迟也往往更低；Skill Adapter（Skill 多了选不准）：Skill 池从 50 个涨到 1000 个，对比方法的成功率从约 87% 掉到约 60%；Skill2Env（Skill 当训练材料）：从 Skill 自动生成可执行的任务，再用这些任务来训练模型。"
};

const D = {
  "title": "多 Agent 与 Skill：风向在往回收",
  "subtitle": "能用一个 Agent 加 Skill 解决的，就别拆子 Agent",
  "rows": [
    {
      "name": "收回子 Agent",
      "sub": "Anthropic 的建议",
      "num": "1+Skill",
      "l1": "多个企业部署对比：带 Skill 的单 Agent 质量常更好",
      "l2": "成本和延迟也往往更低",
      "tone": "accent"
    },
    {
      "name": "Skill Adapter",
      "sub": "Skill 多了选不准",
      "num": "87→60%",
      "l1": "Skill 池从 50 个涨到 1000 个",
      "l2": "对比方法的成功率从约 87% 掉到约 60%",
      "tone": "bad"
    },
    {
      "name": "Skill2Env",
      "sub": "Skill 当训练材料",
      "num": "2963 个",
      "l1": "从 Skill 自动生成可执行的任务",
      "l2": "再用这些任务来训练模型",
      "tone": "info"
    }
  ],
  "note": "Skill 越来越重要：既要管好怎么选，也能反过来用来训练。"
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
