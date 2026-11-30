import still, { meta as base } from './algorithm-complexity-growth-v1.aj.mjs';

export const meta = {
  name: 'algorithm-complexity-growth-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '横轴是输入规模 n，纵轴是操作次数，两轴都按 10 倍刻度',
    'n = 100 万时，O(n²) 约一万亿次，不可接受',
    'O(n log n) 约两千万次',
    'O(n) 一百万次',
    'Big-O 只说增长趋势；对象分配、缓存命中、GC 和 I/O 仍要实测',
  ],
  at: [1,2,2,2,3,3,4,4,5],
}));
