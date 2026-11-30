import still, { meta as base } from './agent-test-pyramid-layer-routing-v2.aj.mjs';

export const meta = {
  name: 'agent-test-pyramid-layer-routing-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '从下往上问：不调模型和网络就能确定地证伪？放单元与契约层，毫秒级',
    '只涉及一个外部工具的契约？放工具集成层，注入 429、超时、旧 Schema',
    '要完整循环和世界状态、不要生产设施？放场景层，断言状态和工具轨迹',
    '只有跨组件部署、身份、队列才能验证？才放端到端，数量要少',
    '每层都可能需要评估：确定性规则、模型评分器、人工评审，评分器也要校准',
  ],
  at: [1,4,4,4,3,3,3,2,2,2,1,1,1,5],
}));
