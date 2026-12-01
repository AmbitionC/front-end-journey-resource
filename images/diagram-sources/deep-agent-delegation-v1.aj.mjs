export const meta = {
  name: 'deep-agent-delegation-v1',
  article: 'knowledge/llm/agent/agent-subagents.md',
  alt: '子代理委派与结果归并：主 Agent 保留目标与任务所有权，把限定子任务、必要材料和最小工具交给两个子代理；子代理在各自上下文里执行，长材料和产物写入约定了路径、所有者和版本的共享文件；主 Agent 按产物引用核验并归并后交付用户',
};
export default (k) => k.figure({
  h: 680,
  title: '委派出去的是子任务，不是责任',
  subtitle: '以 Deep Agents 为例；计划列表跟踪进度，不是授权机制',
  body: [
    k.box({ x: 280, y: 120, w: 400, h: 80, title: '主 Agent', sub: '保留目标与任务所有权', tone: 'accent' }),
    k.arrow({ points: [[400, 200], [400, 234], [250, 234], [250, 270]], tone: 'accent', label: '委派', labelAt: [325, 224] }),
    k.arrow({ points: [[560, 200], [560, 234], [710, 234], [710, 270]], tone: 'accent', label: '委派', labelAt: [635, 224] }),
    k.box({ x: 100, y: 270, w: 300, h: 84, title: '子代理 A', sub: '限定子任务 + 必要材料 + 最小工具', tone: 'info' }),
    k.box({ x: 560, y: 270, w: 300, h: 84, title: '子代理 B', sub: '独立上下文，看不到完整对话', tone: 'info' }),
    k.arrow({ points: [[250, 354], [250, 432], [300, 432]], dashed: true, label: '写产物', labelAt: [238, 396], labelAnchor: 'end' }),
    k.arrow({ points: [[710, 354], [710, 432], [660, 432]], dashed: true, label: '写产物', labelAt: [722, 396], labelAnchor: 'start' }),
    k.box({ x: 300, y: 396, w: 360, h: 72, title: '共享文件', sub: '约定路径、所有者、版本', tone: 'muted' }),
    k.arrow({ points: [[480, 468], [480, 510]], label: '按产物引用取回', labelAt: [492, 494], labelAnchor: 'start' }),
    k.box({ x: 280, y: 510, w: 400, h: 72, title: '主 Agent 核验、归并、交付', tone: 'ok' }),
    k.note({ x: 40, y: 606, w: 880, h: 52, lead: '先画主任务和归并点：', text: '再补失败、取消、超时和预算；强依赖或很小的任务不值得拆。' }),
  ].join(''),
});
