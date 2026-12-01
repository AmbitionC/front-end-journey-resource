export const meta = {
  name: 'spring-container-startup-order-v1',
  article: 'knowledge/backend/java/spring-container.md',
  alt: '常规 singleton 的启动顺序：每个 Bean 先构造并注入依赖、再执行 PostConstruct 等本地初始化、再经 BeanPostProcessor 后处理；全部常规单例创建完后回调 SmartInitializingSingleton，再发布 ContextRefreshedEvent；使用 Spring Boot 时随后发布 ApplicationStartedEvent、执行 Runner，Runner 成功返回后才发布 ApplicationReadyEvent 并进入可接流量状态',
};
const row = (k, y, items, tone) => items.map((it, i) => k.box({ x: 40 + i * 300, y, w: 260, h: 80, title: it[0], sub: it[1], tone })).join('') +
  items.slice(1).map((_, i) => k.arrow({ points: [[300 + i * 300, y + 40], [340 + i * 300, y + 40]] })).join('');
export default (k) => k.figure({
  h: 640,
  title: 'Spring 启动顺序：预热挂在哪一步',
  subtitle: '常规 singleton 的正常启动路径；lazy Bean 和其他作用域不在此列',
  body: [
    k.text({ x: 40, y: 132, text: '每个 Bean 各走一遍', size: 'label', tone: 'muted' }),
    row(k, 144, [['构造 + 依赖注入', '拿到依赖'], ['本地初始化', '@PostConstruct 等'], ['BeanPostProcessor', '可能包成代理']], 'info'),
    k.text({ x: 40, y: 272, text: '所有常规单例都创建完之后', size: 'label', tone: 'muted' }),
    k.box({ x: 40, y: 284, w: 410, h: 80, title: 'SmartInitializingSingleton', sub: 'afterSingletonsInstantiated()，一次', tone: 'accent' }),
    k.box({ x: 510, y: 284, w: 410, h: 80, title: 'ContextRefreshedEvent', sub: '上下文刷新完成；再次刷新会再发', tone: 'accent' }),
    k.arrow({ points: [[450, 324], [510, 324]] }),
    k.arrow({ points: [[810, 224], [810, 254], [245, 254], [245, 284]] }),
    k.text({ x: 40, y: 412, text: '仅 Spring Boot', size: 'label', tone: 'muted' }),
    row(k, 424, [['ApplicationStartedEvent', '刷新完成'], ['Runner 执行', '返回前确认准备好'], ['ApplicationReadyEvent', '进入可接流量']], 'warn'),
    k.arrow({ points: [[715, 364], [715, 394], [170, 394], [170, 424]], dashed: true }),
    k.note({ x: 40, y: 548, w: 880, h: 56, lead: '跨 Bean 的数据预热别放 @PostConstruct：', text: '挑 SmartInitializingSingleton 或 Runner 其中一个。' }),
  ].join(''),
});
