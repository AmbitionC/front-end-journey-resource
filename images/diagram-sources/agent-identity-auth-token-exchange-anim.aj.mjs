import still, { meta as base } from './agent-identity-auth-token-exchange-v3.aj.mjs';

export const meta = {
  name: 'agent-identity-auth-token-exchange-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '① 用户提出目标（subject），交给 Agent 工作负载（actor），模型本身不碰 token',
    '② Agent 拿自己的短期凭证，向授权服务器发交换请求',
    '③ 授权服务器查授权和风险后，签发短期委托 token：sub、act、aud、scope、exp',
    '④ Agent 带这张 token 调用目标服务',
    '⑤ 目标服务按顺序检查：签名 → aud 和过期 → scope → sub+act 对资源的权限 → 高风险要 step-up',
    '委托不是模拟：审计同时记 subject 和 actor，子 Agent 换更窄的 token',
  ],
  at: [1,1,2,4,1,1,2,2,3,3,4,0,4,3,3,3,3,3,3,3,3,3,3,3,5,5,5,5,5,5,6],
}));
