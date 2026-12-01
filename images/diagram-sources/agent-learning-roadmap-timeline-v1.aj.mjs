export const meta = {
  name: 'agent-learning-roadmap-timeline-v1',
  article: 'knowledge/career/agent-learning-roadmap.md',
  alt: '四阶段学习节奏样例，横轴是从第 0 周开始的相对周数：打地基第 0 到 3 周，Agent 核心第 3 到 7 周，进阶与生态第 7 到 11 周，工程化与实战第 11 到 17 周；按每阶段上限排，合计 12 到 17 周只是练习节奏，不保证结果',
};
const X0 = 230, PW = 40;
const PH = [
  ['打地基', 0, 3, '3 周', 'info'],
  ['Agent 核心', 3, 7, '4 周', 'accent'],
  ['进阶与生态', 7, 11, '4 周', 'accent'],
  ['工程化与实战', 11, 17, '6 周', 'ok'],
];
export default (k) => k.figure({
  h: 520,
  title: '四个阶段的学习节奏：约 12–17 周',
  subtitle: '按各阶段上限排；已有基础可以压缩，节奏不代表能力或上线结果的保证',
  body: [
    ...[0, 3, 7, 11, 17].map((w) => [
      k.arrow({ points: [[X0 + w * PW, 130], [X0 + w * PW, 400]], tone: 'faint', dashed: true, head: false }),
      k.text({ x: X0 + w * PW, y: 426, text: `第 ${w} 周`, size: 'label', tone: 'muted', anchor: 'middle' }),
    ].join('')),
    ...PH.map(([n, s, e, d, tone], i) => [
      k.text({ x: 40, y: 172 + i * 64, text: `Phase ${i + 1}  ${n}`, size: 'body', weight: 600 }),
      k.box({ x: X0 + s * PW + 4, y: 146 + i * 64, w: (e - s) * PW - 8, h: 40, title: d, tone }),
    ].join('')),
    k.note({ x: 40, y: 450, w: 880, h: 44, lead: '每一步配一个可验证作品：', text: '权限、工具副作用和失败边界从第一次工具练习就要出现。' }),
  ].join(''),
});
