export const meta = {
  name: 'java-dynamic-proxy-intercept-v1',
  article: 'knowledge/backend/java/java-dynamic-proxy.md',
  alt: '两种动态代理的调用路径：JDK 代理实现接口，把调用交给 InvocationHandler 再决定是否调目标；CGLIB 生成子类覆写方法，交给拦截器再调父类实现。final 或 private 方法、目标内部 this 自调用、客户端直接持有目标对象都不会经过代理',
};
export default (k) => k.figure({
  h: 600,
  title: '动态代理：调用必须先打到代理对象上',
  subtitle: '以 Spring 代理式 AOP 为例；字节码织入（AspectJ）是另一套机制',
  body: [
    k.panel({ x: 40, y: 112, w: 880, h: 120, label: 'JDK 动态代理：围绕接口' }),
    k.box({ x: 60, y: 148, w: 180, h: 64, title: '客户端', sub: '持有接口引用', tone: 'muted' }),
    k.box({ x: 290, y: 148, w: 180, h: 64, title: '代理对象', sub: '实现同一接口', tone: 'info' }),
    k.box({ x: 520, y: 148, w: 180, h: 64, title: 'Handler', sub: 'invoke() 里加逻辑', tone: 'accent' }),
    k.box({ x: 750, y: 148, w: 150, h: 64, title: '目标对象', tone: 'muted' }),
    k.arrow({ points: [[240, 180], [290, 180]] }), k.arrow({ points: [[470, 180], [520, 180]] }), k.arrow({ points: [[700, 180], [750, 180]] }),
    k.panel({ x: 40, y: 256, w: 880, h: 120, label: 'CGLIB / ByteBuddy：生成子类' }),
    k.box({ x: 60, y: 292, w: 180, h: 64, title: '客户端', sub: '持有类引用', tone: 'muted' }),
    k.box({ x: 290, y: 292, w: 180, h: 64, title: '子类代理', sub: '覆写可覆写方法', tone: 'info' }),
    k.box({ x: 520, y: 292, w: 180, h: 64, title: '方法拦截器', sub: '前后加逻辑', tone: 'accent' }),
    k.box({ x: 750, y: 292, w: 150, h: 64, title: '目标实现', tone: 'muted' }),
    k.arrow({ points: [[240, 324], [290, 324]] }), k.arrow({ points: [[470, 324], [520, 324]] }), k.arrow({ points: [[700, 324], [750, 324]] }),
    k.panel({ x: 40, y: 400, w: 880, h: 120, label: '这些调用不会经过代理', tone: 'bad' }),
    k.box({ x: 60, y: 436, w: 270, h: 64, title: 'final / private 方法', sub: '子类覆写不了', tone: 'bad' }),
    k.box({ x: 345, y: 436, w: 270, h: 64, title: '目标内部 this.foo()', sub: '自调用绕过代理', tone: 'bad' }),
    k.box({ x: 630, y: 436, w: 270, h: 64, title: '客户端直接拿到目标', sub: '没有代理可经过', tone: 'bad' }),
    k.note({ x: 40, y: 536, w: 880, h: 44, lead: '@Transactional 不生效先查调用路径：', text: '不是加了注解就一定被拦截。' }),
  ].join(''),
});
