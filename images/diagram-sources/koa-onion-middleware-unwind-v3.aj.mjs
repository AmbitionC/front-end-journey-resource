export const meta = {
  name: 'koa-onion-middleware-unwind-v3',
  article: 'knowledge/backend/framework/koa-middleware.md',
  alt: 'Koa 洋葱模型。中间件一层包一层：最外层 A 负责计时和错误捕获，中间 B 负责鉴权，内层 C 负责路由，最里面的处理函数写 ctx.body。请求向内时按 A、B、C 的顺序执行各自 await next() 之前的代码；处理函数返回后，响应向外按 C、B、A 的顺序执行 await next() 之后的代码。同一个 ctx 贯穿请求和响应。A 包裹等待链，它的 try/catch 能接住通过 await next() 传播的内层拒绝，计时也能覆盖整个处理过程。如果不写 await，外层就拿不到内层的结果和异常',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 110, w: 560, h: 380, label: 'A：计时 · 错误捕获' }));
  s.push(k.panel({ x: 80, y: 150, w: 480, h: 300, label: 'B：鉴权' }));
  s.push(k.panel({ x: 120, y: 190, w: 400, h: 220, label: 'C：路由' }));
  s.push(k.box({ x: 220, y: 271, w: 200, h: 58, title: '处理函数', sub: '写 ctx.body', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[50, 300], [220, 300]], tone: 'info' }));
  s.push(k.arrow({ points: [[420, 300], [590, 300]], tone: 'ok' }));
  s.push(k.text({ x: 130, y: 350, text: '请求向内 →', size: 'label', tone: 'info' }));
  s.push(k.text({ x: 410, y: 350, text: '→ 响应向外', size: 'label', tone: 'ok' }));
  [['请求向内', 'A → B → C\n执行 await next() 之前的代码', 'info'], ['响应向外', 'C → B → A\n执行 await next() 之后的代码', 'ok'], ['ctx', '同一个 Context\n贯穿请求和响应', 'muted'], ['A 包裹等待链', 'try/catch 接住链内拒绝\n计时覆盖整个处理', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 630, y: 110 + i * 98, w: 290, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 630,
    title: 'Koa 洋葱模型：请求一层层进去，响应一层层出来',
    subtitle: '每个中间件以 await next() 为界，分成前后两半',
    body: s.join('') + k.note({ x: 40, y: 522, w: 880, h: 64, lead: '别漏了 await：', text: '不写 await，外层就拿不到内层的结果和异常。' }),
  });
};
