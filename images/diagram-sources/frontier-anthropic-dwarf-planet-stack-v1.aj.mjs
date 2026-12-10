export const meta = {
  name: 'frontier-anthropic-dwarf-planet-stack-v1',
  article: 'knowledge/frontier/frontier-anthropic-dwarf-planet.md',
  alt: '「平移叠加」怎么找暗弱的天体。TESS 望远镜对同一片天区 27 天里拍了 1,000 多张照片，单张里矮行星太暗看不见。先把不动的恒星减掉，再假设天体沿某条路径移动，把每张照片按这条路径挪一下再叠起来：路径猜对了，暗弱的光点就会叠亮。因为不知道它往哪走、走多快，Claude 对每片天区试了最多 25,000 条路径。最难的是减恒星：残留的星光碰巧排成一线，会假装成移动的天体。',
};

export default (k) => {
  const s = [];
  const steps = [
    ['① 1,000 多张照片', '同一片天区，拍了 27 天', 'info'],
    ['② 减掉恒星', '恒星不动，先抹掉', 'warn'],
    ['③ 猜一条路径', '按路径挪动每张照片', 'info'],
    ['④ 叠起来', '猜对了，暗点就变亮', 'ok'],
  ];
  steps.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 225;
    s.push(k.box({ x, y: 140, w: 195, h: 76, title: t, titleSize: 'heading', sub, tone, strong: i === 3 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 195, 178], [x + 225, 178]] }));
  });
  s.push(k.panel({ x: 40, y: 260, w: 420, h: 150, label: '为什么要猜那么多条', tone: 'accent' }));
  s.push(k.text({ x: 64, y: 322, text: '不知道它往哪走、走多快', size: 'body' }));
  s.push(k.text({ x: 64, y: 360, text: '每片天区试了最多 25,000 条路径', size: 'body', weight: 700 }));
  s.push(k.panel({ x: 500, y: 260, w: 420, h: 150, label: '最难的一步', tone: 'bad' }));
  s.push(k.text({ x: 524, y: 322, text: '恒星没减干净，残光碰巧连成线', size: 'body' }));
  s.push(k.text({ x: 524, y: 360, text: '就会假装成一个移动的天体', size: 'body' }));

  return k.figure({
    h: 560,
    title: '把 1,000 张照片叠起来，暗星就亮了',
    subtitle: '「平移叠加」：天文学家找暗弱天体的老办法，Claude 自己写了一遍',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '类比：', text: '像跟拍一辆车：镜头跟着车动，车清楚了，背景就糊了。' }),
  });
};
