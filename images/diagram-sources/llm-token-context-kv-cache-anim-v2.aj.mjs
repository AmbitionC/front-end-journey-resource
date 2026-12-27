import still from './llm-token-context-kv-cache-v2.aj.mjs';

export const meta = {
  name: 'llm-token-context-kv-cache-anim-v2',
  article: 'knowledge/llm/basics/llm-token-context.md',
  alt: 'KV Cache 标准全量注意力示意：Prefill 算 6 个输入位置的 KV；处理 t7 时新算 1 个位置，历史6+本步1参与注意力，留存7份KV并预测t8；窗口限制与是否缓存末个输出由运行阶段决定',
};

const X0 = 150, CW = 64, SLOTS = 10;
const sx = (i) => X0 + i * CW + CW / 2;

export default (k) => {
  if (k.mode === 'still') return still(k);
  const window_ = (n, fresh) => k.cells({
    x: X0, y: 134, cw: CW, ch: 44, indices: false, textSize: 'label',
    values: Array.from({ length: SLOTS }, (_, i) => (i < n ? `t${i + 1}` : '')),
    mark: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === fresh ? 'ok' : 'accent'])),
  });
  const cache = (n, fresh) => {
    const mark = Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === fresh ? 'ok' : 'accent']));
    const row = (y) => k.cells({ x: X0, y, cw: CW, ch: 34, indices: false, values: Array(SLOTS).fill(''), mark });
    return row(318) + row(356);
  };
  const stats = (calc, len, used) => [
    k.box({ x: 40, y: 420, w: 280, h: 76, title: calc, sub: '本步新算 K、V 的位置', titleSize: 'title', tone: 'accent' }),
    k.box({ x: 340, y: 420, w: 280, h: 76, title: `${len} 格`, sub: '缓存长度（每层各一份）', titleSize: 'title' }),
    k.box({ x: 640, y: 420, w: 280, h: 76, title: `${used} / ${SLOTS}`, sub: '上下文窗口已用', titleSize: 'title', tone: used === SLOTS ? 'warn' : 'default' }),
  ].join('');
  // 新位置 Q 与可见的历史及本步 K 比较
  const attend = (q, n) => k.keyed('q', [
    `<circle cx="${sx(q)}" cy="226" r="17" fill="${k.t.box}" stroke="${k.color('ok')}" stroke-width="2"/>`,
    k.text({ x: sx(q), y: 232, text: 'Q', size: 'label', tone: 'ok', weight: 700, anchor: 'middle' }),
    ...Array.from({ length: n }, (_, i) => `<path d="M${sx(q)},244 L${sx(i)},314" fill="none" stroke="${k.color('ok')}" stroke-opacity="0.45" stroke-width="1.2"/>`),
  ]);
  const prefill = k.keyed('calc', [
    `<rect x="${X0 + 4}" y="196" width="${6 * CW - 8}" height="58" rx="10" fill="none" stroke="${k.color('accent')}" stroke-width="1.6" stroke-dasharray="6 5"/>`,
    k.text({ x: X0 + 3 * CW, y: 231, text: '6 个位置同时算', size: 'label', tone: 'accent', weight: 600, anchor: 'middle' }),
  ]);

  return k.figure({
    h: 600,
    title: 'KV Cache：Prefill 写入输入，Decode 复用已算 KV',
    subtitle: '标准全量注意力：历史 KV 不重算，新位置仍读可见 KV',
    body: [
      k.text({ x: 40, y: 162, text: '上下文\n窗口', size: 'label', tone: 'muted' }),
      k.text({ x: 40, y: 340, text: 'KV\nCache', size: 'label', tone: 'muted' }),
      k.text({ x: X0 - 12, y: 340, text: 'K', size: 'label', tone: 'muted', anchor: 'end' }),
      k.text({ x: X0 - 12, y: 378, text: 'V', size: 'label', tone: 'muted', anchor: 'end' }),
      k.note({ x: 40, y: 516, w: 880, h: 52, lead: '代价：', text: '历史 KV 不重算；新位置仍做注意力，固定配置的有效 KV 数据随长度增长。' }),
    ].join(''),
    frames: [
      { caption: '分词：输入文本切成 6 个 token，放进上下文窗口；缓存还是空的', body: window_(6) + cache(0) + stats('0 个', 0, 6) },
      { caption: 'Prefill：并行计算6个输入位置，每层留存6份KV，并据此预测首个输出t7', body: window_(6) + prefill + cache(6) + stats('6 个', 6, 6) },
      { caption: 'Decode：处理t7，只新算本位置。6个历史+本步1个共7个位置参与注意力，留存7份KV并预测t8', body: window_(7, 6) + attend(6, 7) + cache(7, 6) + stats('1 个', 7, 7) },
      { caption: '处理t8：仍只新算1个位置，可见8个位置，留存8份KV并预测t9', body: window_(8, 7) + attend(7, 8) + cache(8, 7) + stats('1 个', 8, 8) },
      { caption: '若处理t10，已有10个位置；不能把t11再装入当前窗口。实际停止时末个输出未必已入KV', body: window_(10, 9) + attend(9, 10) + cache(10, 9) + stats('1 个', 10, 10) },
    ],
  });
};
