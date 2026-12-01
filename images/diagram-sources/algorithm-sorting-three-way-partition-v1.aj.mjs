export const meta = {
  name: 'algorithm-sorting-three-way-partition-v1',
  article: 'knowledge/cs/algorithm/algorithm-sorting.md',
  alt: '三向快速排序中，枢轴为3，先把待检的5与右端1交换且不移动i，再把换来的1移到小于区，最终待检区间为空',
};

export default k => k.figure({
  h: 800,
  title: '三向划分：右端换来的值，仍须在 i 处检查',
  subtitle: '固定 pivot = 3；仅推演一次划分中的两个步骤，不代表数组已经全部排好序',
  body: [
    k.text({ x: 40, y: 128, text: '① 当前待检区间 i..gt 含 5 和 1', size: 'heading' }),
    k.cells({ x: 60, y: 158, cw: 72, ch: 42, values: [1,2,3,3,5,1,6], mark: {0:'accent',1:'accent',2:'info',3:'info',4:'warn',5:'warn'}, pointers: [{i:2,label:'lt',tone:'accent'},{i:4,label:'i',tone:'warn'},{i:5,label:'gt',tone:'warn'}] }),
    k.box({ x: 630, y: 158, w: 290, h: 84, title: 'a[i] = 5 > pivot', sub: '交换 i 与 gt，再令 gt--', titleSize: 'body', tone: 'warn' }),
    k.text({ x: 40, y: 318, text: '② 换来的 1 尚未分类，i 不动', size: 'heading' }),
    k.cells({ x: 60, y: 348, cw: 72, ch: 42, values: [1,2,3,3,1,5,6], mark: {0:'accent',1:'accent',2:'info',3:'info',4:'warn'}, pointers: [{i:2,label:'lt',tone:'accent'},{i:4,label:'i = gt',tone:'warn'}] }),
    k.box({ x: 630, y: 348, w: 290, h: 84, title: 'a[i] = 1 < pivot', sub: '交换 lt 与 i，再令两者前移', titleSize: 'body', tone: 'accent' }),
    k.text({ x: 40, y: 508, text: '③ i = 5 > gt = 4，待检区间为空', size: 'heading' }),
    k.cells({ x: 60, y: 538, cw: 72, ch: 42, values: [1,2,1,3,3,5,6], mark: {0:'accent',1:'accent',2:'accent',3:'info',4:'info'}, pointers: [{i:3,label:'lt',tone:'accent'},{i:4,label:'gt',tone:'muted'},{i:5,label:'i',tone:'warn'}] }),
    k.box({ x: 630, y: 538, w: 290, h: 84, title: '左右两段还须递归排序', sub: '中间等于 pivot 的部分已归类', titleSize: 'body', tone: 'info' }),
    k.legend({ x: 60, y: 690, items: [{tone:'accent',label:'小于 pivot'},{tone:'info',label:'等于 pivot'},{tone:'warn',label:'尚未检查'},{tone:'line',label:'大于 pivot'}], gap: 20 }),
    k.note({ x: 40, y: 730, w: 880, h: 46, lead: '不变量：', text: '小于区 | 等于区 | 待检区 i..gt | 大于区；每一步都缩小待检区。' }),
  ].join(''),
});
