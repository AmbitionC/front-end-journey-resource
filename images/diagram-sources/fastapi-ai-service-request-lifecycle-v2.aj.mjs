export const meta = {
  name: 'fastapi-ai-service-request-lifecycle-v2',
  article: 'knowledge/data/python/fastapi-basics.md',
  alt: 'FastAPI AI 服务的请求生命周期。Uvicorn 作为 ASGI 服务器运行事件循环；请求先经过中间件（CORS、统一错误处理）；Pydantic 校验请求体，失败直接返回 422；Depends 注入鉴权和数据库会话；async 路由 await 远端模型调用，等待网络时不阻塞事件循环；最后按 response_model 裁剪字段返回，或用 StreamingResponse 流式推送。路由里要处理三件事：CPU 密集的工作移到 worker 或进程池，别堵住事件循环；BackgroundTasks 在响应发出后执行，适合入库和统计，重任务交给任务队列；客户端断开或超时要停掉上游模型调用。在 async def 里调用 requests、同步 ORM、time.sleep 这类阻塞操作会卡住整个服务；普通 def 路由由 FastAPI 放进线程池执行',
};

export default (k) => {
  const s = [];
  const st = [['Uvicorn', 'ASGI 服务\n事件循环', 'muted'], ['中间件', 'CORS\n统一错误', 'muted'], ['Pydantic', '校验请求体\n失败回 422', 'info'], ['Depends', '鉴权\n数据库会话', 'info'], ['async 路由', 'await 模型\n不堵事件循环', 'accent'], ['响应', '按模型裁剪\n或流式 SSE', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 172], [x + 149, 172]] }));
  });
  s.push(k.text({ x: 40, y: 258, text: '路由里要处理的三件事：', size: 'label', tone: 'muted' }));
  const t3 = [['CPU 密集工作', '移到 worker 或进程池\n别堵住事件循环', 'bad'], ['BackgroundTasks', '响应发出后执行：入库 · 统计\n重任务交给任务队列', 'warn'], ['断开与超时', '客户端走了\n就停掉上游模型调用', 'info']];
  t3.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 274, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 500,
    title: 'FastAPI：请求从 ASGI 到流式响应的一条链',
    subtitle: '等模型响应是 I/O 等待，async 路由能同时扛很多请求',
    body: s.join('') + k.note({ x: 40, y: 390, w: 880, h: 64, lead: '别在 async 里阻塞：', text: 'requests、同步 ORM、time.sleep 会卡住整个服务。' }),
  });
};
