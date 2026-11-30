export const meta = {
  name: 'llm-moe-v3-router-v2',
  article: 'knowledge/llm/basics/llm-moe.md',
  alt: 'DeepSeek-V3原始671B参考配置：Token经线性层和sigmoid得原始分数s；选择路径用s加偏置先保留8组中的4组再选8个专家；权重路径按选中索引从原始s取值并归一化乘2.5；8个专家的加权输出再与共享专家输出相加',
};

export default (k) => k.figure({
  h: 638,
  title: 'V3 路由：偏置选专家，原分数定权重',
  subtitle: '限定原始 671B 配置与官方参考推理实现；不是所有 DeepSeek 版本的常数',
  body: [
    k.box({ x: 40, y: 124, w: 240, h: 66, title: 'Token 隐藏状态 x' }),
    k.arrow({ points: [[280, 157], [338, 157]] }),
    k.box({ x: 342, y: 124, w: 350, h: 66, title: '线性投影 → sigmoid', sub: '256 个路由专家的原始分数 s', tone: 'accent' }),
    k.arrow({ points: [[517, 190], [517, 216], [240, 216], [240, 246]], tone: 'warn' }),
    k.arrow({ points: [[517, 216], [720, 216], [720, 246]], tone: 'accent' }),
    k.box({ x: 40, y: 250, w: 400, h: 74, title: '用 s + b 选组', sub: '8 组保留 4 组；组分数为最高两项之和', tone: 'warn' }),
    k.box({ x: 520, y: 250, w: 400, h: 74, title: '保留原始分数 s', sub: '不把偏置 b 混入输出权重', tone: 'accent' }),
    k.arrow({ points: [[240, 324], [240, 362]], tone: 'warn' }),
    k.arrow({ points: [[720, 324], [720, 362]], tone: 'accent' }),
    k.box({ x: 40, y: 366, w: 400, h: 74, title: '在保留组中取 top-8', sub: '只确定要激活的专家索引', tone: 'warn' }),
    k.arrow({ points: [[440, 403], [516, 403]], tone: 'warn', label: '索引', labelAt: [478, 388] }),
    k.box({ x: 520, y: 366, w: 400, h: 74, title: '按索引取 s，再归一化 × 2.5', sub: '权重 = 2.5 × s / 所选分数之和', tone: 'accent' }),
    k.arrow({ points: [[720, 440], [720, 472], [480, 472], [480, 494]], tone: 'accent' }),
    k.box({ x: 160, y: 498, w: 640, h: 64, title: '8 个路由专家的输出按权重求和', sub: '再加同一 x 经过 1 个共享专家的输出', tone: 'accent' }),
    k.note({ x: 40, y: 582, w: 880, h: 40, text: '共享专家始终计算，不占 top-8 路由名额；偏置只改变选谁，不直接改变输出权重。' }),
  ].join(''),
});
