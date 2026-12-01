export const meta = {
  name: 'text-classification-encoders-v1',
  article: 'knowledge/data/analysis/text-classification-model-selection.md',
  alt: '同一段文本可以接三种候选编码器：FastText 把词与 n-gram 向量求平均，TextCNN 用局部卷积加最大池化，TinyBERT 用蒸馏后的小 Transformer；三者都接任务分类头，单标签用 Softmax，多标签每类独立 Sigmoid；BERT 教师只在训练时参与蒸馏，推理一般只跑学生',
};
const ROWS = [
  ['FastText', '词与 n-gram 向量求平均', '最快', '不看词序'],
  ['TextCNN', '局部卷积 + 最大池化', '中等', '抓局部短语'],
  ['TinyBERT', '蒸馏后的小 Transformer', '最贵', '理解上下文'],
];
const Y = [130, 240, 350];
export default (k) => k.figure({
  h: 600,
  title: '文本分类：三种编码器，接同一个分类头',
  subtitle: '三路是候选选型，不是要同时上线三个模型',
  body: [
    k.box({ x: 40, y: 236, w: 130, h: 72, title: '同一段文本', tone: 'muted' }),
    k.arrow({ points: [[170, 272], [188, 272]], head: false }),
    k.arrow({ points: [[188, 162], [188, 382]], head: false }),
    ...ROWS.map(([t, s, c, c2], i) => [
      k.arrow({ points: [[188, Y[i] + 32], [210, Y[i] + 32]] }),
      k.box({ x: 210, y: Y[i], w: 230, h: 64, title: t, sub: s, tone: 'info' }),
      k.arrow({ points: [[440, Y[i] + 32], [470, Y[i] + 32]] }),
      k.box({ x: 470, y: Y[i], w: 200, h: 64, title: c, sub: c2, tone: 'muted' }),
      k.arrow({ points: [[670, Y[i] + 32], [700, Y[i] + 32]] }),
    ].join('')),
    k.box({ x: 700, y: 130, w: 200, h: 284, title: '任务分类头', sub: '单标签：Softmax\n多标签：每类独立\nSigmoid', tone: 'accent' }),
    k.box({ x: 210, y: 450, w: 460, h: 56, title: 'BERT 教师：只在训练时蒸馏，推理一般不跑', tone: 'muted', dashed: true }),
    k.arrow({ points: [[325, 450], [325, 414]], dashed: true }),
    k.note({ x: 40, y: 530, w: 880, h: 44, lead: '选型要实测：', text: '论文里的速度和效果来自特定实验，换成自己的长度、硬件和批次再量。' }),
  ].join(''),
});
