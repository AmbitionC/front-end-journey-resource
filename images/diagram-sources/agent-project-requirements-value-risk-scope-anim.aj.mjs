import still, { meta as base } from './agent-project-requirements-value-risk-scope-v2.aj.mjs';

export const meta = {
  name: 'agent-project-requirements-value-risk-scope-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '工作流痛点：哪里耗时、重复、易出错',
    '谁在用：谁痛、谁用、谁拍板',
    '现状基线：现在几步、多久、多少钱',
    '可衡量价值：省时、降本还是质量提升',
    '数据与权限：数据从哪来，工具能不能调',
    '风险：出错代价、隐私与合规',
    '六件事摸清后，收敛成第一版：最小闭环加验收标准',
    '第一版做：一段可观察的流程，数据权限已确认，成功标准能量化',
    '明确先不做：数据或权限没落实、出错代价太高、成功标准说不清',
    '能力清单替代不了结果标准：「支持 20 个工具」说明不了用户的事变好没有',
  ],
  at: [1,2,3,4,5,6,7,7,8,9,8,9,10],
}));
