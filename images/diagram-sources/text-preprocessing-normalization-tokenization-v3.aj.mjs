export const meta = {
  name: 'text-preprocessing-normalization-tokenization-v3',
  article: 'knowledge/data/processing/text-preprocessing.md',
  alt: '文本预处理管线和过度处理的风险。管线依次是：编码校验，按已知编码解码并记录错误，统一为 UTF-8；无法确定原字节时不声称修复乱码；Unicode 规范化，比如 NFKC 统一全角半角；清洗，去掉 HTML 标签但保留代码块；分词，中文用 jieba，英文按词；分块，按文档结构或递归切分并带重叠。过度处理会改掉语义：全部转小写，US 变成 us，专名和缩写混淆；去掉标点，代码和版本号 v1.2 变成 v12；去停用词，否定词「不」被去掉，意思反了。每一步之后抽样对照原文和结果，规则要版本化以便回溯',
};

export default (k) => {
  const s = [];
  const st = [['编码校验', '按已知编码解码\n记录异常', 'muted'], ['Unicode 规范化', '选择性 NFKC\n保留原文', 'info'], ['清洗', '去 HTML 标签\n保留代码块', 'accent'], ['分词', '中文 jieba\n英文按词', 'info'], ['分块', '按结构或递归\n带重叠', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.panel({ x: 40, y: 250, w: 880, h: 140, label: '过度处理会改掉语义' }));
  [['全部转小写', 'US 变成 us\n专名和缩写混淆'], ['去掉标点', '代码和版本号受损\nv1.2 变成 v12'], ['去停用词', '「不」被去掉\n否定意思反了']].forEach(([t, sub], i) => s.push(k.box({ x: 56 + i * 288, y: 292, w: 272, h: 84, title: t, sub, titleSize: 'label', tone: 'warn' })));
  s.push(k.box({ x: 40, y: 420, w: 880, h: 84, title: '每一步之后抽样复查', sub: '对照原文和处理结果看一遍\n规则写进版本，出问题能回溯', titleSize: 'label', tone: 'ok' }));

  return k.figure({
    h: 640,
    title: '文本预处理：规范化、清洗、分词、分块',
    subtitle: '目标是去噪，不是改写原文',
    body: s.join('') + k.note({ x: 40, y: 534, w: 880, h: 64, lead: '判断：', text: '每条清洗规则都要说得出它去掉了什么、保留了什么。' }),
  });
};
