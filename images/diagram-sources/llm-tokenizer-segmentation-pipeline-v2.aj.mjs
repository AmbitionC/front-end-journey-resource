export const meta = {
  name: 'llm-tokenizer-segmentation-pipeline-v2',
  article: 'knowledge/llm/basics/llm-tokenizer.md',
  alt: '文本进入模型前的四步：规范化（Unicode、空白、大小写等规则，因模型而异）、子词切分（BPE 合并高频相邻单元，Unigram 从大词表按概率删减，byte fallback 用字节兜底覆盖任意输入）、查词表映射成 token ID、再查 embedding 表得到向量。示例里 lower 可能切成 low 和 er 两个子词，ID 只是示意，真实切分和 ID 完全由具体模型的 tokenizer 与词表决定。token 数影响上下文长度、成本和延迟；词表偏向某些语言时，其他语言表达同样内容要更多 token；代码的缩进、运算符和长标识符、JSON 的重复键名也会消耗大量 token。服务端和客户端要用同一个 tokenizer 估算长度，并记录 tokenizer 和聊天模板版本',
};

export default (k) => {
  const s = [];
  const st = [['原始文本', '"lower"', 'muted'], ['① 规范化', 'Unicode · 空白', 'info'], ['② 子词切分', 'low | er', 'accent'], ['③ 查词表', '[3421, 263]', 'warn'], ['④ embedding', '每个 ID → 向量', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 120, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 162], [x + 180, 162]] }));
  });
  s.push(k.text({ x: 480, y: 232, text: 'ID 只是示意：切分和编号完全由具体模型的 tokenizer 和词表决定', size: 'label', anchor: 'middle', tone: 'muted' }));

  const al = [['BPE', '反复合并最常相邻的单元\nl+o → lo，lo+w → low'], ['Unigram', '先给大候选词表\n按概率逐步删减'], ['字节兜底', '任意 Unicode 都能编码\n代价是可能拆得很碎']];
  al.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 300, y: 256, w: 280, h: 92, title: t, sub, titleSize: 'label', tone: 'muted' })));

  s.push(k.box({ x: 40, y: 372, w: 880, h: 56, title: 'token 数决定上下文占用、成本和延迟：中文、代码缩进、JSON 键名常常比想象的多', titleSize: 'label', tone: 'warn' }));

  return k.figure({
    h: 550,
    title: 'Tokenizer：字符串变成向量之前的四步',
    subtitle: '模型看到的不是字，而是词表里的子词编号',
    body: s.join('') + k.note({ x: 40, y: 452, w: 880, h: 64, lead: '同源计算：', text: '前后端用同一个 tokenizer 估长度，并记下 tokenizer 版本。' }),
  });
};
