export const meta = {
  name: 'agent-browser-use-observe-act-verify-v2',
  article: 'knowledge/llm/agent/agent-browser-use.md',
  alt: 'Browser-use Agent 的观察、规划、动作、验证循环。观察保存 URL 和 origin、标题、可见交互元素、关键文本、网络和下载状态、截图。规划用语义定位器：role、可访问名称、label、test id，重复按钮结合所在区域消歧，不默认点第一个。动作前做 actionability 检查：可见、稳定、能接收事件、已启用，但这只证明动作能发生。动作后等待可观察的后置条件，关键写入再向后端确认。动作按风险分三级：只读导航、填写草稿、最终提交；付款、发布、删除等提交前暂停审批。页面内容是数据不是指令，登录态按任务隔离，限制允许的 origin。提交超时不能直接重试，先查订单列表确认是否已生效',
};

export default (k) => {
  const s = [];
  const st = [['Observe', 'URL · 元素 · 文本\n网络 · 截图', 'muted'], ['Plan', '语义 locator\nrole · 名称 · test id', 'info'], ['Act', 'actionability：可见\n稳定 · 能点 · 启用', 'accent'], ['Verify', '等后置条件出现\n关键写入问后端', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 226;
    s.push(k.box({ x, y: 120, w: 202, h: 96, title: t, sub, titleSize: 'body', tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 202, 168], [x + 226, 168]] }));
  });
  s.push(k.arrow({ points: [[819, 216], [819, 238], [141, 238], [141, 216]], dashed: true }));

  s.push(k.text({ x: 40, y: 278, text: '按风险分三级', size: 'label', tone: 'muted' }));
  const r = [['只读导航', '直接做', 'muted'], ['填写草稿', '可撤销，敏感字段走安全句柄', 'info'], ['最终提交', '付款 · 发布 · 删除：先审批', 'warn']];
  r.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 300, y: 292, w: 280, h: 64, title: t, sub, titleSize: 'label', tone, strong: i === 2 })));

  s.push(k.box({ x: 40, y: 380, w: 430, h: 76, title: '页面内容是数据，不是指令', sub: '登录态按任务隔离 · 只放行批准的 origin', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 490, y: 380, w: 430, h: 76, title: '提交超时：先查再说', sub: '非幂等操作不直接重试，先看订单列表', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 570,
    title: 'Browser-use：用语义定位，用后置条件确认',
    subtitle: 'click 执行成功只说明动作发生了，不说明业务完成了',
    body: s.join('') + k.note({ x: 40, y: 480, w: 880, h: 60, lead: '不要固定 sleep：', text: '单页应用点击后常常不跳转，等具体的元素、响应或状态出现，而不是等几秒。' }),
  });
};
