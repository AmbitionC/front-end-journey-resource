export const meta = {
  name: 'prompt-output-validation-repair-loop-v2',
  article: 'knowledge/llm/prompt/prompt-output-validation.md',
  alt: '模型输出的六层校验和修复闭环。依次检查：传输与解析（响应是否完整、JSON 能否解析、是否被截断）；Schema（字段、类型、必填、枚举）；业务规则（金额、日期关系、状态转换）；来源与事实（关键声明能否回到授权证据，引用 ID 是否存在）；权限（当前主体能否对目标资源执行动作）；副作用控制（幂等键、确认、审批或人工复核）。前一层通过只是后一层的输入条件。任何一层失败都不执行副作用：可修复的错误进入有次数上限的修复，修复提示只带原任务契约、上次输出、具体错误和允许修改的范围；超过上限或高风险转人工复核。拒绝响应和截断要先按响应状态处理，不能当成普通格式错误修',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 120, h: 92, title: '模型输出', titleSize: 'body', tone: 'muted' }));
  s.push(k.arrow({ points: [[160, 196], [180, 196]] }));
  const g = [['① 解析', '完整\n未截断'], ['② Schema', '类型\n必填'], ['③ 业务', '金额\n状态'], ['④ 证据', '引用\n存在'], ['⑤ 权限', '主体\n资源'], ['⑥ 副作用', '幂等\n审批']];
  g.forEach(([t, sub], i) => {
    const x = 180 + i * 102;
    s.push(k.box({ x, y: 150, w: 92, h: 92, title: t, sub, titleSize: 'label', tone: i >= 4 ? 'warn' : 'info' }));
    if (i < 5) s.push(k.arrow({ points: [[x + 92, 196], [x + 102, 196]] }));
  });
  s.push(k.arrow({ points: [[782, 196], [800, 196]], tone: 'ok' }));
  s.push(k.box({ x: 800, y: 150, w: 120, h: 92, title: '执行', sub: '先预览', titleSize: 'body', tone: 'ok', strong: true }));

  s.push(k.text({ x: 480, y: 130, text: '前一层通过，只是后一层的输入条件', size: 'label', anchor: 'middle', tone: 'muted' }));
  s.push(k.arrow({ points: [[480, 242], [480, 280]], tone: 'bad' }));
  s.push(k.text({ x: 492, y: 266, text: '任一层失败：不执行副作用', size: 'label', tone: 'bad' }));
  s.push(k.box({ x: 180, y: 280, w: 380, h: 100, title: '有上限的修复', sub: '只带：任务契约 · 上次输出\n具体错误 · 允许改的范围', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: 600, y: 280, w: 320, h: 100, title: '人工复核', sub: '超过次数上限\n或高风险动作', titleSize: 'body', tone: 'warn' }));
  s.push(k.arrow({ points: [[180, 330], [100, 330], [100, 242]], tone: 'accent', dashed: true }));
  s.push(k.arrow({ points: [[560, 330], [600, 330]], tone: 'warn' }));

  return k.figure({
    h: 520,
    title: '输出校验：合法 JSON 不等于真实，更不等于已授权',
    subtitle: '六层逐层把关，失败进入有上限的修复或人工复核',
    body: s.join('') + k.note({ x: 40, y: 404, w: 880, h: 64, lead: '拒绝和截断先看状态：', text: '模型拒答或输出被截断，要按响应状态处理，不能当普通格式错误反复修。' }),
  });
};
