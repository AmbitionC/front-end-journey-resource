import still, { meta as base } from './rag-evaluation-diagnostic-loop-v3.aj.mjs';

export const meta = {
  name: 'rag-evaluation-diagnostic-loop-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '评测集分三份：开发集调参，冻结回归集比基线，holdout 只做最终结论',
    '检索层：证据进来了吗？看 Recall@K、Precision@K、MRR、nDCG',
    '生成层：答案忠于证据吗？看忠实度和相关性，Judge 加人工抽查',
    '端到端：任务完成了吗？看成功率、P95 延迟和单次成本',
    '三层结果汇到错误切片：按问题类型、来源和失败层分组',
    '每次只改一个主要变量：切块、召回、重排或 Prompt',
    '人工复核校准 LLM Judge，抽查有争议的样本',
    '在冻结回归集上和基线对比，确认改进没有带来新退化',
    '新发现的失败样本加回评测集，进入下一轮',
  ],
  at: [1,2,2,4,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,8,8,9,7,7,0],
}));
