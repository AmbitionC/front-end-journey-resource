import still, { meta as base } from './llm-vision-app-two-pipelines-v2.aj.mjs';

export const meta = {
  name: 'llm-vision-app-two-pipelines-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '理解管线：先授权和解码，处理旋转、色彩空间和异常尺寸',
    '按任务决定要不要裁剪或切片、用高分辨率',
    '视觉请求输出结构化结果和不确定项',
    '两层校验：Schema 合法，再看业务证据',
    '按风险分流到接受或人工；模型自报的置信度不是概率',
    '被拒原因、人工修改、线上投诉都回流到评测集',
    '生成管线：从 brief 写出规范化、版本化的提示规格',
    '生成多个候选，存进自有存储',
    '候选门禁：安全、文字 OCR、主体不变量、品牌',
    '批准并交付，附模型、参数和审批的来源记录',
    '理解模型能帮查候选，但不当唯一裁判',
  ],
  at: [1,1,2,2,3,3,4,4,5,5,6,6,6,7,7,7,7,8,8,9,9,10,10,11,5],
}));
