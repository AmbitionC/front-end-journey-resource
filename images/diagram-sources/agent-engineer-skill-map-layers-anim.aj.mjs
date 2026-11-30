import still, { meta as base } from './agent-engineer-skill-map-layers-v2.aj.mjs';

export const meta = {
  name: 'agent-engineer-skill-map-layers-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'L1 大模型基础：Transformer、Token、推理参数、模型选型',
    'L2 Prompt 与上下文工程、L3 RAG 与数据管道，两条并行往上',
    'L4 Agent 范式与核心能力：ReAct、记忆、规划、工具调用',
    'L5 框架与工具链：LangChain-JS、Vercel AI SDK、MCP',
    'L6 评估与调试：Tracing、评估框架、调试技巧',
    'L7 工程化与部署：容错、监控、成本控制',
    '怎么用：不是打勾清单，找出最薄弱的一层有针对性地补',
    '按产出分级：看做出了什么，不看会几个工具品牌',
    '对照 SFIA 四个维度：自主性、复杂度、影响、责任',
  ],
  at: [6,5,4,3,2,2,1,4,5,6,3,3,2,2,7,7,8,9],
}));
