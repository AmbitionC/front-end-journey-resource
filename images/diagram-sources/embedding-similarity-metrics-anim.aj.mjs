import still, { meta as base } from './embedding-similarity-metrics-v5.aj.mjs';

export const meta = {
  name: 'embedding-similarity-metrics-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '三句话进同一个编码器：q 猫在休息、a 小猫在窗边睡觉、b 数据库索引优化',
    '编码器输出 d 维向量，这里压成 2 维示意',
    '在向量空间里，q 和 a 方向相近，b 离得远',
    '余弦相似度越大越近：q 与 a 是 0.96，q 与 b 是 -0.35',
    '点积也是越大越近，数值相同',
    '欧氏距离越小越近：0.28 对 1.64',
    '向量已 L2 归一化，所以点积等于余弦；没归一化时排序可能不同',
    '距离近不等于事实正确：编码器和输入约定要成对使用',
  ],
  at: [1,1,1,1,2,2,2,3,3,3,3,4,4,4,4,4,4,4,5,5,5,5,6,6,6,6,7,7,8],
}));
