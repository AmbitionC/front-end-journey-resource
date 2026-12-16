export const meta = {
  name: 'sb-pool-tradeoff-v1',
  article: 'project/agent-sandbox/sb-pool.md',
  alt: '同一段忽高忽低的 67 个请求、mini 后端上五种做法的对比：左边是命中率，不用池子 0%，固定 1 个 61%，固定 2 个 88%，固定 4 个 100%，自适应 90%；右边是空闲沙箱·秒，分别是 0、23、50、104、51。备得越多命中越高，成本也越高；自适应在命中率和固定 2 个相当时，成本也和它相当。',
};

const rows = [
  ['不用池子', 0, 0, 'muted'],
  ['固定 1', 61, 23, 'info'],
  ['固定 2', 88, 50, 'info'],
  ['固定 4', 100, 104, 'warn'],
  ['自适应', 90, 51, 'accent'],
];

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 118, w: 430, h: 380, label: '命中率（越高越好）' }));
  s.push(k.barChart({ x: 70, y: 190, w: 370, h: 230, max: 110, gap: 12,
    bars: rows.map(([l, hit, , tone]) => ({ label: l, value: Math.max(hit, 1), valueLabel: `${hit}%`, tone })) }));
  s.push(k.panel({ x: 490, y: 118, w: 430, h: 380, label: '空闲沙箱·秒（越低越省）' }));
  s.push(k.barChart({ x: 520, y: 190, w: 370, h: 230, max: 115, gap: 12,
    bars: rows.map(([l, , cost, tone]) => ({ label: l, value: Math.max(cost, 1), valueLabel: `${cost}`, tone })) }));
  s.push(k.note({ x: 40, y: 520, w: 880, lead: '备得越多，命中越高、钱也花得越多：', text: '固定 4 个比固定 2 个多花一倍，只多换来 12 个百分点' }));
  return k.figure({
    h: 600,
    title: '预热池：命中率和成本一起看',
    subtitle: 'GitHub 2 核机器、mini 后端，同一段请求（28 秒 67 个，两波高峰）回放五遍',
    body: s.join(''),
  });
};
