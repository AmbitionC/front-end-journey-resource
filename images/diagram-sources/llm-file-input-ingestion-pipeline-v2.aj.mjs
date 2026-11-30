export const meta = {
  name: 'llm-file-input-ingestion-pipeline-v2',
  article: 'knowledge/llm/dev/llm-file-input.md',
  alt: '文件输入的摄入状态机。服务端先验证用户是否有权向目标租户或会话上传，不能只靠前端限制扩展名。状态依次是：发起、上传中、隔离区、检测中，检测不过则拒绝；检测包括真实类型（扩展名、客户端 MIME、魔数都只是部分证据）、大小、恶意内容和解压炸弹。通过后进入解析，解析失败单独标记；解析分两条路径：文本提取（可复制文字的 PDF、文档）和视觉理解（扫描件、图表、版式），都保留页级溯源。之后建立索引、可用，最后按保留期过期或删除。每个文件有自己的 asset_id，记录租户、所有者、存储键、检测类型、哈希和供应商文件引用。同一哈希不一定能跨用户复用，去重会泄露文件是否存在。删除要连带解析文本、索引、缓存和供应商文件引用',
};

export default (k) => {
  const s = [];
  const st = [['上传', '先验上传权限', 'muted'], ['隔离区', '不可读不可解析', 'warn'], ['检测', '真实类型 · 大小\n恶意内容 · 解压炸弹', 'warn']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 190;
    s.push(k.box({ x, y: 120, w: 170, h: 92, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 2) s.push(k.arrow({ points: [[x + 170, 166], [x + 190, 166]] }));
  });
  s.push(k.arrow({ points: [[505, 212], [505, 240]], tone: 'bad' }));
  s.push(k.box({ x: 435, y: 240, w: 140, h: 44, title: '拒绝', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[590, 166], [620, 166]] }));

  s.push(k.box({ x: 620, y: 112, w: 300, h: 56, title: '文本提取', sub: '可复制文字的 PDF · 文档', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 620, y: 178, w: 300, h: 56, title: '视觉理解', sub: '扫描件 · 图表 · 版式', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[770, 234], [770, 260]] }));
  s.push(k.box({ x: 620, y: 260, w: 300, h: 56, title: '保留页级溯源 → 索引 → 可用', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[770, 316], [770, 336]] }));
  s.push(k.box({ x: 620, y: 336, w: 300, h: 76, title: '过期 / 删除', sub: '连带索引、缓存和供应商引用', titleSize: 'label', tone: 'muted' }));

  s.push(k.box({ x: 40, y: 316, w: 540, h: 96, title: '每个文件一个 asset_id', sub: '租户 · 所有者 · 存储键 · 检测类型 · 哈希 · 供应商引用\n同一哈希不跨用户复用：去重会泄露文件是否存在', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 530,
    title: '文件输入：先隔离检测，再解析进模型',
    subtitle: '任何解析和模型调用都发生在安全门禁之后',
    body: s.join('') + k.note({ x: 40, y: 430, w: 880, h: 64, lead: '扩展名不可信：', text: '扩展名、客户端 MIME 和魔数都只是部分证据，要结合解码结果一起判断。' }),
  });
};
