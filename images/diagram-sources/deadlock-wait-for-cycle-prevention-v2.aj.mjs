export const meta = {
  name: 'deadlock-wait-for-cycle-prevention-v2',
  article: 'knowledge/cs/os/os-deadlock.md',
  alt: '死锁的等待环与应对。两个线程两把锁：T1 持有 L1、等待 L2；T2 持有 L2、等待 L1，形成一个等待环，谁也走不下去。死锁需要四个必要条件同时成立：互斥、持有并等待、不可剥夺、循环等待，破坏任意一个就不会死锁。三种应对思路：预防，比如规定全局加锁顺序（都先拿编号小的锁），破坏循环等待；避免，分配前检查系统是否仍处于安全状态，如银行家算法；检测与恢复，找出等待环后回滚或终止其中一个，数据库就是检测到死锁后回滚一个事务。工程上最常用的是固定加锁顺序、tryLock 加超时失败后释放已持有的锁、缩小锁的范围',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 160, h: 58, title: '线程 T1', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 440, y: 130, w: 160, h: 58, title: '锁 L2', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 440, y: 270, w: 160, h: 58, title: '线程 T2', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 270, w: 160, h: 58, title: '锁 L1', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[200, 159], [440, 159]], tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[520, 188], [520, 270]] }));
  s.push(k.arrow({ points: [[440, 299], [200, 299]], tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[120, 270], [120, 188]] }));
  s.push(k.text({ x: 280, y: 146, text: '等待', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 280, y: 326, text: '等待', size: 'label', tone: 'bad' }));
  s.push(k.text({ x: 132, y: 234, text: '被 T1 持有', size: 'label', tone: 'muted' }));
  s.push(k.text({ x: 532, y: 234, text: '被 T2 持有', size: 'label', tone: 'muted' }));
  s.push(k.box({ x: 680, y: 130, w: 240, h: 198, title: '四个必要条件', sub: '互斥\n持有并等待\n不可剥夺\n循环等待\n破坏任意一个即可', titleSize: 'label', tone: 'warn' }));
  const st = [['预防', '全局加锁顺序\n破坏循环等待', 'ok'], ['避免', '分配前检查安全状态\n银行家算法', 'info'], ['检测与恢复', '找出等待环\n回滚其中一个事务', 'muted']];
  st.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 370, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 590,
    title: '死锁：互相等对方手里的锁，形成等待环',
    subtitle: 'T1 持有 L1 等 L2，T2 持有 L2 等 L1，谁也走不下去',
    body: s.join('') + k.note({ x: 40, y: 486, w: 880, h: 64, lead: '工程上最常用：', text: '固定加锁顺序、tryLock 加超时、缩小锁的范围。' }),
  });
};
