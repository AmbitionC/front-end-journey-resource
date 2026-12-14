export const meta = {
  name: 'project-ga-mesh-v1',
  article: 'project/general-agent/ga-mesh.md',
  alt: '加密组网：左边机器甲上的主 Agent 用 mesh_delegate 把任务和相关文件加密后发出；中间是用户自己起的中转服务，只看得到谁发给谁、多大，看不到内容；右边机器乙上的 fixer 和 tester 两个 Agent 收到后在临时目录里干活，把结论和改过的文件加密交回，主 Agent 看过后合并。下面三步：第一次见面核对指纹写进信任名单；发每条消息时用临时密钥和对方公钥协商出一次性密钥加密，再用身份密钥签名；收到时先验签名、再解密、再查时间和编号防重放。',
};

export default (k) => {
  const s = [];
  // 机器甲
  s.push(k.box({ x: 40, y: 130, w: 250, h: 230, title: '', tone: 'muted' }));
  s.push(k.text({ x: 56, y: 156, text: '机器甲', size: 'note', tone: 'muted' }));
  s.push(k.box({ x: 60, y: 172, w: 210, h: 58, title: '主 Agent', sub: 'mesh_delegate 派活', titleSize: 'body', tone: 'warn' }));
  s.push(k.box({ x: 60, y: 280, w: 210, h: 58, title: '合并（过权限校验）', sub: '期间本地改过的文件不合', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[165, 230], [165, 278]], tone: 'info' }));
  s.push(k.text({ x: 173, y: 258, text: 'mesh_result', size: 'note', tone: 'info' }));

  // 中转
  s.push(k.box({ x: 365, y: 172, w: 230, h: 166, title: '', tone: 'muted' }));
  s.push(k.text({ x: 480, y: 200, text: '中转服务（你自己起）', size: 'body', tone: 'muted', anchor: 'middle' }));
  s.push(k.text({ x: 381, y: 232, text: '看得到：谁发给谁、多大', size: 'note', tone: 'muted' }));
  s.push(k.text({ x: 381, y: 258, text: '看不到：任务、代码、结果', size: 'note', tone: 'warn' }));
  s.push(k.text({ x: 381, y: 284, text: '只用标准库，没有任何私钥', size: 'note', tone: 'muted' }));
  s.push(k.text({ x: 381, y: 310, text: '口令保护邮箱，不保护内容', size: 'note', tone: 'muted' }));

  // 机器乙
  s.push(k.box({ x: 670, y: 130, w: 250, h: 230, title: '', tone: 'muted' }));
  s.push(k.text({ x: 686, y: 156, text: '机器乙', size: 'note', tone: 'muted' }));
  s.push(k.box({ x: 690, y: 172, w: 210, h: 58, title: 'fixer', sub: '临时目录里干活', titleSize: 'body', tone: 'warn' }));
  s.push(k.box({ x: 690, y: 280, w: 210, h: 58, title: 'tester', sub: '只放行跑测试', titleSize: 'body', tone: 'warn' }));

  // 往返
  s.push(k.arrow({ points: [[270, 201], [363, 201]], tone: 'warn' }));
  s.push(k.arrow({ points: [[595, 201], [688, 201]], tone: 'warn' }));
  s.push(k.text({ x: 316, y: 192, text: '密文', size: 'note', tone: 'warn', anchor: 'middle' }));
  s.push(k.text({ x: 641, y: 192, text: '密文', size: 'note', tone: 'warn', anchor: 'middle' }));
  s.push(k.arrow({ points: [[688, 309], [597, 309]], tone: 'info' }));
  s.push(k.arrow({ points: [[363, 309], [272, 309]], tone: 'info' }));
  s.push(k.text({ x: 641, y: 300, text: '交回', size: 'note', tone: 'info', anchor: 'middle' }));
  s.push(k.text({ x: 316, y: 300, text: '交回', size: 'note', tone: 'info', anchor: 'middle' }));

  // 三步
  const STEPS = [
    ['① 第一次见面', '核对指纹，写进信任名单'],
    ['② 发每条消息', '临时密钥协商 · 加密 · 签名'],
    ['③ 收到之后', '验签名 · 解密 · 防重放'],
  ];
  STEPS.forEach(([t, sub], i) => {
    s.push(k.box({ x: 40 + i * 300, y: 400, w: 280, h: 58, title: t, sub, titleSize: 'body', tone: 'info' }));
  });

  return k.figure({
    h: 600,
    title: '加密组网：别的机器上的 Agent 帮你干活，中转只看到密文',
    subtitle: '橙色是干活的 Agent 和密文，蓝色是检查，灰色是机器和中转',
    body: s.join('') + k.note({ x: 40, y: 500, w: 880, h: 52, lead: '双向不信任：', text: '派来的活按外部内容收紧执行，交回的结果按外部内容读、合并前过权限校验。' }),
  });
};
