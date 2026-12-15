export const meta = {
  name: 'cnn-resnet-residual-block-v1',
  article: 'knowledge/llm/basics/cnn-resnet.md',
  alt: '输入特征 x 分为卷积变换分支 F(x) 和恒等旁路，两路形状一致后逐元素相加，再经 ReLU 输出；形状不一致时旁路也需要投影',
};

export default k => k.figure({
  h: 440,
  title: '残差块：学习修正量，再与旁路相加',
  subtitle: '以加法后使用 ReLU 的块为例；相加要求两路形状一致',
  body: [
    k.box({x: 40, y: 190, w: 140, h: 80, title: '输入 x', sub: '特征张量'}),
    k.box({x: 300, y: 170, w: 220, h: 120, title: '变换分支 F(x)', sub: '卷积与归一化等', tone: 'accent'}),
    k.sum({x: 650, y: 230}),
    k.box({x: 750, y: 190, w: 170, h: 80, title: 'ReLU → 输出', sub: '本图的块结构'}),
    k.arrow({points: [[180,230],[300,230]]}),
    k.arrow({points: [[520,230],[632,230]], tone: 'accent'}),
    k.arrow({points: [[668,230],[750,230]]}),
    k.arrow({points: [[230,230],[230,340],[650,340],[650,248]], tone: 'info'}),
    k.text({x: 380, y: 326, text: '恒等旁路 x', size: 'body', tone: 'info'}),
    k.text({x: 580, y: 185, text: '逐元素相加', size: 'label'}),
    k.note({x: 40, y: 380, w: 880, h: 42, text: '若空间或通道形状不同，旁路先投影为 P(x)，再与 F(x) 相加。'}),
  ].join(''),
});
