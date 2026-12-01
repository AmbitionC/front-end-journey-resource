export const meta = {
  name: 'database-performance-diagnosis-loop-v1',
  article: 'knowledge/backend/database/database-performance-diagnosis.md',
  alt: '数据库性能诊断闭环：先建立请求率、延迟和错误基线，分类定位时间花在哪一层，形成证据、动作和预期的假设，经负责人、窗口和回退方案评审后灰度实施，再用同一口径复测；达标就固化新基线，未达标按验证过的方案回退并回到定位',
};
const B = (k, x, y, title, sub, tone) => k.box({ x, y, w: 250, h: 84, title, sub, tone });
export default (k) => k.figure({
  h: 660,
  title: '数据库变慢：先定位，再动手，改完同口径复测',
  subtitle: '连接数上升可能是慢事务占连接，也可能是连接泄漏——先找时间花在哪里，别直接调大上限',
  body: [
    B(k, 40, 130, '1 建立基线', '请求率、延迟分位、错误率', 'muted'),
    B(k, 355, 130, '2 分类定位', '应用 / 连接池 / SQL / 锁 / 资源', 'info'),
    B(k, 670, 130, '3 写成假设', '证据 → 动作 → 预期变化', 'info'),
    k.arrow({ points: [[290, 172], [355, 172]] }),
    k.arrow({ points: [[605, 172], [670, 172]] }),
    B(k, 670, 300, '4 评审', '负责人、变更窗口、回退方案', 'warn'),
    B(k, 355, 300, '5 灰度实施', '先小流量，盯住指标', 'accent'),
    B(k, 40, 300, '6 同口径复测', '和第 1 步同一指标、同一时段', 'accent'),
    k.arrow({ points: [[795, 214], [795, 300]] }),
    k.arrow({ points: [[670, 342], [605, 342]] }),
    k.arrow({ points: [[355, 342], [290, 342]] }),
    k.box({ x: 40, y: 470, w: 250, h: 72, title: '达标：固化新基线', tone: 'ok' }),
    k.box({ x: 355, y: 470, w: 250, h: 72, title: '未达标：回退', sub: '用评审过的方案', tone: 'bad' }),
    k.arrow({ points: [[165, 384], [165, 470]], tone: 'ok', label: '达标', labelAt: [177, 432], labelAnchor: 'start' }),
    k.arrow({ points: [[230, 384], [230, 430], [480, 430], [480, 470]], tone: 'bad', label: '未达标', labelAt: [300, 422], labelAnchor: 'start' }),
    k.arrow({ points: [[605, 506], [637, 506], [637, 250], [480, 250], [480, 214]], tone: 'bad', dashed: true, label: '回到定位', labelAt: [649, 400], labelAnchor: 'start' }),
    k.note({ x: 40, y: 574, w: 880, h: 52, lead: '回退方案在实施前就要验证过：', text: '不能等出问题了才发现退不回去。' }),
  ].join(''),
});
