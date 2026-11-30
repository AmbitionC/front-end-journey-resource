import still, { meta as base } from './agent-learning-dependency-stages-v2.aj.mjs';

export const meta = {
  name: 'agent-learning-dependency-stages-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 基础：编程、网络、数据库，作品是一个增删改查的待办应用',
    '2 LLM：调用、提示、embedding，作品是本地文档问答',
    '3 工具与 RAG：函数调用、检索与重排，作品是带工具的 RAG 助手',
    '4 运行时：Agent 循环、记忆与恢复，作品是多轮 Agent',
    '5 评估安全：评测、观测、安全与合规，作品要可观测、有护栏',
    '6 生产项目：部署、CI/CD、成本与监控，交出上线的 Agent 项目',
    '权限、工具副作用、失败边界从第一次工具练习就开始，一直贯穿',
    '先补任务需要的依赖，不要从某个流行框架倒推全部能力',
  ],
  at: [1,2,1,1,2,3,2,2,3,4,3,3,4,5,4,4,5,6,5,5,6,6,6,7,8,8],
}));
