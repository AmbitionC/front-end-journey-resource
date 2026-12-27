import still, { meta as base } from './agent-secrets-management-runtime-lifecycle-v3.aj.mjs';

export const meta = {
  name: 'agent-secrets-management-runtime-lifecycle-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Agent 规划层只看到「已授权能力」，看不到秘密值',
    '安全 SDK 在真正发请求时才取 token，只发给绑定的 audience',
    '本例支持短期签发：签发方认证工作负载身份，再签发短期凭证',
    '目标服务只收发给自己的 token（audience 校验）',
    '秘密值永远不出现在 Prompt、工具参数和结果、日志、Trace、错误信息里',
    '生命周期：随机生成，加密托管',
    '短期签发，TLS 拉取，用完即清',
    '轮换发新版本，撤销让旧的失效，销毁清除材料',
    'Audit 贯穿全程：记谁读了哪个秘密 ID 和版本、目的、受众，不记值',
    '三者别混：Rotate 例行轮换可短暂并存，Revoke 让旧凭证失效，Destroy 清除可恢复副本',
  ],
  at: [1,1,2,2,3,3,4,4,5,6,6,6,6,7,7,7,7,7,7,8,8,8,8,8,8,9,10],
}));
