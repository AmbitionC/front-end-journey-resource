export const meta = {
  name: 'frontier-anthropic-rust-three-loops-v1',
  article: 'knowledge/frontier/frontier-anthropic-rust-api-migration.md',
  alt: 'Agent 修 bug 的三层循环：最里层是沙箱内循环，Agent 在自己的沙箱里构造请求、改 Rust 代码，一秒内就能对比两边结果；修好后经人审核合并，进入线上外循环，用影子流量确认这类差异是否消失，要几个小时；最外层是记忆循环，人把纠正过的经验写成规则、测试和自动检查，后来的 Agent 都按这些规则干活。人的位置从循环里面挪到了接缝处和最外层。',
};

export default (k) => {
  const s = [];
  const col = (x, tone, title, speed, lines) => {
    s.push(k.box({ x, y: 132, w: 270, h: 60, title, titleSize: 'body', tone, strong: true }));
    s.push(k.text({ x: x + 135, y: 220, text: speed, size: 'label', tone, anchor: 'middle', weight: 600 }));
    lines.forEach((t, i) => s.push(k.box({ x, y: 240 + i * 62, w: 270, h: 50, title: t, titleSize: 'label', tone: 'muted' })));
  };
  col(40, 'accent', '① 沙箱内循环', '最快：一秒内出结果', ['只看到差异指纹', '自己构造能复现的请求', '改代码直到两边一致', '补一个回归测试']);
  s.push(k.arrow({ points: [[310, 160], [345, 160]] }));
  s.push(k.text({ x: 327, y: 122, text: '人审 PR', size: 'label', tone: 'muted', anchor: 'middle' }));
  col(345, 'info', '② 线上外循环', '较慢：等部署和真实流量', ['部署到线上', '看影子流量', '这类指纹消失了吗', '没消失就回到 ①']);
  s.push(k.arrow({ points: [[615, 160], [650, 160]] }));
  col(650, 'warn', '③ 记忆循环', '最慢：沉淀成长期规则', ['人纠正 Agent 的错法', '写成记忆笔记和规则', '变成测试和 lint', '新 Agent 照规则干']);
  return k.figure({
    h: 600,
    title: '三层循环：Agent 自己修，人只在接缝处把关',
    subtitle: '越往外越慢，但沉淀下来的东西越持久',
    body: s.join('') + k.note({ x: 40, y: 510, w: 880, h: 60, lead: '人的位置往外挪：', text: '从亲手改 bug，到审 PR 和拍板，再到写规则让 Agent 自己按规则干。' }),
  });
};
