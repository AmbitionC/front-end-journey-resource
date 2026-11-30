import still, { meta as base } from './aigc-frontend-gate-six-scenarios-v4.aj.mjs';

export const meta = {
  name: 'aigc-frontend-gate-six-scenarios-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '先问第一件事：输入是不是非结构化，规则写起来成本高',
    '第二：输出允许概率性，而且能被验证',
    '第三：错误能被发现、纠正或回退',
    '任一不满足就交给确定性代码，付款、删除、法律承诺不交给模型',
    '三问都满足再看场景：对话问答与检索（流畅不等于事实）、内容生成与编辑（版权和品牌）',
    '结构化工作流（结构对不等于字段对）、多模态理解（小字丢失、隐私）',
    '实时语音与翻译（端到端延迟）、工具与自动化（越权、不可逆）',
  ],
  at: [1,2,3,4,5,5,5,5,5,6,6,6,6,7,7,7,7],
}));
