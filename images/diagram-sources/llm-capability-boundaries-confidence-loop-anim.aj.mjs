import still, { meta as base } from './llm-capability-boundaries-confidence-loop-v1.aj.mjs';

export const meta = {
  name: 'llm-capability-boundaries-confidence-loop-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '输入是提示词加上下文',
    '模型给出下一个 token 的相对倾向：概率高只说明常见，不说明正确',
    '按倾向一个个采样，生成答案',
    '有证据支撑的部分可以直接用',
    '没有依据的断言要当成待核验，而不是事实',
    '可靠性闭环第一步：检索证据，看答案有没有出处',
    '工具核验：计算、查询、运行代码，能验就验',
    '校准：让输出的把握程度和真实准确率对得上',
    '高风险结论交给人工复核',
    '修正后重新生成；证据不够就不输出',
  ],
  at: [1,2,2,3,4,5,2,3,4,5,6,6,7,8,9,6,7,8,9,10,0],
}));
