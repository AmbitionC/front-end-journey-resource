export const meta = {
  name: 'agent-ontology-layers-v1',
  article: 'knowledge/llm/agent/agent-ontology-modeling.md',
  alt: '本体建模的四层边界：领域语义模型描述对象、关系和术语，不提供实际写入与权限；Action 合同声明输入、前置条件、权限、副作用、幂等和错误，不代表执行时的真实状态；MCP 适配负责发现与调用，不保证业务正确与授权；执行系统独立校验权限与业务状态后才真正写入',
};
const ROWS = [
  ['领域语义模型', '对象、关系、术语的含义', '不能提供：实际写入与权限', 'info'],
  ['Action 合同', '输入、前置条件、权限、副作用、幂等', '不能提供：执行时的真实状态', 'info'],
  ['MCP 适配', '发现能力、按 schema 调用', '不能提供：业务正确性与授权', 'info'],
  ['执行系统', '独立校验权限与业务状态，再写入', '最终裁决在这里', 'accent'],
];
export default (k) => k.figure({
  h: 600,
  title: '本体讲意思，Action 讲规矩，执行端说了算',
  subtitle: 'Action 是工程概念，不是 OWL 规定的执行原语；开放世界里「没记录」不等于「为假」',
  body: [
    ...ROWS.map(([t, s, r, tone], i) => [
      k.box({ x: 60, y: 120 + i * 96, w: 420, h: 72, title: t, sub: s, tone }),
      k.box({ x: 540, y: 120 + i * 96, w: 360, h: 72, title: r, tone: i === 3 ? 'ok' : 'muted', dashed: i !== 3 }),
      i < 3 ? k.arrow({ points: [[270, 192 + i * 96], [270, 216 + i * 96]] }) : '',
    ].join('')),
    k.note({ x: 40, y: 512, w: 880, h: 56, lead: '结构正确的 JSON 不自动拥有执行权：', text: '工具要缩窄意图，并让执行端检查条件。' }),
  ].join(''),
});
