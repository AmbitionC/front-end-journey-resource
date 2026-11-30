export const meta = {
  name: 'frontier-anthropic-provable-inference-threats-v1',
  article: 'knowledge/frontier/frontier-anthropic-provable-inference.md',
  alt: '为什么需要可证明推理：用户以为请求发给了付费的大模型，但中间可能经过路由商或被攻击的服务器。路由商可能偷偷换成便宜的小模型，攻击者可能篡改返回的文字，还可能用一个能力更强的模型冒充被批准的模型。用户只看到一段回答，光看质量很难分辨。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 200, w: 150, h: 80, title: '用户', sub: '只看到一段回答', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[190, 240], [260, 240]] }));
  s.push(k.box({ x: 260, y: 190, w: 200, h: 100, title: '中间环节', sub: '路由商 · 网关\n被攻击的服务器', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[460, 240], [540, 240], [540, 165], [580, 165]], tone: 'ok' }));
  s.push(k.box({ x: 580, y: 130, w: 340, h: 70, title: '你付费的大模型', sub: '本该由它回答', titleSize: 'body', tone: 'ok' }));
  s.push(k.arrow({ points: [[540, 240], [540, 315], [580, 315]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 580, y: 280, w: 340, h: 70, title: '偷换的便宜模型', sub: '省钱，但回答质量下降', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 40, y: 380, w: 280, h: 80, title: '偷换模型', sub: '大模型的钱，小模型的货', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 340, y: 380, w: 280, h: 80, title: '篡改回答', sub: '在返回途中改掉几个字', titleSize: 'body', tone: 'bad' }));
  s.push(k.box({ x: 640, y: 380, w: 280, h: 80, title: '冒名顶替', sub: '用更强的模型冒充被批准的', titleSize: 'body', tone: 'bad' }));
  return k.figure({
    h: 600,
    title: '你怎么知道回答你的是哪个模型？',
    subtitle: '权重是私有的，用户也没算力重跑，光看回答质量很难分辨',
    body: s.join('') + k.note({ x: 40, y: 490, w: 880, h: 64, lead: '谁最需要验证：', text: '评测机构（线上是不是测过的那个）、付费客户、监管（是不是批准过的模型）。' }),
  });
};
