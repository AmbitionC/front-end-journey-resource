export const meta = {
  name: 'express-middleware-stack-error-flow-v2',
  article: 'knowledge/backend/framework/express-core.md',
  alt: 'Express 5 的中间件栈和错误流。请求按注册顺序从上往下经过：通用中间件（日志、JSON 解析、CORS、认证），然后 Router 匹配路径和方法，再到路由处理函数；都没匹配就落到 404 处理。正常情况下每一层调用 next() 交给下一层，或者直接发送响应结束。出错时，同步抛出异常、调用 next(err)、或者 Express 5 中 async 处理函数返回被拒绝的 Promise，都会跳过后面的普通中间件，直接进入错误处理中间件。Express 通过参数个数识别错误处理中间件，必须声明 err、req、res、next 四个参数。如果响应头已经发送，错误中间件要交给默认处理器关闭连接，而不是再写一次响应',
};

export default (k) => {
  const s = [];
  const st = [['通用中间件', '日志 · JSON 解析 · CORS · 认证', 'muted'], ['Router', '匹配路径和方法', 'info'], ['路由处理函数', 'async 也可以', 'accent'], ['404 处理', '都没匹配到', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const y = 120 + i * 82;
    s.push(k.box({ x: 40, y, w: 400, h: 64, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 3) s.push(k.arrow({ points: [[240, y + 64], [240, y + 82]] }));
  });
  s.push(k.text({ x: 240, y: 456, text: '每层调用 next() 交给下一层', size: 'label', tone: 'muted' }));

  s.push(k.box({ x: 560, y: 120, w: 360, h: 64, title: '发送响应', sub: 'res.json() 后流程结束', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[440, 284], [500, 284], [500, 152], [560, 152]], tone: 'ok' }));

  s.push(k.box({ x: 560, y: 266, w: 360, h: 120, title: '错误处理中间件', sub: '(err, req, res, next)\n必须四个参数\n响应头已发 → 交给默认处理', titleSize: 'body', tone: 'bad', strong: true }));
  s.push(k.arrow({ points: [[440, 166], [470, 166], [470, 340], [560, 340]], tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[440, 330], [560, 330]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 560, y: 414, text: '同步 throw · next(err) · Promise 被拒绝', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 560, y: 436, text: '都跳过后面的普通中间件', size: 'label', tone: 'bad' }));

  return k.figure({
    h: 576,
    title: 'Express 中间件：按顺序往下走，出错直接跳到错误处理',
    subtitle: 'Express 5 里 async 处理函数抛错也会自动进入错误中间件',
    body: s.join('') + k.note({ x: 40, y: 480, w: 880, h: 64, lead: '顺序就是逻辑：', text: '认证要注册在路由之前，错误处理中间件要注册在最后。' }),
  });
};
