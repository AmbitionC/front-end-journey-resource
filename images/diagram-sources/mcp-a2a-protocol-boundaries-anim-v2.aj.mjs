import still, { meta as base } from './mcp-a2a-protocol-boundaries-v3.aj.mjs';

export const meta = {
  name: 'mcp-a2a-protocol-boundaries-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'MCP 解决应用接入外部能力：Host 里的模型决定调哪个工具',
    '策略与授权层负责用户确认和权限',
    '每个 MCP Server 对应一个 MCP Client',
    'Client 连到文件系统、GitHub、数据库等 MCP Server',
    '旧版 2025-11-25 先初始化；2026-07-28 改为逐请求声明版本',
    'A2A 解决智能体之间委托任务：委托方先读 Agent Card 了解对方能力',
    'A 发送 Message；B 可以进入任务流程，内部仍可用 MCP 调工具',
    'B 可回 Task 及产物或直接回复 Message；A 仍需验证结果',
    '都支持 MCP 不等于能互通：协议版本、认证和业务语义都要核对',
  ],
  at: [1,1,1,2,3,3,4,4,4,4,4,4,5,5,6,6,6,7,8,7,8,9],
}));
