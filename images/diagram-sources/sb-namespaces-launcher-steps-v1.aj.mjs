export const meta = {
  name: 'sb-namespaces-launcher-steps-v1',
  article: 'project/agent-sandbox/sb-namespaces.md',
  alt: 'mini 沙箱启动器的八个步骤：宿主拉起启动器后，第一步 unshare 新建用户、挂载、PID、网络、UTS、IPC 命名空间；第二步写 uid 映射；第三步 fork，孩子成为新 PID 命名空间里的 1 号进程，并设置父进程死亡信号；第四步搭根文件系统；第五步 pivot_root 换根并卸掉旧根；第六步拉起回环网卡；第七步 1 号进程再 fork，自己留下收僵尸进程；第八步孙子进程设资源上限、清空特权、装 seccomp，最后 exec 成执行守护。前六步属于本章，第八步在后两章展开。',
};

export default (k) => {
  const s = [];
  const bw = 200, bh = 84, gx = 26;
  const xs = [40, 40 + bw + gx, 40 + 2 * (bw + gx), 40 + 3 * (bw + gx)];
  const row1 = 150, row2 = 300;
  const top = [
    ['① unshare', '六个命名空间'],
    ['② 写 uid 映射', '沙箱 root = 宿主普通用户'],
    ['③ fork', '孩子成为 1 号进程\n宿主侧一死它就死'],
    ['④ 搭根文件系统', '内存盘 + 只读系统目录'],
  ];
  const bottom = [
    ['⑧ 收紧后变成执行守护', '资源上限 · 清空特权\nseccomp 过滤器'],
    ['⑦ 再 fork', '1 号进程留下收僵尸'],
    ['⑥ 拉起回环网卡', '只有 lo，出不去'],
    ['⑤ pivot_root', '换根，卸掉宿主文件树'],
  ];
  top.forEach(([t, sub], i) => s.push(k.box({ x: xs[i], y: row1, w: bw, h: bh, title: t, sub, titleSize: 'body', tone: 'accent' })));
  bottom.forEach(([t, sub], i) => s.push(k.box({ x: xs[i], y: row2, w: bw, h: bh, title: t, sub, titleSize: 'body', tone: i < 2 ? 'info' : 'accent', strong: i === 0 })));
  for (let i = 0; i < 3; i++) {
    s.push(k.arrow({ points: [[xs[i] + bw, row1 + bh / 2], [xs[i + 1], row1 + bh / 2]] }));
    s.push(k.arrow({ points: [[xs[i + 1], row2 + bh / 2], [xs[i] + bw, row2 + bh / 2]] }));
  }
  s.push(k.arrow({ points: [[xs[3] + bw / 2, row1 + bh], [xs[3] + bw / 2, row2]] }));
  s.push(k.legend({ x: 40, y: 420, items: [{ tone: 'accent', label: '本章：决定看得见什么' }, { tone: 'info', label: '后两章：决定能做什么、能用多少' }] }));
  s.push(k.note({ x: 40, y: 450, w: 880, lead: '失败时：', text: '任何一步出错都写出 {"event":"fatal","step":…}，宿主据此说清卡在哪一步' }));
  return k.figure({
    h: 530,
    title: '启动器把自己关进笼子的八步',
    subtitle: '顺序不能乱：每一步都依赖上一步拿到的权限',
    body: s.join(''),
  });
};
