export const meta = {
  name: 'jupyter-reproducible-notebook-pipeline-v2',
  article: 'knowledge/data/analysis/jupyter-practices.md',
  alt: '可复现与不可复现的 Notebook 对比。上半部分：输入数据和运行环境都锁定版本，密钥只从环境变量注入，在一个干净的 Kernel 里按 Cell 1、Cell 2、Cell 3 的顺序执行，得到输出产物，并能用 nbconvert 在 CI 里从头重建。下半部分：Kernel 没有重启，里面还残留着上次运行剩下的变量，Cell 又按 3、1、2 的乱序执行，输出的结果取决于执行历史而不是代码本身，别人无法复现。检查办法是重启 Kernel 后从头跑一遍，结果对得上才算数',
};

export default (k) => {
  const s = [];
  const cells = (y, h, names, tone) => names.forEach((n, i) => {
    const x = 392 + i * 98;
    s.push(k.box({ x, y, w: 80, h, title: n, titleSize: 'label', tone }));
    s.push(k.arrow({ points: [[x - 18, y + h / 2], [x, y + h / 2]], tone: tone === 'bad' ? 'bad' : 'line' }));
  });
  // 可复现
  s.push(k.panel({ x: 40, y: 108, w: 880, h: 236, label: '可复现：干净 Kernel，从头按顺序跑', tone: 'ok' }));
  [['输入数据', '锁定版本'], ['运行环境', '锁定依赖'], ['密钥', '只走环境变量']].forEach(([t, sub], i) => {
    const y = 152 + i * 62;
    s.push(k.box({ x: 60, y, w: 160, h: 54, title: `${t}：${sub}`, titleSize: 'label', tone: i === 2 ? 'warn' : 'info' }));
    s.push(k.arrow({ points: [[220, y + 27], [250, y + 27]] }));
  });
  s.push(k.box({ x: 250, y: 152, w: 124, h: 178, title: '干净', sub: 'Kernel', titleSize: 'label', tone: 'ok', strong: true }));
  cells(211, 60, ['Cell 1', 'Cell 2', 'Cell 3'], 'default');
  s.push(k.arrow({ points: [[666, 241], [686, 241]] }));
  s.push(k.box({ x: 686, y: 211, w: 96, h: 60, title: '输出产物', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[782, 241], [800, 241]] }));
  s.push(k.box({ x: 800, y: 196, w: 104, h: 90, title: 'CI 重建', sub: 'nbconvert', titleSize: 'label', tone: 'accent' }));
  // 不可复现
  s.push(k.panel({ x: 40, y: 368, w: 880, h: 172, label: '不可复现：旧 Kernel 没重启，Cell 乱序跑', tone: 'bad' }));
  s.push(k.box({ x: 60, y: 420, w: 160, h: 90, title: '残留变量', sub: '上次跑剩下的', titleSize: 'label', tone: 'bad', dashed: true }));
  s.push(k.arrow({ points: [[220, 465], [250, 465]], dashed: true, tone: 'bad' }));
  s.push(k.box({ x: 250, y: 420, w: 124, h: 90, title: '未重启', sub: 'Kernel', titleSize: 'label', tone: 'bad' }));
  cells(435, 60, ['Cell 3', 'Cell 1', 'Cell 2'], 'bad');
  s.push(k.arrow({ points: [[666, 465], [686, 465]], tone: 'bad' }));
  s.push(k.box({ x: 686, y: 435, w: 96, h: 60, title: '输出产物', titleSize: 'label', tone: 'default' }));
  s.push(k.arrow({ points: [[782, 465], [800, 465]], tone: 'bad' }));
  s.push(k.box({ x: 800, y: 420, w: 104, h: 90, title: '不可复现', sub: '看执行历史', titleSize: 'label', tone: 'bad', strong: true }));

  return k.figure({
    h: 660,
    title: 'Notebook 可复现：结果要靠代码，不靠运行历史',
    subtitle: '同样三段代码，顺序和残留状态不同，结果就可能不同',
    body: s.join('') + k.note({ x: 40, y: 568, w: 880, h: 52, lead: '检查办法：', text: '重启 Kernel 后从头跑一遍，结果对得上才算数。' }),
  });
};
