export const meta = {
  name: 'agent-network-egress-policy-path-v2',
  article: 'knowledge/llm/production/agent-network-egress.md',
  alt: 'Agent 网络出口的策略路径。Agent Pod 没有直连互联网的路径，路由和网络策略保证它只能连出口网关，防止自定义 DNS、DoH、代理、IPv6 或裸 IP 绕过。出口默认拒绝，工作负载没有声明需求就不能出站。网关依次检查：DNS 与域名允许列表（规范化完整域名，谨慎用通配符，未知域名阻断）；目的地（裸 IP、私网、云元数据地址阻断）；TLS 与服务身份（证书链、主机名、高风险内部工具用 mTLS）；请求限制（方法、路径、Content-Type、body 大小、速率，超大载荷阻断）；数据分类与目的绑定（受限数据只到批准的服务和区域，密钥永不出站）。模型 API、工具和浏览器走不同路径，浏览器面对开放 Web 用更强隔离。批准的流量也写审计，记录工作负载、Run 和 Trace、域名、解析 IP、TLS 身份、数据分类、字节数和策略版本，不记录敏感 body。策略服务不可用时高风险出口失败即关闭',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 150, w: 150, h: 120, title: 'Agent Pod', sub: '没有直连\n互联网的路径', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[190, 210], [220, 210]] }));
  s.push(k.panel({ x: 220, y: 104, w: 520, h: 220, title: '出口网关（默认拒绝）' }));
  const g = [['DNS', '域名\n允许列表'], ['目的地', '私网\n元数据'], ['TLS', '证书\nmTLS'], ['请求', '方法\n大小'], ['数据', '分类\n目的']];
  g.forEach(([t, sub], i) => {
    const x = 236 + i * 100;
    s.push(k.box({ x, y: 146, w: 90, h: 80, title: t, sub, titleSize: 'label', tone: 'warn' }));
  });
  const bl = ['未知域名', '元数据', '证书不符', '超大载荷', '密钥'];
  bl.forEach((t, i) => {
    const x = 236 + i * 100;
    s.push(k.arrow({ points: [[x + 45, 226], [x + 45, 256]], tone: 'bad' }));
    s.push(k.box({ x, y: 256, w: 90, h: 52, title: t, titleSize: 'label', tone: 'bad', dashed: true }));
  });
  s.push(k.arrow({ points: [[740, 188], [770, 188]], tone: 'ok' }));
  s.push(k.box({ x: 770, y: 120, w: 150, h: 136, title: '批准的服务', sub: '模型 API\n工具\n浏览器隔离', titleSize: 'label', tone: 'ok' }));

  s.push(k.box({ x: 40, y: 344, w: 430, h: 86, title: '审计（批准的也记）', sub: 'Run/Trace · 域名 · 解析 IP\n数据分类 · 字节数 · 策略版本', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 490, y: 344, w: 430, h: 86, title: '为什么 IP 和端口不够', sub: '攻击者也能提供 443；CDN 的同一 IP\n同时承载良性和恶意站点', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 556,
    title: 'Agent 网络出口：只能经过网关，每个检查点都能拦',
    subtitle: '没声明需求的工作负载不能出站',
    body: s.join('') + k.note({ x: 40, y: 452, w: 880, h: 64, lead: '策略服务挂了：', text: '高风险出口失败即关闭；只读低风险服务可按缓存策略短时运行，并记录降级。' }),
  });
};
