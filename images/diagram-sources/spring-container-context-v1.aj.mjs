export const meta = {
  name: 'spring-container-context-v1',
  article: 'knowledge/backend/java/spring-container.md',
  alt: 'Spring 容器：配置类、组件扫描和 XML 先变成 Bean 定义（创建配方），ApplicationContext 在 BeanFactory 的取 Bean 与依赖注入之上再提供事件、资源、国际化和 Environment；按作用域从定义得到实例，singleton 是每个容器每个定义一份',
};
export default (k) => k.figure({
  h: 580,
  title: 'Spring 容器：先有定义（配方），再有实例',
  subtitle: 'Spring Framework 6.2；ApplicationContext 是 BeanFactory 的增强版',
  body: [
    k.box({ x: 40, y: 140, w: 200, h: 120, title: '配置来源', sub: '@Configuration\n组件扫描\nXML', tone: 'muted' }),
    k.box({ x: 300, y: 140, w: 200, h: 120, title: 'Bean 定义', sub: '类、作用域\n依赖、初始化方法', tone: 'info' }),
    k.panel({ x: 560, y: 112, w: 360, h: 270, label: 'ApplicationContext' }),
    k.box({ x: 580, y: 150, w: 320, h: 84, title: 'BeanFactory 能力', sub: 'getBean、依赖注入、生命周期回调', tone: 'accent' }),
    k.box({ x: 580, y: 250, w: 320, h: 112, title: '应用级服务', sub: '事件发布与监听\n资源加载、国际化\nEnvironment 与属性源', tone: 'info' }),
    k.arrow({ points: [[240, 200], [300, 200]], label: '解析' }),
    k.arrow({ points: [[500, 200], [580, 200]], label: '注册' }),
    k.box({ x: 40, y: 424, w: 420, h: 72, title: 'singleton', sub: '每个容器、每个定义一份（不是全进程唯一）', tone: 'accent' }),
    k.box({ x: 500, y: 424, w: 420, h: 72, title: 'prototype', sub: '每次获取都新建，销毁不归容器管', tone: 'warn' }),
    k.arrow({ points: [[400, 260], [400, 398], [250, 398], [250, 424]], label: '按作用域创建实例', labelAt: [412, 330], labelAnchor: 'start' }),
    k.arrow({ points: [[400, 398], [710, 398], [710, 424]] }),
    k.text({ x: 40, y: 540, text: '同一个类可以有多个定义，所以「singleton」也可能有多个对象。', size: 'body', tone: 'sec' }),
  ].join(''),
});
