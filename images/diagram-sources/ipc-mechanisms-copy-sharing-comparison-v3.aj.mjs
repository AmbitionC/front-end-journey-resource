export const meta = {
  name: 'ipc-mechanisms-copy-sharing-comparison-v3',
  article: 'knowledge/cs/os/os-ipc.md',
  alt: '进程间通信的几种方式。两个进程地址空间相互隔离，要交换数据得经过内核提供的通道：管道是单向字节流，没有消息边界，常见于父子进程继承文件描述符；消息队列在内核里排队，保留每条消息的边界；共享内存把同一块物理页映射进两个进程，减少重复数据复制，有并发冲突访问时需适用同步协议；Unix socket 双向通信，接口和网络 socket 一样，还能传递文件描述符。另外三个：普通信号常用于编号通知，带 siginfo 的信号可附有限信息；信号量不传数据，只管谁能进入临界区；跨主机通信用 TCP socket、HTTP 或 RPC。选型：大数据量用共享内存加同步，需要消息语义用队列或 socket',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 140, h: 316, title: '进程 A', sub: '独立地址空间', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 780, y: 130, w: 140, h: 316, title: '进程 B', sub: '独立地址空间', titleSize: 'label', tone: 'info' }));
  const ch = [['管道 pipe', '单向字节流，没有消息边界', 'muted', false], ['消息队列', '内核里排队，保留每条消息的边界', 'muted', false], ['共享内存', '减少复制，冲突访问需同步', 'warn', true], ['Unix socket', '双向通信，还能传文件描述符', 'accent', true]];
  ch.forEach(([t, sub, tone, both], i) => {
    const y = 130 + i * 84;
    s.push(k.arrow({ points: [[180, y + 32], [220, y + 32]], both }));
    s.push(k.box({ x: 220, y, w: 520, h: 64, title: t, sub, titleSize: 'label', tone }));
    s.push(k.arrow({ points: [[740, y + 32], [780, y + 32]], both }));
  });
  [['信号', '常用编号通知\n可附有限信息', 'muted'], ['信号量', '不传数据\n只管谁能进', 'muted'], ['跨主机', 'TCP socket\nHTTP · RPC', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 478, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 700,
    title: '进程间通信：隔离的地址空间，靠内核通道交换数据',
    subtitle: '区别在于：要不要复制、有没有消息边界、谁负责同步',
    body: s.join('') + k.note({ x: 40, y: 594, w: 880, h: 64, lead: '选型：', text: '大数据量用共享内存加同步，要消息语义用队列或 socket。' }),
  });
};
