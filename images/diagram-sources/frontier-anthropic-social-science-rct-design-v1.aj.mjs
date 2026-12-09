export const meta = {
  name: 'frontier-anthropic-social-science-rct-design-v1',
  article: 'knowledge/frontier/frontier-anthropic-social-science-rct.md',
  alt: '实验设计：2026 年 3 月招募美国和加拿大做量化研究的社科学者，1,208 人符合条件。其中 248 人已经在用编程 Agent，单独记为早期使用者，不参加抽签。剩下 960 人随机分组：400 人免费用两个月 Claude Max（含 Claude Code），560 人作为对照组。之后在第 3 个月和第 6 个月对所有人做问卷，统计开了多少新项目、投出或公开多少论文，并用模型给论文打质量分。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 220, h: 80, title: '1,208 位学者', titleSize: 'heading', sub: '美国、加拿大的量化社科', tone: 'info', strong: true }));
  s.push(k.box({ x: 340, y: 120, w: 260, h: 64, title: '248 人：早就在用', sub: '早期使用者，不抽签', tone: 'muted' }));
  s.push(k.box({ x: 340, y: 204, w: 260, h: 64, title: '960 人：还没用过', sub: '参加随机抽签', tone: 'accent' }));
  s.push(k.arrow({ points: [[260, 180], [340, 152]] }));
  s.push(k.arrow({ points: [[260, 200], [340, 236]] }));
  s.push(k.box({ x: 680, y: 160, w: 240, h: 64, title: '400 人：实验组', sub: '免费用两个月 Claude Code', tone: 'warn', strong: true }));
  s.push(k.box({ x: 680, y: 244, w: 240, h: 64, title: '560 人：对照组', sub: '什么都不给', tone: 'info' }));
  s.push(k.arrow({ points: [[600, 230], [680, 192]] }));
  s.push(k.arrow({ points: [[600, 240], [680, 276]] }));

  s.push(k.panel({ x: 40, y: 340, w: 880, h: 110, label: '第 3、6 个月，所有人填问卷', tone: 'accent' }));
  ['开了多少新项目', '投出或公开多少论文', '模型给论文打质量分'].forEach((t, i) => {
    s.push(k.text({ x: 70 + i * 290, y: 404, text: '＋ ' + t, size: 'body' }));
  });

  return k.figure({
    h: 560,
    title: '抽签送 Claude Code，看科研会不会变快',
    subtitle: '和药物试验一样：随机分组，才分得清是工具的作用',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 52, lead: '为什么要抽签：', text: '主动去用 AI 的人本来可能就更勤快，直接比会高估效果。' }),
  });
};
