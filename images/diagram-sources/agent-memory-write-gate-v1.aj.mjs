export const meta = {
  name: 'agent-memory-write-gate-v1',
  article: 'knowledge/llm/agent/agent-memory-architecture.md',
  alt: 'Agent 记忆的写入与召回：对话和工具结果先过写入门，检查同意、来源、冲突和置信度，通过的分别进入会话状态与检查点、长期事实、原始证据三类存储；冲突或低置信内容进入隔离区，不自动用于回答，复核通过也要重走写入门；召回时相似度检索只给候选，还要经过授权、冲突和时效检查并带来源进入上下文',
};
const RC = [60, 280, 500, 720];
export default (k) => k.figure({
  h: 640,
  title: '记忆：写入要过门，召回只给候选',
  subtitle: '会话状态、长期事实与原始证据分开存、分开治理',
  body: [
    k.box({ x: 60, y: 150, w: 200, h: 80, title: '对话与工具结果', tone: 'muted' }),
    k.arrow({ points: [[260, 190], [320, 190]] }),
    k.box({ x: 320, y: 130, w: 220, h: 120, title: '写入门', sub: '用户同意？来源？\n冲突？置信度？', tone: 'accent' }),
    k.arrow({ points: [[540, 190], [580, 190]], head: false }),
    k.arrow({ points: [[580, 142], [580, 286]], head: false }),
    ...[142, 214, 286].map((y) => k.arrow({ points: [[580, y], [620, y]] })),
    k.box({ x: 620, y: 112, w: 280, h: 60, title: '会话状态与检查点', tone: 'info' }),
    k.box({ x: 620, y: 184, w: 280, h: 60, title: '长期事实与偏好', tone: 'info' }),
    k.box({ x: 620, y: 256, w: 280, h: 60, title: '原始证据', tone: 'info' }),
    k.arrow({ points: [[430, 250], [430, 296]], tone: 'bad', dashed: true }),
    k.box({ x: 300, y: 296, w: 260, h: 84, title: '隔离区', sub: '不自动用于回答\n复核后也要重走写入门', tone: 'bad' }),
    k.arrow({ points: [[760, 316], [760, 406], [390, 406], [390, 430]], label: '相似度只给候选', labelAt: [660, 396] }),
    k.box({ x: RC[0], y: 430, w: 190, h: 72, title: '当前任务', tone: 'muted' }),
    k.box({ x: RC[1], y: 430, w: 190, h: 72, title: '检索候选', tone: 'info' }),
    k.box({ x: RC[2], y: 430, w: 190, h: 72, title: '授权、冲突、时效', tone: 'warn' }),
    k.box({ x: RC[3], y: 430, w: 180, h: 72, title: '带来源进上下文', tone: 'ok' }),
    k.arrow({ points: [[250, 466], [280, 466]] }),
    k.arrow({ points: [[470, 466], [500, 466]] }),
    k.arrow({ points: [[690, 466], [720, 466]] }),
    k.note({ x: 40, y: 540, w: 880, h: 64, lead: '「本次用英文」只属于这个线程：', text: '「以后都用英文」要用户明确同意才写进长期事实。' }),
  ].join(''),
});
