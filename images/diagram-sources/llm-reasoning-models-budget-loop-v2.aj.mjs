export const meta = {
  name: 'llm-reasoning-models-budget-loop-v2',
  article: 'knowledge/llm/basics/llm-reasoning-models.md',
  alt: '推理模型把额外的测试时计算花在五个地方：长轨迹，让单次生成有空间分解问题和回溯；并行采样，生成多个候选再投票或挑选；搜索，在中间步骤分支，保留更有希望的路径；验证器，用规则、测试、另一个模型或工具检查候选；修订，根据失败信号重新规划或局部修复。生成、验证、修订形成循环，直到通过验证或预算用完。额外预算通常会增加 token、资源和费用，墙钟延迟还取决于并行度和验证方式，收益需要实测。适合多步数学、算法、代码调试、有测试或工具可验证的任务；不适合简单改写、分类抽取、低延迟补全，以及主要取决于缺失或最新外部事实的问题。推理文本本身不是可靠证据',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 150, h: 76, title: '问题', titleSize: 'body', tone: 'muted', strong: true }));
  s.push(k.arrow({ points: [[190, 188], [230, 188]] }));
  s.push(k.box({ x: 230, y: 130, w: 200, h: 116, title: '生成候选', sub: '长轨迹：分解、回溯\n并行采样多个候选\n搜索：保留好分支', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[430, 188], [470, 188]] }));
  s.push(k.box({ x: 470, y: 130, w: 200, h: 116, title: '验证', sub: '规则 · 测试\n另一个模型 · 工具', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[670, 188], [710, 188]], tone: 'ok', label: '通过', labelAt: [690, 180] }));
  s.push(k.box({ x: 710, y: 150, w: 210, h: 76, title: '答案', titleSize: 'body', tone: 'ok' }));
  s.push(k.arrow({ points: [[570, 246], [570, 290]], tone: 'bad', label: '没通过', labelAt: [580, 274], labelAnchor: 'start' }));
  s.push(k.box({ x: 470, y: 290, w: 200, h: 70, title: '修订', sub: '按失败信号重新规划', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[470, 325], [330, 325], [330, 246]] }));
  s.push(k.text({ x: 40, y: 316, text: '循环到通过验证，', size: 'note', tone: 'sec' }));
  s.push(k.text({ x: 40, y: 340, text: '或测试时预算用完', size: 'note', tone: 'sec' }));

  s.push(k.box({ x: 40, y: 392, w: 430, h: 92, title: '值得花预算', sub: '多步数学、算法、代码调试\n有测试或工具可以验证的任务', titleSize: 'body', tone: 'ok' }));
  s.push(k.box({ x: 490, y: 392, w: 430, h: 92, title: '不值得', sub: '简单改写、分类抽取、低延迟补全\n答案取决于缺失或最新外部事实', titleSize: 'body', tone: 'bad' }));

  return k.figure({
    h: 600,
    title: '推理模型：把预算花在生成、验证、修订上',
    subtitle: '多花的 token 不一定换来更好的答案，收益要按任务难度实测',
    body: s.join('') + k.note({ x: 40, y: 508, w: 880, h: 64, lead: '成本跟着涨：', text: 'token 和费用通常增加；墙钟延迟还看并行度和验证方式。推理文本本身不是可靠证据。' }),
  });
};
