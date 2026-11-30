export const meta = {
  name: 'prompt-testing-debugging-eval-loop-v2',
  article: 'knowledge/llm/prompt/prompt-testing-debugging.md',
  alt: 'Prompt 的测试与调试闭环。一个 Prompt 版本加上固定的测试集一起运行，每次运行保存模型版本、渲染后消息、采样参数和原始输出。判定器按确定性从高到低组合：先做 Schema 解析、必填字段、枚举和引用 ID 等规则检查，再做编译、测试和数字重算，规则表达不了的语义质量才交给模型评分器，模型评分器要用人工标注校准，高风险样本由人工复核。失败先归类：指令缺失、指令冲突、上下文缺失、检索或工具失败、格式失败、事实推理失败、安全权限失败、非确定性波动。归类后只改一个主要变量做最小修复，生成新版本，再与旧版本在同一批输入上成对比较，按失败标签看胜负平；只有通过回归门禁、关键切片没有严重回退，新版本才进入下一阶段。度量看通过率、任务成功、安全、成本和延迟，不合成一个模糊总分',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 180, h: 90, title: 'Prompt 版本\n+ 固定测试集', sub: '常见路径 + 边界用例', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.arrow({ points: [[220, 175], [250, 175]] }));
  s.push(k.box({ x: 250, y: 130, w: 180, h: 90, title: '运行', sub: '存模型版本、渲染后\n消息、参数、原始输出', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[430, 175], [460, 175]] }));
  s.push(k.panel({ x: 460, y: 112, w: 460, h: 196, label: '判定器：确定性高的先跑' }));
  const j = [['① 规则', 'Schema、字段\n枚举、引用 ID', 'ok'], ['② 可执行', '编译、跑测试\n数字重算', 'ok'], ['③ 模型评分', '只评语义质量\n先用人工校准', 'warn']];
  j.forEach(([t, sub, tone], i) => {
    const x = 476 + i * 146;
    s.push(k.box({ x, y: 152, w: 136, h: 96, title: t, sub, titleSize: 'label', tone }));
  });
  s.push(k.text({ x: 476, y: 284, text: '高风险样本再由人工复核', size: 'note', tone: 'sec' }));

  s.push(k.arrow({ points: [[690, 308], [690, 340]] }));
  s.push(k.box({ x: 460, y: 340, w: 460, h: 100, title: '失败先归类', sub: '指令缺失 · 指令冲突 · 上下文缺失 · 检索/工具失败\n格式失败 · 事实推理失败 · 安全权限 · 非确定性波动', titleSize: 'body', tone: 'bad' }));
  s.push(k.arrow({ points: [[460, 390], [430, 390]] }));
  s.push(k.box({ x: 250, y: 340, w: 180, h: 100, title: '最小修复', sub: '一次只改一个\n主要变量', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[250, 390], [220, 390]] }));
  s.push(k.box({ x: 40, y: 340, w: 180, h: 100, title: '回归门禁', sub: '同批输入成对比较\n按标签看胜负平', titleSize: 'body', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[130, 340], [130, 220]], label: '通过才成为新版本', labelAt: [140, 290], labelAnchor: 'start' }));

  s.push(k.box({ x: 40, y: 464, w: 880, h: 56, title: '分开报：通过率 · 任务成功 · 安全 · 成本 · 延迟，不合成一个总分', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 640,
    title: 'Prompt 调试：测试、归类、最小修复、回归',
    subtitle: 'Prompt 是可版本化的程序，每次修改都要回答改善了什么、破坏了什么',
    body: s.join('') + k.note({ x: 40, y: 544, w: 880, h: 64, lead: '平均分会骗人：', text: '总分涨 3%，但“必须拒答”切片从 98% 掉到 90%，这个版本不能发。' }),
  });
};
