export const meta = {
  name: 'api-schema-validation-contract-pipeline-v2',
  article: 'knowledge/backend/api/api-schema-validation.md',
  alt: '同一份 API 契约贯穿设计、运行时和测试。OpenAPI 契约基于 JSON Schema 2020-12，放在版本控制里作为单一来源。设计时做 lint 和破坏性变更检查，进 CI；运行时做请求解析和结构校验，业务规则另外判断；契约测试里 Provider 测试证明实现符合规范，Consumer 测试证明真实客户端的依赖没被破坏。运行时按顺序检查：先做请求大小、内容类型、解析这类基本限制，再认证，再做结构校验，最后做业务授权；任何一步失败都返回稳定的 Problem Details 错误结构（RFC 9457），包含 type、title、status、detail 和字段错误列表。兼容性：向响应新增可选字段通常兼容，删除、改名、收紧枚举、改变类型都会破坏',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 330, y: 110, w: 300, h: 84, title: 'OpenAPI 契约', sub: 'JSON Schema 2020-12\n版本控制里的单一来源', titleSize: 'label', tone: 'accent', strong: true }));
  const cols = [['设计时', 'lint · 破坏性变更检查\n进 CI', 'info'], ['运行时', '请求解析和结构校验\n业务规则另外判', 'info'], ['契约测试', 'Provider 符合规范\nConsumer 依赖没被破坏', 'info']];
  cols.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 296;
    s.push(k.arrow({ points: [[480, 194], [480, 220], [x + 144, 220], [x + 144, 246]] }));
    s.push(k.box({ x, y: 246, w: 288, h: 84, title: t, sub, titleSize: 'label', tone }));
  });
  s.push(k.text({ x: 40, y: 368, text: '运行时按顺序检查，任一步失败都返回同一种错误结构：', size: 'label', tone: 'muted' }));
  const rt = [['基本限制', '大小 · 类型 · 解析'], ['认证', '你是谁'], ['结构校验', '形状对不对'], ['业务授权', '能不能做']];
  rt.forEach(([t, sub], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 384, w: 208, h: 58, title: t, sub, titleSize: 'label', tone: 'muted' }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 413], [x + 224, 413]] }));
    s.push(k.arrow({ points: [[x + 104, 442], [x + 104, 478]], tone: 'bad', dashed: true }));
  });
  s.push(k.box({ x: 40, y: 478, w: 880, h: 58, title: 'Problem Details（RFC 9457）', sub: 'type · title · status · detail · 字段错误列表', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 680,
    title: 'API Schema：一份契约，设计、运行时、测试各管一段',
    subtitle: 'OpenAPI 能描述接口，不代表服务真的会拒绝非法输入',
    body: s.join('') + k.note({ x: 40, y: 568, w: 880, h: 64, lead: '兼容性：', text: '新增可选字段通常兼容；删除、改名、收紧枚举、改类型都会破坏。' }),
  });
};
