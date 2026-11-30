import still, { meta as base } from './mcp-a2a-protocol-boundaries-v2.aj.mjs';

export const meta = {
  name: 'mcp-a2a-protocol-boundaries-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'MCP 解决应用接入外部能力：Host 里的模型决定调哪个工具',
    '策略与授权层负责用户确认和权限',
    '每个 MCP Server 对应一个 MCP Client',
    'Client 连到文件系统、GitHub、数据库等 MCP Server',
    '连接流程：initialize 协商 → initialized 通知 → tools/list → tools/call',
    'A2A 解决智能体之间委托任务：委托方先读 Agent Card 了解对方能力',
    '智能体 A 把 Task 交给远程智能体 B，B 内部可以再用 MCP 调工具',
    'B 交回 Artifact，委托方仍要校验结果、超时与取消',
    '都支持 MCP 不等于能互通：协议版本、认证和业务语义都要核对',
  ],
  at: [1,1,1,2,3,3,4,4,4,4,4,4,5,6,6,6,7,8,7,8,9],
}));
