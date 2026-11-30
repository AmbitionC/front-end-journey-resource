export const meta = {
  name: 'frontier-anthropic-scion-vs-git-v1',
  article: 'knowledge/frontier/frontier-anthropic-scion-source-control.md',
  alt: 'git 和 Scion 的对比：git 是分布式的，每次克隆都拿到完整仓库，可以离线工作；但 Anthropic 的仓库历史接近 100 GB，CI 每天要检出约 2500 万次，全靠 git 拉取会产生巨量流量，只能靠几百个镜像硬撑。Scion 是中心化的，因为几乎所有客户端都是一直在线的 Agent 和任务：提交、合并、变基都在服务器上完成，客户端只按需下载用到的文件，很多 CI 任务直接调接口，根本不用检出代码。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 340, label: 'git：每个人都有一份完整的库', tone: 'bad' }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 340, label: 'Scion：库只在服务器上', tone: 'accent' }));
  s.push(k.box({ x: 150, y: 166, w: 200, h: 56, title: '中心仓库', titleSize: 'body', tone: 'muted' }));
  [0, 1, 2].forEach((i) => {
    const x = 66 + i * 128;
    s.push(k.arrow({ points: [[x + 56, 222], [x + 56, 262]], tone: 'bad' }));
    s.push(k.box({ x, y: 262, w: 112, h: 56, title: '完整副本', titleSize: 'label', tone: 'bad' }));
  });
  s.push(k.text({ x: 66, y: 356, text: '历史近 100 GB，检出一次 25 GB 以上', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 66, y: 386, text: 'CI 每天约 2500 万次检出', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 66, y: 416, text: '靠几百个镜像硬撑，越撑越吃力', size: 'label', tone: 'bad', weight: 600 }));
  s.push(k.box({ x: 610, y: 166, w: 200, h: 56, title: 'Scion 服务器', titleSize: 'body', tone: 'accent', strong: true }));
  s.push(k.text({ x: 710, y: 248, text: '提交 · 合并 · 变基 · blame 都在这里算', size: 'label', tone: 'accent', anchor: 'middle' }));
  [['按需取文件', 526], ['只调接口', 656], ['只要 diff', 786]].forEach(([t, x]) => {
    s.push(k.arrow({ points: [[x + 56, 262], [x + 56, 290]], tone: 'accent' }));
    s.push(k.box({ x, y: 290, w: 112, h: 56, title: t, titleSize: 'label', tone: 'muted' }));
  });
  s.push(k.text({ x: 526, y: 386, text: '客户端很「薄」：不存完整库，也不用推送', size: 'label', tone: 'sec' }));
  s.push(k.text({ x: 526, y: 416, text: '检出从几分钟变成几秒', size: 'label', tone: 'accent', weight: 600 }));
  return k.figure({
    h: 590,
    title: '为什么放弃 git：客户端全是一直在线的 Agent',
    subtitle: 'git 为离线协作设计；Anthropic 的仓库几乎只被在线的 Agent 和 CI 访问',
    body: s.join('') + k.note({ x: 40, y: 496, w: 880, h: 64, lead: '作者原话的意思：', text: 'Scion 不是 git 的通用替代，只对超大规模的单体仓库才有意义。' }),
  });
};
