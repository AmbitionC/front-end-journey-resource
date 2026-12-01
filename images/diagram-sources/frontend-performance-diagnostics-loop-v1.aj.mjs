export const meta = {
  name: 'frontend-performance-diagnostics-loop-v1',
  article: 'knowledge/frontend/engineering/frontend-performance-diagnostics.md',
  alt: '前端性能诊断从可复现场景和现场指标进入 Performance trace 并记录基线，沿主线程长任务、渲染管线、网络与关键资源、React 重复渲染四条证据路径定位，针对证据修复后在相同场景和指标下回归验证，未达标回到 trace 继续定位',
};
const COLS = [40, 256, 472, 688];
const W = 196;
export default (k) => k.figure({
  h: 640,
  title: '「页面卡」不是根因：先测，再分路找证据',
  subtitle: '加载看 LCP，稳定看 CLS，交互看 INP；不要用一个分数解释所有问题',
  body: [
    k.box({ x: 60, y: 120, w: 240, h: 76, title: '可复现场景', sub: '设备、网络、数据规模', tone: 'muted' }),
    k.box({ x: 60, y: 210, w: 240, h: 76, title: '现场指标 RUM', sub: '影响多少用户', tone: 'muted' }),
    k.arrow({ points: [[300, 158], [340, 158], [340, 203], [380, 203]] }),
    k.arrow({ points: [[300, 248], [340, 248], [340, 203]], head: false }),
    k.box({ x: 380, y: 153, w: 260, h: 100, title: 'Performance trace', sub: '录同一交互，记下基线', tone: 'accent' }),
    k.arrow({ points: [[510, 253], [510, 290]], head: false }),
    k.arrow({ points: [[COLS[0] + W / 2, 290], [COLS[3] + W / 2, 290]], head: false }),
    ...COLS.map((x) => k.arrow({ points: [[x + W / 2, 290], [x + W / 2, 320]] })),
    k.box({ x: COLS[0], y: 320, w: W, h: 86, title: '主线程长任务', sub: '输入排队、处理慢', tone: 'info' }),
    k.box({ x: COLS[1], y: 320, w: W, h: 86, title: '渲染管线', sub: 'style、layout、paint', tone: 'info' }),
    k.box({ x: COLS[2], y: 320, w: W, h: 86, title: '网络与关键资源', sub: '关键请求晚到', tone: 'info' }),
    k.box({ x: COLS[3], y: 320, w: W, h: 86, title: 'React 渲染', sub: '无关组件重复渲染', tone: 'info' }),
    ...COLS.map((x) => k.arrow({ points: [[x + W / 2, 406], [x + W / 2, 432]], head: false })),
    k.arrow({ points: [[COLS[0] + W / 2, 432], [COLS[3] + W / 2, 432]], head: false }),
    k.arrow({ points: [[330, 432], [330, 460]] }),
    k.box({ x: 210, y: 460, w: 240, h: 72, title: '针对证据修复', tone: 'muted' }),
    k.box({ x: 520, y: 460, w: 300, h: 72, title: '回归验证', sub: '同场景、同指标对比基线', tone: 'ok' }),
    k.arrow({ points: [[450, 496], [520, 496]] }),
    k.arrow({ points: [[820, 496], [904, 496], [904, 203], [640, 203]], tone: 'warn', dashed: true, label: '未达标', labelAt: [772, 192] }),
    k.note({ x: 40, y: 560, w: 880, h: 52, lead: 'trace 只是缩小嫌疑：', text: '修完回到同一场景、同一指标验证，而不是凭一次开发机的感受。' }),
  ].join(''),
});
