import still, { meta as base } from './llm-model-selection-six-step-loop-v4.aj.mjs';

export const meta = {
  name: 'llm-model-selection-six-step-loop-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1. 先把需求写成可验收任务：输入、输出格式、失败条件和业务损失',
    '2. 硬约束先淘汰：合规、模态、上下文、API 能力、部署',
    '3. 短名单覆盖各档位：能力上界、主力、低成本，加异构降级候选',
    '4. 同一评测集离线比：质量、P95/P99 延迟、单次有效成功成本',
    '5. 设计路由、降级和回滚，保留上一版',
    '6. 固定快照灰度上线，记录实际模型标识',
    '模型、Prompt、工具 schema 任一变更，回到同一评测集重新比较',
  ],
  at: [1,2,2,3,3,4,4,5,5,6,6,7,7,4],
}));
