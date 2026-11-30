import still, { meta as base } from './llm-training-lifecycle-v2.aj.mjs';

export const meta = {
  name: 'llm-training-lifecycle-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '先定目标和数据契约：要什么能力、数据从哪来、哪些不能用',
    '清洗去重：过滤低质、有害和重复内容',
    '训练 Tokenizer，决定文本怎么切成 token',
    '预训练：在海量文本上学下一个 token，得到基础能力',
    '预训练评估：看能力、看数据有没有污染测试集',
    '评估发现问题就回流，调数据配比和清洗规则',
    'SFT 监督微调：用示范数据教会按指令回答',
    '偏好优化：用偏好数据让回答更有用、更安全',
    '安全评估与门禁：不过关不发布',
    '部署上线并持续监控',
    '线上和安全问题回流：补数据、改后训练，或先修检索这类更便宜的环节',
  ],
  at: [1,2,3,4,5,7,8,9,10,2,3,4,5,8,9,10,7,6,11,11,0],
}));
