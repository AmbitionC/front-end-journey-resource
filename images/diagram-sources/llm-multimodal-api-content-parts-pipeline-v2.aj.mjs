export const meta = {
  name: 'llm-multimodal-api-content-parts-pipeline-v2',
  article: 'knowledge/llm/dev/llm-multimodal-api.md',
  alt: '多模态调用的发送前管线。输入可以是文本、图像、音频、文档。按顺序执行：鉴权（当前用户能否访问资源）；真实类型检测（看文件签名和解码结果，不信扩展名）；安全扫描（恶意内容、压缩炸弹、元数据）；资源规范化（旋转、色彩空间、采样率、页码）；能力匹配（模型和接口是否支持该类型、大小、数量）；预算预估（分辨率、时长、页数影响 token、延迟和费用）；引用转换（内联数据、短时签名 URL 或供应商文件对象）；顺序装配（保持问题和媒体的邻接关系，比如先给照片再问指示灯是否异常）。模型输出可以是文本、结构化数据或媒体，结构化结果要带证据定位（页码、区域、时间段）和不确定性',
};

export default (k) => {
  const s = [];
  const ins = ['文本', '图像', '音频', '文档'];
  ins.forEach((t, i) => s.push(k.box({ x: 40, y: 120 + i * 58, w: 120, h: 48, title: t, titleSize: 'label', tone: 'muted' })));
  s.push(`<path d="M 160 144 H 180 M 160 202 H 180 M 160 260 H 180 M 160 318 H 180 M 180 144 V 318" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[180, 172], [200, 172]] }));

  const st = [['① 鉴权', 'warn'], ['② 真实类型', 'warn'], ['③ 安全扫描', 'warn'], ['④ 规范化', 'info'], ['⑤ 能力匹配', 'info'], ['⑥ 预算预估', 'info'], ['⑦ 引用转换', 'accent'], ['⑧ 顺序装配', 'accent']];
  st.forEach(([t, tone], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 200 + col * 134, y = 140 + row * 110;
    s.push(k.box({ x, y, w: 122, h: 64, title: t, titleSize: 'label', tone, strong: i === 7 }));
    if (col < 3) s.push(k.arrow({ points: [[x + 122, y + 32], [x + 134, y + 32]] }));
  });
  s.push(k.arrow({ points: [[663, 204], [663, 226], [261, 226], [261, 250]] }));
  s.push(k.arrow({ points: [[724, 282], [760, 282]], tone: 'ok' }));
  s.push(k.box({ x: 760, y: 140, w: 160, h: 206, title: '输出', sub: '文本\n结构化数据\n媒体\n带证据定位', titleSize: 'body', tone: 'ok' }));

  s.push(k.box({ x: 40, y: 372, w: 430, h: 64, title: '引用三选一', sub: '内联 · 短时签名 URL · 供应商文件对象', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 490, y: 372, w: 430, h: 64, title: '顺序就是语义', sub: '先给照片，再问“指示灯是否异常”', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 560,
    title: '多模态调用：先校验和规范化，再按顺序装配内容部件',
    subtitle: '扩展名不可信，原图也不该一律上传',
    body: s.join('') + k.note({ x: 40, y: 460, w: 880, h: 64, lead: '预算先估：', text: '分辨率、音频时长、PDF 页数都会影响 token、延迟和费用，发送前就算出来。' }),
  });
};
