export const meta = {
  name: 'algorithm-array-quickselect-steps-v1',
  article: 'knowledge/data-structure/algorithm/algorithm-array.md',
  alt: 'Quickselect 在 [7,2,9,4,5] 中找下标 3 的元素（第 4 小）：第一次以末元素 5 为枢轴划分得到 [2,4,5,7,9]，枢轴秩 2 小于目标 3，只留右边；第二次在 [7,9] 以 9 为枢轴，秩 4 大于目标，只留左边；剩下下标 3 的 7 即答案',
};
const ROW = (k, y, label, sub, values, mark, dim, ptr) => [
  k.text({ x: 40, y: y + 20, text: label, size: 'body', weight: 600 }),
  k.text({ x: 40, y: y + 46, text: sub, size: 'label', tone: 'muted' }),
  k.cells({ x: 380, y, values, cw: 72, ch: 52, mark, dim, pointers: ptr ? [ptr] : [] }),
].join('');
export default (k) => k.figure({
  h: 664,
  title: 'Quickselect：每次划分只留目标所在的一侧',
  subtitle: '找下标 3（第 4 小）；Lomuto 划分，取区间末元素作枢轴',
  body: [
    ROW(k, 130, '原数组', '目标下标 3', [7, 2, 9, 4, 5], { 4: 'info' }, [], { i: 4, label: '枢轴 5', tone: 'info', side: 'top' }),
    ROW(k, 284, '第 1 次划分', '枢轴落在下标 2 < 3，只留右边', [2, 4, 5, 7, 9], { 2: 'accent', 4: 'info' }, [0, 1, 2], { i: 4, label: '下一枢轴 9', tone: 'info', side: 'top' }),
    ROW(k, 400, '第 2 次划分', '枢轴落在下标 4 > 3，只留左边', [2, 4, 5, 7, 9], { 4: 'accent' }, [0, 1, 2, 4]),
    ROW(k, 500, '命中', '区间只剩下标 3', [2, 4, 5, 7, 9], { 3: 'ok' }, [0, 1, 2, 4]),
    k.note({ x: 40, y: 590, w: 880, h: 52, lead: '期望 O(n)，最坏 O(n²)：', text: '固定取末元素，遇到有序或大量重复值会退化；随机选枢轴可缓解。' }),
  ].join(''),
});
