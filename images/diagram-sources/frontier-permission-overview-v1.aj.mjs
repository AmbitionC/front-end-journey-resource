export const meta = {
  "name": "frontier-permission-overview-v1",
  "article": "knowledge/frontier/frontier-permission-sandbox.md",
  "alt": "权限与沙箱：少打扰人，又不闯祸。auto mode（分类器代替弹窗）：用户会点同意 93% 的权限弹窗，弹窗挡不住风险，分类器误拦 0.4%，危险动作仍漏掉 17%；隔离强度（跟着监督能力走）：容器、系统级沙箱、整台虚拟机，隔离强度要和人能盯多紧相匹配；Agents SDK（循环和执行分开）：OpenAI 把 Agent 循环和沙箱拆开，凭证不进跑模型生成代码的环境。"
};

const D = {
  "title": "权限与沙箱：少打扰人，又不闯祸",
  "subtitle": "三家厂商的工程文章，讲的是同一件事",
  "rows": [
    {
      "name": "auto mode",
      "sub": "分类器代替弹窗",
      "num": "93%",
      "l1": "用户会点同意 93% 的权限弹窗，弹窗挡不住风险",
      "l2": "分类器误拦 0.4%，危险动作仍漏掉 17%",
      "tone": "warn"
    },
    {
      "name": "隔离强度",
      "sub": "跟着监督能力走",
      "num": "3 种",
      "l1": "容器、系统级沙箱、整台虚拟机",
      "l2": "隔离强度要和人能盯多紧相匹配",
      "tone": "accent"
    },
    {
      "name": "Agents SDK",
      "sub": "循环和执行分开",
      "num": "凭证隔离",
      "l1": "OpenAI 把 Agent 循环和沙箱拆开",
      "l2": "凭证不进跑模型生成代码的环境",
      "tone": "ok"
    }
  ],
  "note": "靠的不是更多弹窗，而是逐个审动作、按监督强度隔离、凭证分开放。"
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
