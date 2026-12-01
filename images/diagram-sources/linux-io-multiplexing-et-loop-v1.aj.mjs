export const meta = {
  name: 'linux-io-multiplexing-et-loop-v1',
  article: 'knowledge/cs/os/linux-io-multiplexing.md',
  alt: '非阻塞 fd 在边缘触发 ET 模式下的读取主路径：epoll_wait 报可读后循环 read，返回大于 0 就保存并解析字节然后继续读，返回 EAGAIN 说明本轮读空才回去等待新事件，返回 0 是对端关闭写方向的 EOF，其他错误按连接生命周期处理',
};
export default (k) => k.figure({
  h: 560,
  title: 'ET 模式读取：一直读到 EAGAIN 才能回去等',
  subtitle: '非阻塞 fd + EPOLLET；省略 EINTR 分支（按取消策略重试或退出）',
  body: [
    k.box({ x: 40, y: 140, w: 220, h: 72, title: 'epoll_wait', sub: '等新的可读事件', tone: 'muted' }),
    k.box({ x: 330, y: 140, w: 300, h: 72, title: 'n = read(fd, buf)', tone: 'info' }),
    k.arrow({ points: [[260, 176], [330, 176]], label: '可读' }),
    ...[[140, 'EAGAIN'], [370, 'n > 0'], [600, 'n = 0'], [825, '其他错误']].map(([cx]) => k.arrow({ points: [[480, 212], [480, 260], [cx, 260], [cx, 300]] })),
    k.box({ x: 40, y: 300, w: 200, h: 96, title: 'EAGAIN', sub: '这一轮读空了', tone: 'ok' }),
    k.box({ x: 270, y: 300, w: 200, h: 96, title: 'n > 0', sub: '存入缓冲、解析\n没到预算就接着读', tone: 'accent' }),
    k.box({ x: 500, y: 300, w: 200, h: 96, title: 'n = 0（EOF）', sub: '对端关了写方向\n按协议收尾', tone: 'warn' }),
    k.box({ x: 730, y: 300, w: 190, h: 96, title: '其他错误', sub: '记录并关闭连接', tone: 'bad' }),
    k.arrow({ points: [[100, 300], [100, 212]], tone: 'ok', label: '回去等', labelAt: [88, 238], labelAnchor: 'end' }),
    k.arrow({ points: [[420, 300], [420, 212]], tone: 'accent', label: '继续读', labelAt: [432, 238], labelAnchor: 'start' }),
    k.text({ x: 270, y: 432, text: '本轮预算先用完：记下「还 ready」，下轮接着读，不能干等新事件', size: 'label', tone: 'sec' }),
    k.note({ x: 40, y: 466, w: 880, h: 56, lead: 'ET 只在状态变化时通知一次：', text: '没读空就回去等，剩下的数据可能再也收不到通知。' }),
  ].join(''),
});
