export const meta = {
  name: 'dvc-data-version-pipeline-dag-v2',
  article: 'knowledge/data/pipeline/dvc-basics.md',
  alt: 'DVC 如何给数据做版本管理。Git 仓库保存代码、dvc.yaml 和 .dvc 指针文件，指针里只记数据的哈希；DVC 缓存和远端存储保存大文件本体，按内容哈希寻址。Commit A 的 data.dvc 记录哈希 3f2a，指向旧版数据集对象；Commit B 记录哈希 9c1e，指向新版数据集对象。流水线写在 dvc.yaml 里，只重跑受影响的阶段：raw 没变，跳过；prepare 的脚本改了，重跑；train 的依赖变了，重跑；metrics 重新计算。git checkout 切换代码，dvc checkout 按指针把对应版本的数据拉回来',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 130, w: 400, h: 84, title: 'Git 仓库', sub: '代码 · dvc.yaml · .dvc 指针文件\n指针里只记数据的哈希', titleSize: 'label', tone: 'info', strong: true }));
  s.push(k.arrow({ points: [[440, 172], [520, 172]] }));
  s.push(k.box({ x: 520, y: 130, w: 400, h: 84, title: 'DVC 缓存 / 远端存储', sub: '大文件本体\n按内容哈希寻址', titleSize: 'label', tone: 'accent', strong: true }));
  [['Commit A', 'data.dvc\nmd5: 3f2a', 'muted'], ['对象 3f2a', '旧版数据集', 'muted'], ['Commit B', 'data.dvc\nmd5: 9c1e', 'info'], ['对象 9c1e', '新版数据集', 'accent']].forEach(([t, sub, tone], i) => {
    const x = i < 2 ? 40 + i * 240 : 520 + (i - 2) * 240;
    s.push(k.box({ x, y: 250, w: 160, h: 84, title: t, sub, titleSize: 'label', tone }));
  });
  s.push(k.arrow({ points: [[200, 292], [280, 292]] }));
  s.push(k.arrow({ points: [[680, 292], [760, 292]] }));
  s.push(k.panel({ x: 40, y: 370, w: 880, h: 140, label: '流水线 dvc.yaml：只重跑受影响的阶段' }));
  [['raw', '没变：跳过', 'muted'], ['prepare', '脚本改了：重跑', 'warn'], ['train', '依赖变了：重跑', 'warn'], ['metrics', '重新计算', 'ok']].forEach(([t, sub, tone], i) => {
    const x = 56 + i * 216;
    s.push(k.box({ x, y: 412, w: 200, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x + 200, 454], [x + 216, 454]] }));
  });

  return k.figure({
    h: 640,
    title: 'DVC：Git 存指针，远端存数据',
    subtitle: '每个提交都能找回当时用的那份数据',
    body: s.join('') + k.note({ x: 40, y: 540, w: 880, h: 64, lead: '切版本：', text: 'git checkout 切代码，dvc checkout 按指针把对应的数据拉回来。' }),
  });
};
