export const meta = {
  name: 'api-versioning-deprecation-lifecycle-v2',
  article: 'knowledge/backend/api/api-versioning.md',
  alt: 'API 版本管理与弃用生命周期。客户端显式选择版本，请求分别路由到 /v1/orders（稳定版）和 /v2/orders（新契约），两版共享业务层，中间用兼容适配层转换新旧表示。v1 的生命周期：稳定运行；宣布弃用，加 Deprecation 响应头并在文档和通知里说明；给出 Sunset 日期，用 Sunset 响应头写明截止时间；迁移窗口里看各客户端的调用量，逐个联系迁移；到日期按计划下线。选择版本的方式有三种：URL 路径 /v1/ 直观、好调试；请求头让 URL 保持干净，但要在文档里说明；media type 在 Accept 里带版本，最贴近 HTTP 语义。SemVer 不能直接等同 HTTP API 兼容：只有破坏性变更才需要新的大版本，新增可选字段不用',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 180, h: 84, title: '客户端', sub: '显式选择版本', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[220, 150], [250, 150], [250, 135], [280, 135]] }));
  s.push(k.arrow({ points: [[220, 176], [250, 176], [250, 197], [280, 197]] }));
  s.push(k.box({ x: 280, y: 106, w: 300, h: 58, title: '/v1/orders', sub: '稳定版', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 280, y: 168, w: 300, h: 58, title: '/v2/orders', sub: '新契约', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[580, 135], [610, 135], [610, 162], [640, 162]] }));
  s.push(k.arrow({ points: [[580, 197], [610, 197], [610, 162], [640, 162]] }));
  s.push(k.box({ x: 640, y: 120, w: 280, h: 84, title: '共享业务层', sub: '兼容适配层\n转换新旧表示', titleSize: 'label', tone: 'info' }));
  s.push(k.text({ x: 40, y: 270, text: 'v1 的弃用生命周期：', size: 'label', tone: 'muted' }));
  const st = [['稳定运行', 'v1 stable', 'muted'], ['宣布弃用', 'Deprecation 头\n文档 · 通知', 'warn'], ['Sunset 日期', 'Sunset 头\n写明截止时间', 'warn'], ['迁移窗口', '看调用量\n逐个联系', 'info'], ['下线', '按日期关闭', 'bad']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 284, w: 160, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 326], [x + 180, 326]] }));
  });
  [['URL 路径', '/v1/ 直观\n好调试', 'muted'], ['请求头', 'URL 保持干净\n要在文档里说明', 'muted'], ['media type', 'Accept 里带版本\n最贴近 HTTP', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 398, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 620,
    title: 'API 版本管理：新旧并行，旧版按时间表退场',
    subtitle: '消费方无法同时升级，版本是给他们的迁移时间',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: 'SemVer ≠ HTTP 兼容：', text: '只有破坏性变更才需要新大版本，新增可选字段不用。' }),
  });
};
