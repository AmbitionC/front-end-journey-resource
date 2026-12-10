export const meta = {
  name: 'frontier-anthropic-dwarf-planet-verify-v1',
  article: 'knowledge/frontier/frontier-anthropic-dwarf-planet.md',
  alt: '从发现到确认是一串交叉验证。Claude 用不到五小时，在 2019 年 12 月的 TESS 照片里第一次发现它。一次发现不算数，Claude 又在 2022、2023 年的 TESS 照片和 ZTF 巡天数据里找到它，再按预测位置在 2010 到 2014 年的 Pan-STARRS 照片里找到。最有力的证据来自人：博士生请教行星专家后，翻出 2019 年 12 月 3 日昴星团望远镜的一张照片，天体正好在预测位置，而这张照片没参与算轨道。最后数据提交给国际小行星中心，目前仍是候选。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 290, label: 'Claude：不到 5 小时', tone: 'info' }));
  [['首次发现', '2019 年 12 月的 TESS 照片'], ['再次找到', '2022、2023 年 TESS + ZTF 巡天'], ['往前追', '2010–2014 年 Pan-STARRS 照片']].forEach(([a, b], i) => {
    const y = 196 + i * 70;
    s.push(k.text({ x: 64, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 64, y: y + 28, text: b, size: 'label', tone: 'sec' }));
  });
  s.push(k.arrow({ points: [[460, 275], [500, 275]] }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 290, label: '人：找专家、找独立证据', tone: 'ok' }));
  [['请教行星专家', '专家建议再翻别的望远镜档案'], ['独立证据', '2019 年昴星团望远镜照片，正好在预测位置'], ['提交登记', '国际小行星中心，目前仍是候选']].forEach(([a, b], i) => {
    const y = 196 + i * 70;
    s.push(k.text({ x: 524, y, text: a, size: 'body', weight: 700 }));
    s.push(k.text({ x: 524, y: y + 28, text: b, size: 'label', tone: 'sec' }));
  });

  return k.figure({
    h: 580,
    title: '一次发现不算数，要换数据再找到',
    subtitle: 'Claude 负责找和复现，人负责找独立证据和对外确认',
    body: s.join('') + k.note({ x: 40, y: 450, w: 880, h: 64, lead: '为什么昴星团那张最关键：', text: '它没参与算轨道，等于一次「盲测」。' }),
  });
};
