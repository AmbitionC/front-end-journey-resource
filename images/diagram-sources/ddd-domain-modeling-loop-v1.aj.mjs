export const meta = {
  name: 'ddd-domain-modeling-loop-v1',
  article: 'knowledge/backend/framework/ddd-domain-modeling.md',
  alt: '以「提交订单后不可任意改价」为例的领域建模过程：从业务用例和共同语言出发，划分订单、支付、库存上下文，找出必须始终成立的不变量，再选择实体、值对象和聚合根，最后用提交成功、重复提交、非法改价等用例检验，发现问题再回到前面调整',
};
const B = (k, x, y, title, sub, tone) => k.box({ x, y, w: 250, h: 92, title, sub, tone });
export default (k) => k.figure({
  h: 560,
  title: '领域建模：从用例出发，用用例收口',
  subtitle: '示例需求「提交订单后不可任意改价」；这是思考顺序，不是必须逐步走完的流程',
  body: [
    B(k, 40, 140, '1 用例与共同语言', '谁提交、价格从哪来\n失败怎么处理', 'muted'),
    B(k, 355, 140, '2 划分上下文', '订单 / 支付 / 库存\n之间靠合同交互', 'info'),
    B(k, 670, 140, '3 找不变量', '提交后价格不可改\n必须在一个边界内守住', 'warn'),
    k.arrow({ points: [[290, 186], [355, 186]] }),
    k.arrow({ points: [[605, 186], [670, 186]] }),
    B(k, 670, 320, '4 选领域对象', '聚合根 Order\n值对象 Money', 'accent'),
    B(k, 355, 320, '5 用例测试', '提交成功、重复提交\n非法改价', 'accent'),
    k.arrow({ points: [[795, 232], [795, 320]] }),
    k.arrow({ points: [[670, 366], [605, 366]] }),
    k.arrow({ points: [[355, 366], [165, 366], [165, 232]], dashed: true, label: '不通过就回头改模型', labelAt: [180, 356], labelAnchor: 'start' }),
    k.note({ x: 40, y: 452, w: 880, h: 56, lead: '先有边界和不变量，再落代码和表：', text: '别从数据库表倒推领域模型。' }),
  ].join(''),
});
