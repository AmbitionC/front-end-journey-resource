export const meta = {
  name: 'nestjs-module-di-request-pipeline-v2',
  article: 'knowledge/backend/framework/nestjs-architecture.md',
  alt: 'NestJS 请求管线和模块依赖注入。请求依次经过：Middleware（路由匹配前执行，读不到路由元数据）、Guard（canActivate 决定是否放行）、Interceptor 前半段（计时、日志）、Pipe（参数校验和转换）、Controller 调用 Service、Interceptor 后半段（反向执行，改写响应）。Guard 拒绝、Pipe 校验失败或业务抛错，都进入 ExceptionFilter 统一转成错误响应。下半部分：AppModule 导入各功能模块；功能模块内 Controller 只做路由，通过构造函数注入 Service；Service 用 exports 暴露给其他模块。Provider 作用域有三种：DEFAULT 全局单例、REQUEST 每个请求一个、TRANSIENT 每次注入一个；REQUEST 作用域会传染给注入它的上游',
};

export default (k) => {
  const s = [];
  const st = [['Middleware', '路由匹配前', 'muted'], ['Guard', '放不放行', 'warn'], ['Interceptor', '前：计时日志', 'info'], ['Pipe', '校验 · 转换', 'info'], ['Controller', '调 Service', 'accent'], ['Interceptor', '后：改响应', 'info']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 150;
    s.push(k.box({ x, y: 130, w: 130, h: 64, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 130, 162], [x + 150, 162]] }));
  });
  [255, 555, 705].forEach((x) => s.push(k.arrow({ points: [[x, 194], [x, 250]], tone: 'bad', dashed: true })));
  s.push(k.box({ x: 190, y: 250, w: 580, h: 58, title: 'ExceptionFilter', sub: 'Guard 拒绝 · 校验失败 · 业务抛错 → 统一错误响应', titleSize: 'label', tone: 'bad' }));

  s.push(k.box({ x: 40, y: 384, w: 170, h: 84, title: 'AppModule', sub: 'imports\n各功能模块', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[210, 426], [250, 426]] }));
  s.push(k.panel({ x: 250, y: 344, w: 400, h: 144, label: 'AgentsModule' }));
  s.push(k.box({ x: 270, y: 386, w: 150, h: 84, title: 'Controller', sub: '只做路由', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[420, 428], [470, 428]] }));
  s.push(k.box({ x: 470, y: 386, w: 160, h: 84, title: 'Service', sub: '构造函数注入\nexports 给别人', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 680, y: 344, w: 240, h: 144, title: 'Provider 作用域', sub: 'DEFAULT：全局单例\nREQUEST：每请求一个\nTRANSIENT：每次注入', titleSize: 'label', tone: 'info' }));

  return k.figure({
    h: 620,
    title: 'NestJS：请求走固定管线，依赖由模块容器注入',
    subtitle: 'Guard 能读路由元数据，Middleware 不能；Interceptor 包住整个处理过程',
    body: s.join('') + k.note({ x: 40, y: 516, w: 880, h: 64, lead: '作用域会传染：', text: '注入了 REQUEST Provider 的类也会变成每请求创建。' }),
  });
};
