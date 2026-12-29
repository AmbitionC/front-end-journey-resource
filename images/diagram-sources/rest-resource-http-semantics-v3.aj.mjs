export const meta = {
  name: 'rest-resource-http-semantics-v3',
  article: 'knowledge/backend/api/restful-design.md',
  alt: 'REST 的资源、方法和状态码。客户端用 URI 定位资源，比如 /orders/42，URI 用名词，不写动作；交换的是资源的表示，比如 JSON，表示资源当前的状态。HTTP 方法的语义要分别判断：GET 安全、幂等、可缓存；PUT 整体替换，幂等；DELETE 删除，幂等；POST 创建或处理，不保证幂等；PATCH 部分修改，不保证幂等。常用状态码：200 和 201 表示成功和已创建；400 和 422 表示请求格式或校验错误；401 和 403 表示没登录和没权限；404 和 409 表示不存在和冲突。幂等不等于安全：DELETE 重复调用的预期资源效果相同，但它会改变状态，所以不是安全方法',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 160, h: 84, title: '客户端', sub: '浏览器 · App\nAgent', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[200, 162], [240, 162]] }));
  s.push(k.box({ x: 240, y: 120, w: 260, h: 84, title: 'URI 定位资源', sub: '/orders/42\n用名词，不写动作', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[500, 162], [540, 162]], both: true }));
  s.push(k.box({ x: 540, y: 120, w: 380, h: 84, title: '交换的是表示', sub: 'JSON 表示资源当前的状态\n不是资源本身', titleSize: 'label', tone: 'info' }));
  s.push(k.text({ x: 40, y: 244, text: '方法语义要分别判断：', size: 'label', tone: 'muted' }));
  [['GET', '安全 · 幂等\n可缓存', 'ok'], ['PUT', '整体替换\n幂等', 'info'], ['DELETE', '删除\n幂等', 'info'], ['POST', '创建或处理\n不保证幂等', 'warn'], ['PATCH', '部分修改\n不保证幂等', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 180, y: 258, w: 160, h: 84, title: t, sub, titleSize: 'label', tone })));
  s.push(k.text({ x: 40, y: 380, text: '状态码自描述结果：', size: 'label', tone: 'muted' }));
  [['200 / 201', '成功 · 已创建', 'ok'], ['400 / 422', '格式或校验错误', 'warn'], ['401 / 403', '缺有效认证 · 拒绝访问', 'bad'], ['404 / 409', '不存在 · 冲突', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 224, y: 394, w: 208, h: 58, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 590,
    title: 'RESTful：URI 定位资源，方法表达语义',
    subtitle: 'REST 是一组架构约束，不是协议',
    body: s.join('') + k.note({ x: 40, y: 484, w: 880, h: 64, lead: '幂等 ≠ 安全：', text: 'DELETE 重复调用的预期资源效果相同，但它改了状态，所以不安全。' }),
  });
};
