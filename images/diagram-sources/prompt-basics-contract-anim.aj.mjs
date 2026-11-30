import still, { meta as base } from './prompt-basics-contract-v4.aj.mjs';

export const meta = {
  name: 'prompt-basics-contract-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '① 目标：单一任务，写明验收标准；② 上下文：只给决策所需的事实',
    '③ 输入数据标为不可信，分隔符不是安全隔离；④ 约束要可观察，写明信息不足时怎么失败',
    '⑤ 输出合同用原生 schema，下游可以验证；⑥ 示例覆盖容易混淆的情况',
    '出错时先分类：任务理解错，查目标和术语；遗漏事实，查上下文是否被截断',
    '输出不可解析，查有没有用原生 schema；过度猜测，查是否定义了缺失值',
    '工具误用，查工具描述、权限和校验；某类输入退化，查测试集和示例分布',
    '真实样本 → 分类 → 只改一处 → 回归，连同模型版本、参数一起记录',
    '提示注入光靠分隔符挡不住，还要最小权限、服务器端鉴权和参数校验',
  ],
  at: [1,1,2,2,3,3,4,4,4,4,4,5,5,5,5,6,6,6,6,7,7,8],
}));
