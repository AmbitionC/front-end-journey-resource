import still, { meta as base } from './agent-deployment-bundle-rollout-v3.aj.mjs';

export const meta = {
  name: 'agent-deployment-bundle-rollout-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Versioned Bundle：模型、Prompt、工具 Schema、策略、索引打成一个版本，ID 写进每条 trace',
    '① 构建：固定依赖、镜像 digest、SBOM 和签名',
    '② 离线门：单元、安全、回归、任务评测和基线比；之后每一步都过门禁',
    '③ Shadow：脱敏真实请求，写工具只 dry-run',
    '④ Canary：小比例真实流量，按会话粘性路由',
    '⑤ 门槛在观察窗口内连续满足，才逐步放量到全量',
    '异常时先 Pause 停放量，再 Rollback 回旧 bundle 或 Forward fix',
    '长任务绑定 bundle：执行中途别换 Prompt 或工具策略',
  ],
  at: [1,2,2,3,3,4,4,5,5,6,6,3,3,7,7,8],
}));
