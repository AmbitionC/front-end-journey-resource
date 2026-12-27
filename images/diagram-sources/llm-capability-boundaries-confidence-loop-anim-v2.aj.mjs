import still, { meta as base } from './llm-capability-boundaries-confidence-loop-v2.aj.mjs';

export const meta = {
  name: 'llm-capability-boundaries-confidence-loop-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '输入是提示词加上下文',
    '模型给出下一个 token 的相对倾向：概率高只说明当前上下文下更偏向它，不说明事实正确',
    '逐步按解码策略选择 token，生成答案',
    '证据覆盖所问且适用范围核验后，才可采用',
    '没有依据的断言要当成待核验，而不是事实',
    '可靠性闭环第一步：检索证据，看答案有没有出处',
    '工具核验：计算、查询、运行代码，能验就验',
    '校准：在留出样本上对照自报把握程度与实际准确率',
    '高风险结论交给人工复核',
    '修正后重新生成；证据不够就不输出',
  ],
  at: [1,2,2,3,4,5,2,3,4,5,6,6,7,8,9,6,7,8,9,10,0],
}));
