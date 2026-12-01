import still, { meta as base } from './agent-benchmark-contract-report-v3.aj.mjs';

export const meta = {
  name: 'agent-benchmark-contract-report-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '怎么测，先写一份实验合同。任务集：目标、初始状态、工具权限、预算、成功条件',
    '数据集：来源、许可、去重、版本，开发、验证、保留测试分开',
    '防污染：测试题不能出现在训练或调参里',
    'Harness：固定夹具、模型参数和预算；基础设施失败不等于任务失败',
    'Scorer：先验后置条件和安全门禁，再看语义质量分',
    '怎么看结果：关键门禁独立，安全失败不能被质量分抵消',
    '按任务类型、难度、语言、风险分切片报告',
    '报告不确定性和版本：置信区间、失败频率，模型、Prompt、Harness、数据、价格都写全',
    '聚合陷阱：95 道简单题全过、5 个高风险任务全挂，总成功率 95% 仍不能上线',
  ],
  at: [1,1,2,3,3,4,5,6,6,6,7,7,8,8,8,8,9],
}));
