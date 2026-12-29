export const meta = {
  name: 'fastapi-ai-service-request-lifecycle-v3',
  article: 'knowledge/data/python/fastapi-basics.md',
  alt: 'FastAPI AI 服务的请求生命周期。Uvicorn 作为 ASGI 服务器运行事件循环；请求先经过中间件（CORS、统一错误处理）；Pydantic 校验与 Depends 解析依赖在进入路由前完成，依赖失败可能先结束请求；async 路由 await 远端模型调用，等待网络时不阻塞事件循环；最后按 response_model 裁剪字段返回，或用 StreamingResponse 流式推送。路由里要处理三件事：CPU 密集的工作移到 worker 或进程池，别堵住事件循环；BackgroundTasks 在响应发出后执行，适合可丢失的短任务和统计，需要可靠入库交给持久队列；客户端断开或超时应尝试取消上游调用并关闭本地连接，不保证提供方已停止。在 async def 里调用 requests、同步 ORM、time.sleep 这类阻塞操作会卡住该 worker 的事件循环；普通 def 路由由 FastAPI 放进线程池执行',
};

export default (k) => {
  const s = [];
  const st = [['Uvicorn', 'ASGI 服务\n事件循环', 'muted'], ['中间件', 'CORS\n统一错误', 'muted'], ['Pydantic', '校验与依赖\n进入路由前', 'info'], ['Depends', '依赖图：鉴权\n可能先拒绝', 'info'], ['async 路由', 'await 模型\n不堵事件循环', 'accent'], ['响应', '按模型裁剪\n或流式 SSE', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 172], [x + 149, 172]] }));
  });
  s.push(k.text({ x: 40, y: 258, text: '路由里要处理的三件事：', size: 'label', tone: 'muted' }));
  const t3 = [['CPU 密集工作', '移到 worker 或进程池\n别堵住事件循环', 'bad'], ['BackgroundTasks', '短任务：非持久\n可靠工作用持久队列', 'warn'], ['断开与超时', '尝试取消上游\n关闭本地连接', 'info']];
  t3.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 274, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 500,
    title: 'FastAPI：请求从 ASGI 到流式响应的一条链',
    subtitle: '等模型响应是 I/O 等待，async 路由能同时扛很多请求',
    body: s.join('') + k.note({ x: 40, y: 390, w: 880, h: 64, lead: '别在 async 里阻塞：', text: 'requests、同步 ORM、time.sleep 会卡住该 worker 的事件循环。' }),
  });
};
