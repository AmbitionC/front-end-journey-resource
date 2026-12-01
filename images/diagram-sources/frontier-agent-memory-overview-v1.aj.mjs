export const meta = {
  "name": "frontier-agent-memory-overview-v1",
  "article": "knowledge/frontier/frontier-agent-memory.md",
  "alt": "记忆专题：三条新发现。分层记忆（Anthropic 的做法）：原始记录、笔记、知识页、每次加载的一小段，离线整理（dreaming）在几层之间做提炼；MemAdapter（记忆带偏答案）：加入准确且相关的记忆后，准确率反而下降，一组题从 96.0% 掉到 77.3%；记忆综述（多模态记忆）：梳理了 297 个记忆架构，按写入策略会不会变，分静态、动态、自演化。"
};

const D = {
  "title": "记忆专题：三条新发现",
  "subtitle": "分层记忆、记忆带偏答案、按写入策略分档",
  "rows": [
    {
      "name": "分层记忆",
      "sub": "Anthropic 的做法",
      "num": "4 层",
      "l1": "原始记录、笔记、知识页、每次加载的一小段",
      "l2": "离线整理（dreaming）在几层之间做提炼",
      "tone": "accent"
    },
    {
      "name": "MemAdapter",
      "sub": "记忆带偏答案",
      "num": "96→77%",
      "l1": "加入准确且相关的记忆后，准确率反而下降",
      "l2": "一组题从 96.0% 掉到 77.3%",
      "tone": "bad"
    },
    {
      "name": "记忆综述",
      "sub": "多模态记忆",
      "num": "297 个",
      "l1": "梳理了 297 个记忆架构",
      "l2": "按写入策略会不会变，分静态、动态、自演化",
      "tone": "info"
    }
  ],
  "note": "记忆不只是一个向量库：要分层、要整理，还要防它把答案带偏。"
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
