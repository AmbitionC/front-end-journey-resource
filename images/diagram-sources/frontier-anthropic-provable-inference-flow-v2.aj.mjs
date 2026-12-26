export const meta = {
  name: 'frontier-anthropic-provable-inference-flow-v2',
  article: 'knowledge/frontier/frontier-anthropic-provable-inference.md',
  alt: "FlashProve 11 月原型：验证者认可模型权重承诺，取得输入、回答与证明；可在回答后批量生成证明；CPU 检查的是受检位置是否符合承诺绑定的整数权重及约定贪心计算，单线程查验约 21 秒，不含等待证明。通过不保证未查位置、真实生成路线或答案事实正确。",
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 400, h: 300, label: '证明方', tone: 'accent' }));
  s.push(k.panel({ x: 520, y: 130, w: 400, h: 300, label: '验证者（CPU）', tone: 'info' }));
  s.push(k.box({ x: 70, y: 170, w: 340, h: 76, title: '① 公开权重承诺', sub: '绑定权重，证明不额外透露内容', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[410, 208], [550, 208]], tone: 'accent', dashed: true }));
  s.push(k.box({ x: 550, y: 170, w: 340, h: 76, title: '核对信任的公开承诺', sub: '先认准约定模型、计算版本', titleSize: 'body', tone: 'muted' }));
  s.push(k.box({ x: 550, y: 270, w: 340, h: 60, title: '取得输入与回答', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[550, 300], [410, 300]] }));
  s.push(k.box({ x: 70, y: 270, w: 340, h: 130, title: '② 按需生成证明', sub: '可在回答后批量生成\n证明指定位置的整数贪心计算', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[410, 370], [550, 370]], tone: 'accent' }));
  s.push(k.box({ x: 550, y: 340, w: 340, h: 60, title: '③ CPU 查验（单线程约21秒）', titleSize: 'body', tone: 'info', strong: true }));
  s.push(k.box({ x: 40, y: 456, w: 430, h: 64, title: '验证通过', sub: '受检位置与约定计算一致', titleSize: 'body', tone: 'ok' }));
  s.push(k.box({ x: 490, y: 456, w: 430, h: 64, title: '验证不通过', sub: '受检证明不成立', titleSize: 'body', tone: 'bad' }));
  return k.figure({
    h: 640,
    title: '可证明推理：核对被检查的位置',
    subtitle: '11 月原型，证明权重承诺与计算一致，不证明真实生成史或文本真伪。',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 60, lead: '代价在服务方：', text: '本实验约70–95倍为预填充GPU时间对比；查验不包含等待证明。' }),
  });
};
