export const meta = {
  name: 'llm-model-compare-selection-v4',
  article: 'knowledge/llm/basics/llm-model-compare.md',
  alt: '模型选型四步。第一步按六个维度建候选表：任务质量、交互能力、延迟与吞吐、成本、合规与部署、运维稳定性。第二步从真实日志抽任务切片，开发集调提示、盲测集做最终比较，并固定提示模板、工具 schema、超时和重试。第三步同时测质量、延迟和成本：任务是否完成、结构能否解析、工具参数是否正确、TTFT 和 P95，以及完成一次有效任务的成本。第四步建路由与回归：低成本模型处理清晰的高频任务，强模型处理复杂和失败样本，主模型异常时切降级模型，锁定快照并在模型、提示或工具变更时重跑回归。比较的是具体版本，不是品牌排名',
};

export default (k) => {
  const s = [];
  const cols = [
    ['1 建候选表：六个维度', 'muted', ['任务质量', '交互能力', '延迟与吞吐', '成本', '合规与部署', '运维稳定性']],
    ['2 定好比较条件', 'info', ['真实日志抽切片', '开发集调提示', '盲测集做最终比较', '固定模板、schema\n超时和重试']],
    ['3 同时测三件事', 'accent', ['完成了吗\n结构能解析吗', '工具参数对不对', 'TTFT 与 P95', '一次有效任务\n的成本']],
    ['4 路由与回归', 'ok', ['低成本模型\n处理高频清晰任务', '强模型兜复杂\n和失败样本', '主模型异常\n切降级模型', '锁定快照\n变更就重跑回归']],
  ];
  const W = 205, G = 20, Y = 112, H = 380;
  cols.forEach(([label, tone, items], c) => {
    const x = 40 + c * (W + G);
    s.push(k.panel({ x, y: Y, w: W, h: H, label, tone }));
    const ih = items.length === 6 ? 44 : 66, gap = items.length === 6 ? 10 : 12;
    items.forEach((t, i) => s.push(k.box({ x: x + 14, y: Y + 48 + i * (ih + gap), w: W - 28, h: ih, title: t, titleSize: 'label', tone: c === 3 && i === 3 ? 'ok' : 'default' })));
    if (c < 3) s.push(k.arrow({ points: [[x + W, Y + H / 2], [x + W + G, Y + H / 2]] }));
  });

  return k.figure({
    h: 600,
    title: '模型选型：用同一套评测比具体版本',
    subtitle: '先按业务约束列候选，再在相同条件下同时测质量、延迟和成本，最后定路由和回归',
    body: s.join('') + k.note({ x: 40, y: 516, w: 880, h: 52, lead: '比的是版本，不是品牌：', text: '别名会指向新快照；「中文好」「代码强」不是永久标签，要用自己的数据测。' }),
  });
};
