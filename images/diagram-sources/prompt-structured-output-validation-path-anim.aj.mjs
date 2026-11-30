import still, { meta as base } from './prompt-structured-output-validation-path-v4.aj.mjs';

export const meta = {
  name: 'prompt-structured-output-validation-path-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '两种生成方式：只靠 Prompt / JSON mode，或原生 Structured Outputs 约束解码',
    '不管哪种，应用端照样要验。第一道：响应完整吗，有没有被截断',
    '第二道：能不能解析成 JSON',
    '第三道：Schema 校验，字段、类型、必填项对不对',
    '第四道：业务校验，金额范围、ID 是否存在这些 Schema 管不到',
    '四道都过才是可信对象',
    '任何一道失败都按状态分别处理，并记录错误类型、模型版本和原始响应',
  ],
  at: [1,1,2,2,2,3,4,5,6,3,4,5,6,7,7,7,7,7,7,7,7,0],
}));
