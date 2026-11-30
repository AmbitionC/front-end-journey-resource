export const meta = {
  name: 'agent-prompt-regression-change-matrix-v2',
  article: 'knowledge/llm/production/agent-prompt-regression.md',
  alt: 'Agent 回归测试的变化矩阵。五个变化轴：Prompt、模型（不可变版本、参数、路由、降级链，别名更新也算发布）、工具（名称、描述、Schema、错误语义）、策略（权限、审批、过滤、预算）、数据（索引、文档版本、记忆，用快照）。每个候选生成版本清单。测试集分四层：稳定基线、边界案例、安全案例、工具案例。排查时先单轴替换、其他固定；发布候选还要跑完整组合，因为轴之间有交互。基线和候选用同一个 Harness：同样的任务顺序、夹具、工具替身、超时、预算、缓存、重试、评分器和运行次数，交错运行避免时间段混杂。断言不只看最终文本，还看状态后置条件、工具选择与参数、授权、引用、延迟、成本和安全规则。差异报告给出绝对值、变化、样本量和不确定性，多次运行看分布',
};

export default (k) => {
  const s = [];
  const axes = [['Prompt', '指令 · 示例 · 渲染'], ['模型', '版本 · 参数 · 路由'], ['工具', '描述 · Schema'], ['策略', '权限 · 审批 · 预算'], ['数据', '索引 · 文档 · 记忆']];
  axes.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 178, y: 120, w: 166, h: 64, title: t, sub, titleSize: 'label', tone: 'info' })));
  s.push(k.text({ x: 480, y: 208, text: '每个候选生成版本清单；模型别名自动更新也算一次发布', size: 'label', anchor: 'middle', tone: 'warn' }));

  s.push(k.box({ x: 40, y: 232, w: 420, h: 96, title: '① 单轴排查', sub: '只换一个轴，其他全部固定\n知道是谁带来的变化', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 500, y: 232, w: 420, h: 96, title: '② 完整组合', sub: '发布候选按真实组合再跑一遍\n轴之间有交互', titleSize: 'body', tone: 'accent' }));
  s.push(k.arrow({ points: [[460, 280], [500, 280]] }));

  s.push(k.box({ x: 40, y: 352, w: 420, h: 96, title: '同一个 Harness', sub: '任务顺序 · 夹具 · 工具替身 · 超时\n缓存 · 重试 · 评分器 · 运行次数', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 500, y: 352, w: 420, h: 96, title: '差异报告', sub: '成功 · 状态 · 工具参数 · 授权 · 成本\n绝对值 + 变化 + 样本量 + 不确定性', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[460, 400], [500, 400]] }));

  return k.figure({
    h: 570,
    title: 'Prompt 回归：五个轴一起变，就说不清是谁的功劳',
    subtitle: '测试集分四层：稳定基线 · 边界 · 安全 · 工具',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 60, lead: '处理随机性：', text: '多跑几次看分布；均值变好但方差变大，长尾体验可能更差。' }),
  });
};
