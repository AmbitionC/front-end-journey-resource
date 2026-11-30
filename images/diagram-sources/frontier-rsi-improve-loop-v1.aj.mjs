export const meta = {
  name: 'frontier-rsi-improve-loop-v1',
  article: 'knowledge/frontier/frontier-rsi-self-improving-harness.md',
  alt: '现在的 RSI 怎么做：模型权重冻结，Agent 只改外面那层 Harness。改进是一个四步循环：从失败记录里诊断问题，生成代码补丁，过验证闸门（改过的代码确实跑到了、留出集上没有退步），通过才部署，一次只改一个模块。评分脚本放在 Agent 碰不到的只读存储里。论文实验里，不加约束地重写解决率 42.5%，每个任务用 451.6k token；按模块改、过闸门才合入解决率 40.0%，只用 46.7k token。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 诊断', '从失败记录找问题', 60, 140],
    ['② 提案', '生成代码补丁', 300, 140],
    ['③ 验证闸门', '留出集上不退步', 300, 290],
    ['④ 部署', '一次只改一个模块', 60, 290],
  ];
  steps.forEach(([t, sub, x, y], i) => {
    s.push(k.box({ x, y, w: 180, h: 68, title: t, titleSize: 'body', sub, tone: i === 2 ? 'accent' : 'muted', strong: i === 2 }));
  });
  s.push(k.arrow({ points: [[240, 174], [300, 174]], tone: 'accent' }));
  s.push(k.arrow({ points: [[390, 208], [390, 290]], tone: 'accent' }));
  s.push(k.arrow({ points: [[300, 324], [240, 324]], tone: 'accent' }));
  s.push(k.arrow({ points: [[150, 290], [150, 208]], tone: 'accent' }));
  s.push(k.text({ x: 270, y: 256, text: '改的是 Harness', size: 'label', tone: 'accent', anchor: 'middle', weight: 600 }));
  s.push(k.text({ x: 60, y: 400, text: '模型权重冻结 · 评分脚本放在 Agent 碰不到的地方', size: 'label', tone: 'sec' }));
  s.push(k.panel({ x: 520, y: 124, w: 400, h: 296, label: 'SWE-bench Lite 留出 40 题', tone: 'info' }));
  s.push(k.text({ x: 544, y: 192, text: '不加约束地重写', size: 'body', weight: 600, tone: 'warn' }));
  s.push(k.text({ x: 544, y: 224, text: '解决率 42.5%', size: 'label' }));
  s.push(k.text({ x: 544, y: 254, text: '每题 451.6k token', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 544, y: 316, text: '按模块改、过闸门才合入', size: 'body', weight: 600, tone: 'ok' }));
  s.push(k.text({ x: 544, y: 348, text: '解决率 40.0%', size: 'label' }));
  s.push(k.text({ x: 544, y: 378, text: '每题 46.7k token，约少 90%', size: 'label', tone: 'ok' }));
  return k.figure({
    h: 560,
    title: 'RSI：让 Agent 自己改自己外面那层',
    subtitle: '诊断、提案、验证、部署，过闸门才合入',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 64, lead: '要注意：', text: '留出题只有 40 道，差一两题说明不了什么；只测了一个基准和 Gemini 系列模型。' }),
  });
};
