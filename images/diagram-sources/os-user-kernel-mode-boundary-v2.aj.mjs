export const meta = {
  name: 'os-user-kernel-mode-boundary-v2',
  article: 'knowledge/cs/os/os-user-kernel-mode.md',
  alt: '用户态与内核态的边界和三种入口。用户态运行应用代码，可以计算、访问自己的虚拟内存；strlen 这样的库函数全程在用户态，不进内核；printf 先写用户态缓冲区，刷新时才调用 write 进入内核。进入内核有三类入口：系统调用是应用主动请求，同步发生，内核校验参数后访问文件、网络等资源，返回到下一条指令并带回返回值；异常是当前指令同步触发的，比如缺页、除零，内核补好映射后重新执行这条指令，非法访问则给进程发信号；硬件中断来自时钟、网卡等外部设备，异步到达，内核保存现场、做最少的处理，把后续工作延后，然后回到被打断的地方',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 110, w: 880, h: 130, label: '用户态（低特权）' }));
  [['应用代码', '计算 · 访问自己的内存', 'info'], ['strlen', '纯用户态，不进内核', 'ok'], ['printf', '先写用户缓冲，刷新才 write', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 60 + i * 290, y: 144, w: 260, h: 76, title: t, sub, titleSize: 'label', tone })));
  const ent = [[220, '① 系统调用', '主动请求 · 同步', 'accent'], [480, '② 异常 / 缺页', '当前指令触发 · 同步', 'warn'], [770, '③ 硬件中断', '外部设备 · 异步', 'bad']];
  ent.forEach(([x, t, sub, tone]) => {
    s.push(k.arrow({ points: [[x, 240], [x, 370]], tone }));
    s.push(k.text({ x: x + 12, y: 294, text: t, size: 'label', tone }));
    s.push(k.text({ x: x + 12, y: 318, text: sub, size: 'label', tone: 'muted' }));
  });
  s.push(k.panel({ x: 40, y: 330, w: 880, h: 166, label: '内核态（高特权）' }));
  [['系统调用处理', '校验参数\n访问文件 · 网络\n返回下一条指令', 'accent'], ['异常处理', '缺页就补映射\n修好后重执行该指令\n非法访问发信号', 'warn'], ['中断处理', '保存现场\n后续工作延后\n回到被打断处', 'bad']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 60 + i * 290, y: 370, w: 260, h: 112, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 640,
    title: '用户态与内核态：三种方式进入内核',
    subtitle: '普通程序不能直接执行特权指令，要经过受控入口',
    body: s.join('') + k.note({ x: 40, y: 528, w: 880, h: 64, lead: '库函数不一定进内核：', text: 'strlen 全在用户态，printf 刷新缓冲时才调 write。' }),
  });
};
