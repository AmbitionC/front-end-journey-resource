export const meta = {
  name: 'agent-eval-framework-run-evidence-grading-v3',
  article: 'knowledge/llm/production/agent-eval-framework.md',
  alt: '一次 Agent 评测分三步。第一步运行：任务用例提供输入、初始状态和成功规则，评测执行器先把隔离环境恢复到初始状态，再输入任务、启动被测 Agent，Agent 调用工具并接收结果，环境保存实际变化。第二步取证：由 Agent 之外的评测系统分别记录模型与工具的交互，形成执行轨迹，并读取环境终态，形成状态快照。第三步评分：成功规则（包括不提示给 Agent 的隐藏验收条件）、执行轨迹和状态快照一起交给评分器，评分器可以是程序、模型或人工，输出分数和理由，形成评测报告。之所以分开取证，是因为同一句最终回复可能对应完全不同的环境状态',
};

export default (k) => {
  const s = [];
  // ① 运行
  s.push(k.panel({ x: 40, y: 108, w: 880, h: 150, label: '① 运行：先恢复环境，再启动 Agent', tone: 'info' }));
  s.push(k.box({ x: 60, y: 152, w: 170, h: 86, title: '任务用例', sub: '输入 · 初始状态\n成功规则', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[230, 195], [270, 195]] }));
  s.push(k.box({ x: 270, y: 152, w: 170, h: 86, title: '评测执行器', sub: '恢复初始状态\n再输入任务', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[440, 195], [480, 195]] }));
  s.push(k.box({ x: 480, y: 152, w: 170, h: 86, title: '被测 Agent', sub: '在隔离环境里跑', titleSize: 'label', tone: 'info', strong: true }));
  s.push(k.arrow({ points: [[650, 195], [720, 195]], both: true }));
  s.push(k.box({ x: 720, y: 152, w: 180, h: 86, title: '工具与环境', sub: '返回结果\n保存实际变化', titleSize: 'label', tone: 'default' }));
  // ② 取证
  s.push(k.panel({ x: 40, y: 282, w: 880, h: 130, label: '② 取证：由 Agent 之外的评测系统采集', tone: 'warn' }));
  s.push(k.arrow({ points: [[565, 238], [565, 326]], dashed: true, tone: 'warn' }));
  s.push(k.arrow({ points: [[810, 238], [810, 326]], dashed: true, tone: 'warn' }));
  s.push(k.box({ x: 480, y: 326, w: 170, h: 66, title: '执行轨迹', sub: '模型与工具交互', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 720, y: 326, w: 180, h: 66, title: '状态快照', sub: '读取环境终态', titleSize: 'label', tone: 'warn' }));
  // ③ 评分
  s.push(k.panel({ x: 40, y: 436, w: 880, h: 130, label: '③ 评分：按规则验收两类证据', tone: 'ok' }));
  s.push(k.box({ x: 60, y: 480, w: 170, h: 66, title: '成功规则', sub: '含隐藏验收条件', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[230, 513], [270, 513]] }));
  s.push(k.arrow({ points: [[565, 392], [565, 480]] }));
  s.push(k.arrow({ points: [[750, 392], [750, 420], [610, 420], [610, 480]] }));
  s.push(k.box({ x: 270, y: 480, w: 380, h: 66, title: '评分器', sub: '程序 / 模型 / 人工，本身也会出错', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[650, 513], [690, 513]], tone: 'ok' }));
  s.push(k.box({ x: 690, y: 480, w: 210, h: 66, title: '评测报告', sub: '分数 + 理由', titleSize: 'label', tone: 'ok', strong: true }));

  return k.figure({
    h: 690,
    title: '一次 Agent 评测：运行、取证、评分',
    subtitle: '「有没有做成」和「怎么做的」分开取证，再一起评分',
    body: s.join('') + k.note({ x: 40, y: 594, w: 880, h: 52, lead: '为什么要分开取证：', text: '同一句最终回复，可能对应完全不同的环境状态。' }),
  });
};
