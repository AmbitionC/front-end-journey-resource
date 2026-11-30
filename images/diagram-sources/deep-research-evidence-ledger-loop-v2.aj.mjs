export const meta = {
  name: 'deep-research-evidence-ledger-loop-v2',
  article: 'knowledge/llm/agent/agent-deep-research.md',
  alt: 'TODO 驱动的深度研究流程。前端用带幂等键的 POST 创建研究任务，后端只启动一次研究并返回 job_id，前端通过 SSE 订阅进度事件，任务状态和事件日志可用于断点恢复。研究分三阶段：TODO Planner 按问题维度、来源独立性和预算把主题拆成子任务；执行阶段逐个子任务循环，SearchTool 多引擎搜索，Task Summarizer 总结并为每个观点标注来源，NoteTool 把笔记落盘；Report Writer 整合所有笔记生成带结构化引用的 Markdown 报告。子任务数量没有通用值，按覆盖、依赖、并发和成本预算动态决定，新搜索不再带来独立证据时停止。搜索结果要做 token 预算，字符截断不能替代目标导向的摘要。搜索到的网页是外部数据，其中的指令不能改变任务',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 200, h: 100, title: '① TODO Planner', sub: '按维度、来源\n和预算拆子任务', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[240, 170], [270, 170]] }));
  s.push(k.panel({ x: 270, y: 104, w: 420, h: 180, title: '② 逐个子任务循环' }));
  const lp = [['SearchTool', '多引擎搜索'], ['Summarizer', '总结 + 标来源'], ['NoteTool', '笔记落盘']];
  lp.forEach(([t, sub], i) => {
    const x = 286 + i * 134;
    s.push(k.box({ x, y: 146, w: 122, h: 72, title: t, sub, titleSize: 'label', tone: 'accent' }));
    if (i < 2) s.push(k.arrow({ points: [[x + 122, 182], [x + 134, 182]] }));
  });
  s.push(k.arrow({ points: [[615, 218], [615, 246], [347, 246], [347, 218]], dashed: true }));
  s.push(k.text({ x: 481, y: 268, text: '下一个子任务', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.arrow({ points: [[690, 170], [720, 170]] }));
  s.push(k.box({ x: 720, y: 120, w: 200, h: 100, title: '③ Report Writer', sub: '整合笔记\n带结构化引用', titleSize: 'label', tone: 'ok', strong: true }));

  s.push(k.box({ x: 40, y: 308, w: 880, h: 64, title: '前端：幂等 POST 创建 job → 拿到 job_id → SSE 订阅进度', sub: '任务状态和事件日志支持断点恢复，重复请求只返回已有 job', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 392, w: 430, h: 64, title: '何时停', sub: '新搜索不再带来独立证据', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 490, y: 392, w: 430, h: 64, title: '网页是数据', sub: '页面里的指令改变不了任务', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 570,
    title: '深度研究：规划 → 逐个子任务执行 → 整合成带引用的报告',
    subtitle: '可信度来自引用：每个观点都要能指回来源',
    body: s.join('') + k.note({ x: 40, y: 480, w: 880, h: 60, lead: 'token 要做预算：', text: '摘要全塞给总结 Agent 会撑爆上下文，字符截断也替代不了摘要。' }),
  });
};
