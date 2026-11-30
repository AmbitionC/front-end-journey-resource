export const meta = {
  name: 'frontier-anthropic-provable-inference-flow-v1',
  article: 'knowledge/frontier/frontier-anthropic-provable-inference.md',
  alt: '可证明推理的流程：第一步，模型服务方给自己的模型权重做一次承诺并公开，相当于一枚封条，锁定了是哪一组权重但不透露内容；第二步，用户发来请求，服务方返回回答的同时附上一份证明；第三步，用户只用普通电脑的 CPU、拿着公开的承诺去检查证明，大约十几秒，通过就说明回答确实出自承诺过的那组权重。如果中间商偷换成便宜模型，或者有人篡改了回答，证明就对不上，验证失败。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 400, h: 300, label: '模型服务方', tone: 'accent' }));
  s.push(k.panel({ x: 520, y: 130, w: 400, h: 300, label: '用户（只有普通电脑）', tone: 'info' }));
  s.push(k.box({ x: 70, y: 170, w: 340, h: 76, title: '① 给权重盖一枚「封条」', sub: '公开承诺：锁定是哪组权重，不透露内容', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[410, 208], [550, 208]], tone: 'accent', dashed: true }));
  s.push(k.box({ x: 550, y: 170, w: 340, h: 76, title: '拿到公开的封条', sub: '约 6.5 MB，只下载一次', titleSize: 'body', tone: 'muted' }));
  s.push(k.box({ x: 550, y: 270, w: 340, h: 60, title: '发出请求', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[550, 300], [410, 300]] }));
  s.push(k.box({ x: 70, y: 270, w: 340, h: 130, title: '② 回答 + 一份证明', sub: '用 GPU 算出证明\n证明「封条里的权重算出了这些字」', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[410, 370], [550, 370]], tone: 'accent' }));
  s.push(k.box({ x: 550, y: 340, w: 340, h: 60, title: '③ 用 CPU 检查，十几秒', titleSize: 'body', tone: 'info', strong: true }));
  s.push(k.box({ x: 40, y: 456, w: 430, h: 64, title: '验证通过', sub: '回答确实出自封条里的那组权重', titleSize: 'body', tone: 'ok' }));
  s.push(k.box({ x: 490, y: 456, w: 430, h: 64, title: '偷换模型或篡改回答', sub: '证明对不上，验证失败', titleSize: 'body', tone: 'bad' }));
  return k.figure({
    h: 640,
    title: '可证明推理：回答附一张「验货单」，用户自己就能查',
    subtitle: '用户全程看不到权重，也不用自己重跑一遍几千亿参数的模型',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 60, lead: '代价在服务方：', text: '生成证明的 GPU 时间约是正常推理的 70 到 95 倍，目前更适合抽查和审计。' }),
  });
};
