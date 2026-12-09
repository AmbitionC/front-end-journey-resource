export const meta = {
  name: 'frontier-anthropic-social-science-rct-results-v1',
  article: 'knowledge/frontier/frontier-anthropic-social-science-rct.md',
  alt: '六个月后的结果，都是和对照组相比。抽签拿到 Claude Code 的实验组，新开的实证项目多了 14%，但投出或公开的论文只多 4%，在统计上和零没有区别，论文质量分也没有明显变化。早就在用编程 Agent 的早期使用者，项目多 24%、论文多 27%，但他们是自己选择用的，不能直接说是工具的作用。',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 150, text: '抽签拿到的实验组', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 40, y: 170, w: 400, h: 190, max: 30, gap: 70, bars: [
    { label: '新开项目', value: 14, tone: 'ok', valueLabel: '+14%' },
    { label: '论文产出', value: 4, tone: 'muted', valueLabel: '+4%（不显著）' },
  ] }));
  s.push(k.text({ x: 520, y: 150, text: '早就在用的人（不是抽签分的）', size: 'body', weight: 700 }));
  s.push(k.barChart({ x: 520, y: 170, w: 400, h: 190, max: 30, gap: 70, bars: [
    { label: '新开项目', value: 24, tone: 'info', valueLabel: '+24%' },
    { label: '论文产出', value: 27, tone: 'info', valueLabel: '+27%' },
  ] }));

  return k.figure({
    h: 520,
    title: '项目开得多了，论文还没多',
    subtitle: '六个月后，和对照组相比',
    body: s.join('') + k.note({ x: 40, y: 410, w: 880, h: 64, lead: '读法：', text: '右边数字更大，但那批人是自己选的，不能当成工具的效果。' }),
  });
};
