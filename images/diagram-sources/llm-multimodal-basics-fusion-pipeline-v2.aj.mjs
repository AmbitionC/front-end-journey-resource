export const meta = {
  name: 'llm-multimodal-basics-fusion-pipeline-v2',
  article: 'knowledge/llm/basics/llm-multimodal-basics.md',
  alt: '一条典型的多模态流水线分三段。第一段模态编码：文本经过 tokenizer 变成 token ID 再映射成 embedding；图像切成 patch，由视觉编码器提取空间特征；音频先转成频谱等时频表示，再由音频编码器处理。第二段对齐与融合，常见四种方式：共享表示空间，把不同模态投影到可比较的向量空间，适合检索和分类；跨注意力，让文本查询去选择视觉或音频特征，适合问答和条件生成；统一 token 序列，把模态特征投影成模型能处理的 token；晚期融合，各模型先独立判断，再在分数或决策层组合。第三段输出解码：生成文本、图像、音频或动作，具体支持哪些输出，取决于系统是否配置了相应的输出头或解码器。每一步都会丢信息：图像缩放、视频抽帧、音频窗口都可能丢掉细节',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 130, text: '① 模态编码', size: 'label', tone: 'muted', weight: 600 }));
  const enc = [['文本', 'tokenizer → token ID\n→ embedding'], ['图像', '切 patch\n视觉编码器'], ['音频', '转成频谱\n音频编码器']];
  enc.forEach(([t, sub], i) => {
    const y = 144 + i * 96;
    s.push(k.box({ x: 40, y, w: 90, h: 80, title: t, titleSize: 'body', tone: 'muted', strong: true }));
    s.push(k.arrow({ points: [[130, y + 40], [150, y + 40]] }));
    s.push(k.box({ x: 150, y, w: 190, h: 80, title: sub, titleSize: 'label', tone: 'info' }));
  });
  s.push(`<path d="M 340 184 H 360 M 340 280 H 360 M 340 376 H 360 M 360 184 V 376" fill="none" stroke="${k.t.line}" stroke-width="1.5"/>`);
  s.push(k.arrow({ points: [[360, 280], [384, 280]] }));

  s.push(k.text({ x: 384, y: 130, text: '② 对齐与融合（四种常见方式）', size: 'label', tone: 'muted', weight: 600 }));
  const fus = [
    ['共享表示空间', '投影到可比较的向量空间 → 检索、分类'],
    ['跨注意力', '文本查询去挑视觉 / 音频特征 → 问答'],
    ['统一 token 序列', '模态特征投影成 token，一起进模型'],
    ['晚期融合', '各模型先判断，再在分数层组合'],
  ];
  fus.forEach(([t, sub], i) => s.push(k.box({ x: 384, y: 144 + i * 72, w: 340, h: 62, title: t, sub, titleSize: 'label', tone: 'accent' })));
  s.push(k.arrow({ points: [[724, 280], [748, 280]] }));

  s.push(k.text({ x: 748, y: 130, text: '③ 输出解码', size: 'label', tone: 'muted', weight: 600 }));
  s.push(k.box({ x: 748, y: 144, w: 172, h: 272, title: '文本 · 图像\n音频 · 动作', sub: '要有对应的\n输出头或解码器\n才支持', titleSize: 'body', tone: 'ok' }));

  return k.figure({
    h: 540,
    title: '多模态模型：编码、融合、解码三段',
    subtitle: '各模态先各自编码成向量，再在某一层汇合；“能看图”不等于“能出图”',
    body: s.join('') + k.note({ x: 40, y: 448, w: 880, h: 62, lead: '每一段都会丢信息：', text: '图像缩放、视频抽帧、音频切窗都可能丢掉细节，空间、计数类问题最容易错。' }),
  });
};
