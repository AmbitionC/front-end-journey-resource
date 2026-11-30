export const meta = {
  name: 'agent-ui-accessibility-testing-multimodal-matrix-v2',
  article: 'knowledge/frontend/agent-ui/agent-ui-accessibility-testing.md',
  alt: 'Agent UI 无障碍测试矩阵。先列关键任务：发送和取消、阅读长回答、打开引用、审批工具、恢复错误；每个任务都要过一遍 idle、streaming、待审批、失败、离线等状态。再按五个维度测：键盘（Tab 顺序符合阅读、弹窗焦点进出正确、Escape 不误取消真实工具执行）；屏幕阅读器（VoiceOver 和 NVDA 跑关键路径，流式 token 不逐字播报）；缩放与对比（200% 缩放和 320px 宽度无横向滚动，强制颜色下状态仍可区分）；移动与触摸（虚拟键盘、旋转不丢草稿、触摸目标够大）；慢网与断线（高延迟、离线、事件重复或缺口，状态不会永久 busy）。自动化分层从 lint、组件测试、axe 扫描、视觉回归、E2E 键盘流程到人工读屏，越往后越接近真实体验，自动扫描只能发现一部分问题。发布门禁：键盘陷阱、关键控件没有名称、审批内容读不出来，都阻断发布',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 120, w: 430, h: 64, title: '关键任务', sub: '发送/取消 · 长回答 · 引用 · 审批 · 错误恢复', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 490, y: 120, w: 430, h: 64, title: '每个任务都过一遍状态', sub: 'idle · streaming · 待审批 · 失败 · 离线', titleSize: 'label', tone: 'accent' }));
  const dims = [['键盘', 'Tab 顺序对\n弹窗焦点进出\nEsc 不误取消', 'info'], ['屏幕阅读器', 'VoiceOver\nNVDA\n不逐字播报', 'info'], ['缩放与对比', '200% / 320px\n无横向滚动\n强制颜色', 'info'], ['移动与触摸', '虚拟键盘\n旋转不丢草稿\n触摸目标', 'info'], ['慢网与断线', '高延迟 · 离线\n事件重复/缺口\n不永久 busy', 'warn']];
  dims.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 180, y: 214, w: 160, h: 112, title: t, sub, titleSize: 'label', tone })));
  s.push(k.text({ x: 40, y: 362, text: '自动化分层：越往右越接近真实用户，自动扫描只能发现一部分', size: 'label', tone: 'muted' }));
  const auto = [['lint', '无效 ARIA'], ['组件测试', 'role / name'], ['axe 扫描', '部分问题'], ['视觉回归', '缩放 · 对比'], ['E2E', '键盘流程'], ['人工读屏', '真实体验']];
  auto.forEach(([t, sub], i) => s.push(k.box({ x: 40 + i * 149, y: 378, w: 135, h: 64, title: t, sub, titleSize: 'label', tone: i === 5 ? 'ok' : 'muted', strong: i === 5 })));

  return k.figure({
    h: 580,
    title: 'Agent UI 无障碍：任务 × 状态 × 五个维度',
    subtitle: '组件、集成和人工辅助技术测试覆盖的是互补的风险',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 64, lead: '发布门禁：', text: '键盘陷阱、关键控件没名称、审批读不出来，都阻断发布。' }),
  });
};
