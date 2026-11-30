export const meta = {
  name: 'llm-batch-api-offline-lifecycle-v2',
  article: 'knowledge/llm/dev/llm-batch-api.md',
  alt: 'Batch API 的离线生命周期。清单是不可变的输入快照，每一行有唯一 custom_id、目标操作和请求体，逐行校验后上传。应用侧状态：草稿、校验、已上传、已提交、处理中，然后对账，最后是全部完成或部分失败，也可能过期或失败；处理中可以取消。供应商 batch ID 只是外部引用，原始状态继续保留，轮询器有退避和单实例租约。结果顺序可能和输入不同，绝不能按行号回写，必须按 custom_id 关联成功和失败。失败重跑不重新提交整个批次：只挑可重试的失败和缺失项，生成带父批次引用的新清单；请求错误和内容策略拒绝不自动重试',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 200, h: 110, title: '不可变清单', sub: '每行唯一 custom_id\n逐行校验 · 记哈希', titleSize: 'body', tone: 'info', strong: true }));
  const st = ['已上传', '已提交', '处理中', '对账'];
  st.forEach((t, i) => {
    const x = 280 + i * 128;
    s.push(k.box({ x, y: 146, w: 112, h: 56, title: t, titleSize: 'label', tone: i === 3 ? 'warn' : 'muted' }));
    s.push(k.arrow({ points: [[i === 0 ? 240 : x - 16, 174], [x, 174]] }));
  });
  s.push(k.arrow({ points: [[776, 174], [800, 174]] }));
  s.push(k.box({ x: 800, y: 120, w: 120, h: 110, title: '完成', sub: '全部成功\n或部分失败', titleSize: 'label', tone: 'ok' }));

  s.push(k.text({ x: 40, y: 270, text: '结果顺序可能和输入不同', size: 'label', tone: 'muted' }));
  const out = [['id-3', 'ok'], ['id-1', 'ok'], ['id-4', 'bad'], ['id-2', 'ok']];
  out.forEach(([t, tone], i) => s.push(k.box({ x: 40 + i * 96, y: 284, w: 84, h: 44, title: t, titleSize: 'label', tone })));
  s.push(k.arrow({ points: [[420, 306], [460, 306]] }));
  s.push(k.box({ x: 460, y: 270, w: 220, h: 72, title: '按 custom_id 关联', sub: '绝不按行号回写', titleSize: 'label', tone: 'warn', strong: true }));
  s.push(k.arrow({ points: [[680, 306], [720, 306]] }));
  s.push(k.box({ x: 720, y: 270, w: 200, h: 72, title: '失败项新清单', sub: '带父批次引用', titleSize: 'label', tone: 'accent' }));

  s.push(k.box({ x: 40, y: 368, w: 880, h: 52, title: '请求错误、内容策略拒绝不自动重试；只重跑可重试的失败和缺失项', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 540,
    title: 'Batch API：清单不可变，结果靠 custom_id 对上',
    subtitle: '供应商 batch ID 只是外部引用，应用自己维护批次和每一行的状态',
    body: s.join('') + k.note({ x: 40, y: 444, w: 880, h: 64, lead: '轮询要克制：', text: '轮询器带退避和单实例租约，避免多个实例同时对账、重复回写。' }),
  });
};
