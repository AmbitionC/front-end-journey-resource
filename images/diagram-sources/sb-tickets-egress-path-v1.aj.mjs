export const meta = {
  name: 'sb-tickets-egress-path-v1',
  article: 'project/agent-sandbox/sb-tickets.md',
  alt: '凭票出站的路径：控制面签一张票据，写明能连的域名、哪个域名由宿主带凭证、最多跑多久；沙箱里没有网卡，代码的请求经 HTTP_PROXY 发到回环 3128 口，执行守护原样转进宿主上的 Unix 套接字；宿主出站代理按票据依次检查票据是否过期、是不是直连 IP、域名在不在票里、端口是不是 80 或 443、解析结果是不是内网地址；全部通过才连外网，给了凭证的域名由代理升级成 HTTPS 并加上 Authorization；任何一项不过就返回 403；放行和拒绝都写进审计。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 120, w: 260, h: 330, label: '沙箱（只有回环）' }));
  s.push(k.box({ x: 60, y: 160, w: 220, h: 64, titleSize: 'body', title: '代码：urlopen(...)', sub: '代理设成 127.0.0.1:3128', tone: 'muted' }));
  s.push(k.arrow({ points: [[170, 224], [170, 260]] }));
  s.push(k.box({ x: 60, y: 262, w: 220, h: 64, titleSize: 'body', title: '执行守护：3128 口', sub: '原样转进宿主的 Unix 套接字', tone: 'muted' }));
  s.push(k.box({ x: 60, y: 366, w: 220, h: 64, titleSize: 'body', title: '直接连外网 IP', sub: '没有网卡，没有路由', tone: 'bad', dashed: true }));
  s.push(k.panel({ x: 340, y: 120, w: 580, h: 330, label: '宿主' }));
  s.push(k.arrow({ points: [[280, 294], [372, 294]], tone: 'accent' }));
  s.push(k.box({ x: 374, y: 160, w: 250, h: 260, title: '', tone: 'accent', strong: true }));
  s.push(k.text({ x: 394, y: 194, text: '出站代理按票检查', size: 'body', weight: 600 }));
  ['票据过期了吗', '是不是直连 IP', '域名在不在票里', '端口是 80 / 443 吗', '解析到内网了吗（重绑定）'].forEach((t, i) => {
    s.push(k.text({ x: 394, y: 236 + i * 36, text: `${i + 1}. ${t}`, size: 'label' }));
  });
  s.push(k.box({ x: 660, y: 140, w: 240, h: 64, titleSize: 'body', title: '控制面签的票据', sub: '域名、凭证名、最长运行时间', tone: 'info' }));
  s.push(k.arrow({ points: [[660, 172], [626, 172]], tone: 'info' }));
  s.push(k.box({ x: 660, y: 238, w: 240, h: 64, titleSize: 'body', title: '全过：连外网', sub: '带凭证的域名升级 HTTPS 加头', tone: 'ok' }));
  s.push(k.arrow({ points: [[624, 270], [658, 270]], tone: 'ok' }));
  s.push(k.box({ x: 660, y: 330, w: 240, h: 64, titleSize: 'body', title: '任一不过：403', sub: '原因写进响应和审计', tone: 'bad' }));
  s.push(k.arrow({ points: [[624, 362], [658, 362]], tone: 'bad' }));
  s.push(k.note({ x: 40, y: 480, w: 880, lead: '规则在宿主这边：', text: '沙箱里的代码绕不过、改不了；凭证的值只在宿主，沙箱里只看得到名字' }));
  return k.figure({
    h: 560,
    title: '凭票出站：沙箱只有一根管子，放不放由宿主按票判',
    subtitle: '一张票对应一个代理、一份审计，分叉出来的孩子共用同一张票',
    body: s.join(''),
  });
};
