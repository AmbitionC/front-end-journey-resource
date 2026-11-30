import still, { meta as base } from './agent-guardrails-five-boundaries-v2.aj.mjs';

export const meta = {
  name: 'agent-guardrails-five-boundaries-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 输入：查长度、编码、文件类型和 schema，网页、邮件、文档标成 untrusted',
    '2 模型决策：模型只提 action proposal，受信任的 orchestrator 校验后才执行',
    '3 工具调用：allowlist → 参数 schema → 授权 → 审批 → 预算 → 幂等键 → 沙箱',
    '4 工具结果同样不可信：不拼回 system prompt，写入成功要回读',
    '5 最终输出：查泄密、个人信息、越权和引用证据，被拦时给安全替代',
    'Guardrail、权限模型、沙箱、人工审批四者互补，谁也替不了谁',
    '观测覆盖全链路：每个 guardrail 返回 pass / block / review 和规则 ID',
    'Block 在副作用发生前阻断；Alert 只负责发现和响应',
  ],
  at: [0,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,6,6,7,8],
}));
