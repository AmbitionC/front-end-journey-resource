export const meta = {
  name: 'agent-tool-approval-ui-risk-review-state-v2',
  article: 'knowledge/frontend/agent-ui/agent-tool-approval-ui.md',
  alt: 'Agent 工具审批界面。先按效果分级：读公开数据可以自动执行；读私有数据或可逆写入需要用户审批；对外发送、付款、批量删除这类不可逆外部动作需要审批加二次验证。审批状态机：模型提出请求（proposed），等待用户决定（awaiting_approval），批准后绑定请求 hash（approved），用短期凭证执行（executing），成功后记审计（succeeded）。用户拒绝或批准过期是正常终态，模型不应反复弹窗；执行结果未知（unknown）时先按 operationId 查询外部系统，不能直接重试再发一次邮件或付款。服务端把工具名、schema 版本和参数规范化后算 requestHash，执行端只接受审批时的同一个 hash，参数一变就要重新审批，防止审批时 1 个文件、执行时展开成 1000 个',
};

export default (k) => {
  const s = [];
  const tiers = [['读公开数据', '自动执行', 'ok'], ['读私有 · 可逆写入', '需要用户审批', 'warn'], ['外发 · 付款 · 批量删除', '审批 + 二次验证', 'bad']];
  tiers.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 120, w: 288, h: 64, title: t, sub, titleSize: 'label', tone })));

  const st = [['proposed', '模型提出', 'muted'], ['awaiting', '等用户决定', 'warn'], ['approved', '绑定 hash', 'info'], ['executing', '短期凭证', 'accent'], ['succeeded', '记审计', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 230, w: 160, h: 64, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 262], [x + 180, 262]] }));
  });
  s.push(k.arrow({ points: [[300, 294], [300, 340]], tone: 'muted', dashed: true }));
  s.push(k.box({ x: 200, y: 340, w: 200, h: 84, title: 'denied / expired', sub: '正常终态\n模型不再反复弹', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[660, 294], [660, 340]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 560, y: 340, w: 200, h: 84, title: 'unknown', sub: '先按 operationId 查\n不能直接重发', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 560,
    title: '工具审批：按效果分级，批准绑定到同一个请求',
    subtitle: '审批卡写具体后果：收件人、金额、范围、能不能撤销',
    body: s.join('') + k.note({ x: 40, y: 456, w: 880, h: 64, lead: 'requestHash 绑定：', text: '执行端只认审批时的同一请求，参数一变就重新审批。' }),
  });
};
