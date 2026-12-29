export const meta = {
  name: 'virtual-memory-page-table-fault-v3',
  article: 'knowledge/cs/os/os-virtual-memory.md',
  alt: '虚拟地址翻译和缺页处理。CPU 给出的是虚拟地址，拆成页号和页内偏移；MMU 先查 TLB，命中就直接得到物理页框号，未命中才遍历多级页表，读出页表项（PTE）里的页框号和标志位，并把结果填回 TLB。物理地址等于物理页框基址加上页内偏移（PFN × 页大小 + 偏移）。如果页表项不存在或权限不符，CPU 触发 page fault，交给内核判断：文件页从磁盘读入页缓存；匿名页首次访问给零页或从 swap 换回；fork 之后父子进程共享只读页，写入时才复制（copy-on-write）；真正的非法访问则发 SIGSEGV。修复后重新执行那条指令。缺页不等于读磁盘，零页、写时复制、页缓存命中都不碰磁盘',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 160, h: 84, title: 'CPU', sub: '虚拟地址\n页号 + 偏移', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[200, 172], [240, 172]] }));
  s.push(k.box({ x: 240, y: 130, w: 180, h: 84, title: 'TLB', sub: '命中：直接得页框\n未命中：走页表', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[420, 172], [460, 172]] }));
  s.push(k.box({ x: 460, y: 130, w: 180, h: 84, title: '多级页表', sub: '逐级查到 PTE\n结果填回 TLB', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[640, 172], [680, 172]] }));
  s.push(k.box({ x: 680, y: 130, w: 240, h: 84, title: '物理地址', sub: '页框基址 + 页内偏移', titleSize: 'label', tone: 'ok', strong: true }));
  s.push(k.arrow({ points: [[330, 130], [330, 112], [800, 112], [800, 130]], tone: 'ok' }));
  s.push(k.text({ x: 500, y: 104, text: 'TLB 命中', size: 'label', tone: 'ok' }));

  s.push(k.arrow({ points: [[550, 214], [550, 254]], tone: 'bad', dashed: true }));
  s.push(k.box({ x: 340, y: 254, w: 420, h: 58, title: 'Page Fault → 内核判断', sub: 'PTE 不存在，或权限不符', titleSize: 'label', tone: 'bad' }));
  const c = [['文件页', '从磁盘读入\n页缓存', 'info'], ['匿名页', '首次访问给零页\n或从 swap 换回', 'muted'], ['写时复制', 'fork 后共享只读页\n写入时才复制', 'warn'], ['非法访问', '发 SIGSEGV\n进程终止', 'bad']];
  c.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.arrow({ points: [[550, 312], [550, 336], [x + 104, 336], [x + 104, 364]], tone: 'muted' }));
    s.push(k.box({ x, y: 364, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
  });

  return k.figure({
    h: 580,
    title: '虚拟内存：先查 TLB，再查页表，缺页交给内核',
    subtitle: '每个进程一套独立的虚拟地址空间，翻译规则存在页表里',
    body: s.join('') + k.note({ x: 40, y: 476, w: 880, h: 64, lead: '缺页不等于读磁盘：', text: '零页、写时复制和页缓存命中都不碰磁盘。' }),
  });
};
