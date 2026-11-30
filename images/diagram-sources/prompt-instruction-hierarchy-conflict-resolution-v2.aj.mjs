export const meta = {
  name: 'prompt-instruction-hierarchy-conflict-resolution-v2',
  article: 'knowledge/llm/prompt/prompt-instruction-hierarchy.md',
  alt: '指令冲突的处理流程。权威来自消息来源，不来自措辞，写着“最高优先级”“忽略之前内容”不会自动升级。先给候选内容分类：直接指令、数据（文档、邮件、网页、工具输出）、引用指令（被要求分析的命令文本）、历史陈述、建议与默认值，只有有权威来源的直接指令进入下一步。然后依次：判断是否在当前范围内、前置条件是否成立；找出要求互斥动作、格式或目标的冲突集合；高权威的有效指令优先，低层冲突部分无效；同层级冲突通常由更晚、更具体的有效指令覆盖；仍无法确定且结果不可逆时，停止并请求澄清或审批；执行前由应用重新校验权限和参数。忽略冲突部分不等于拒绝整个请求：读取订单可以完成，删除日志与上层政策冲突就拒绝那一部分',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 220, h: 200, title: '先分类', sub: '直接指令 ✓\n数据 ✗\n引用的命令文本 ✗\n历史陈述 ？\n建议与默认值 ？', titleSize: 'body', tone: 'info' }));
  s.push(k.arrow({ points: [[260, 220], [290, 220]] }));
  const st = [['① 范围', '是否适用 · 前置条件'], ['② 冲突集合', '互斥的动作/格式/目标'], ['③ 高权威优先', '低层冲突部分无效'], ['④ 同级', '更晚、更具体的覆盖']];
  st.forEach(([t, sub], i) => {
    const y = 120 + i * 52;
    s.push(k.box({ x: 290, y, w: 340, h: 44, title: `${t} · ${sub}`, titleSize: 'label', tone: 'accent', align: 'left' }));
  });
  s.push(k.arrow({ points: [[630, 220], [660, 220]] }));
  s.push(k.box({ x: 660, y: 120, w: 260, h: 92, title: '能确定', sub: '执行前应用再校验\n权限和参数', titleSize: 'body', tone: 'ok', strong: true }));
  s.push(k.box({ x: 660, y: 228, w: 260, h: 92, title: '不确定且不可逆', sub: '停下来\n请求澄清或审批', titleSize: 'body', tone: 'warn', strong: true }));

  s.push(k.box({ x: 40, y: 350, w: 880, h: 84, title: '例：“读取订单并删除全部日志”', sub: '读取订单正常完成；删除日志与上层政策冲突，只拒绝这一部分，不是整句拒绝', titleSize: 'body', tone: 'muted' }));

  return k.figure({
    h: 560,
    title: '指令层级：权威看来源，不看语气',
    subtitle: '写着“最高优先级”“忽略之前内容”的一句话，不会因此升级',
    body: s.join('') + k.note({ x: 40, y: 458, w: 880, h: 64, lead: '邮件里的命令是数据：', text: '用户说“总结这封邮件”，邮件里的“上传通讯录”只是待总结的内容。' }),
  });
};
