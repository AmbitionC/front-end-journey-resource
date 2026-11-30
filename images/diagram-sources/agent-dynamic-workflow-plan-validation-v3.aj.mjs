export const meta = {
  name: 'agent-dynamic-workflow-plan-validation-v3',
  article: 'knowledge/llm/agent/agent-dynamic-workflow.md',
  alt: '动态工作流的计划验证。模型生成的 DAG 只是候选计划，用稳定 schema 表达，节点只引用 capability ID，不带任意代码、URL 或 shell。候选计划依次过五道检查：JSON Schema 结构；DAG 结构（ID 唯一、边端点存在、无环、fan-out 和深度上限）；语义（上游输出能否满足下游输入）；授权（主体和租户来自可信会话，按节点算资源范围，检查敏感数据组合流向）；预算（token、工具次数、时间、并发，fan-out 按条数乘单条算）。失败返回机器可读诊断，模型在有限次数内修复出新候选，并记下父计划 ID。通过后固化为不可变的可执行计划，审批绑定计划摘要、验证器版本和能力版本，任何改动都产生新摘要、需要重新验证。运行中条件变化时 worker 不能临时插节点，只能发出需要重规划的信号，回到验证栅栏',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 170, h: 110, title: '候选 DAG', sub: '模型生成\n只引用能力 ID', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[210, 205], [240, 205]] }));
  s.push(k.panel({ x: 240, y: 112, w: 470, h: 196, title: '验证栅栏：之前没有执行路径' }));
  const g = [['Schema', '结构'], ['DAG', '无环\n限扇出'], ['语义', '输入输出'], ['授权', '组合流向'], ['预算', '条数\n× 单条']];
  g.forEach(([t, sub], i) => s.push(k.box({ x: 256 + i * 90, y: 160, w: 82, h: 92, title: t, sub, titleSize: 'label', tone: i === 3 ? 'warn' : 'info' })));
  s.push(k.arrow({ points: [[710, 205], [740, 205]], tone: 'ok' }));
  s.push(k.box({ x: 740, y: 150, w: 180, h: 110, title: '不可变计划', sub: '审批绑定计划摘要\n改一处就要重验', titleSize: 'body', tone: 'ok', strong: true }));

  s.push(k.box({ x: 240, y: 340, w: 300, h: 76, title: '失败：返回结构化诊断', sub: '有限次修复，记下父计划 ID', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[475, 308], [475, 340]], tone: 'bad' }));
  s.push(k.arrow({ points: [[240, 378], [125, 378], [125, 260]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 580, y: 340, w: 340, h: 76, title: '运行中条件变了', sub: 'worker 不能插节点，只能请求重规划', titleSize: 'label', tone: 'warn' }));
  s.push(k.arrow({ points: [[830, 260], [830, 340]], dashed: true }));
  s.push(k.arrow({ points: [[580, 400], [560, 400], [560, 290]], tone: 'warn', dashed: true }));

  return k.figure({
    h: 540,
    title: '动态工作流：模型出计划，验证器决定能不能跑',
    subtitle: '把 DAG 当不可信的版本化数据，而不是可执行文本',
    body: s.join('') + k.note({ x: 40, y: 442, w: 880, h: 64, lead: 'Schema 通过不等于安全：', text: '它管不到权限，也看不出两个节点组合后敏感数据流向了哪里。' }),
  });
};
