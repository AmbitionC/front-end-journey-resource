![FastAPI AI 服务的请求生命周期。Uvicorn 作为 ASGI 服务器运行事件循环；请求先经过中间件（CORS、统一错误处理）；Pydantic 校验请求体，失败直接返回 422；Depends 注入鉴权和数据库会话；async 路由 await 远端模型调用，等待网络时不阻塞事件循环；最后按 response_model 裁剪字段返回，或用 StreamingResponse 流式推送。路由里要处理三件事：CPU 密集的工作移到 worker 或进程池，别堵住事件循环；BackgroundTasks 在响应发出后执行，适合入库和统计，重任务交给任务队列；客户端断开或超时要停掉上游模型调用。在 async def 里调用 requests、同步 ORM、time.sleep 这类阻塞操作会卡住整个服务；普通 def 路由由 FastAPI 放进线程池执行](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/fastapi-ai-service-request-lifecycle-v2.dark.png)
*图：请求依次经过中间件、Pydantic 校验、依赖注入、async 路由到响应；CPU 密集工作移到 worker，断开和超时要停掉上游调用。*

---

当 LLM 调用、向量检索和 Agent 编排需要包装成 HTTP 服务时，框架的并发模型、运行时校验和 API 文档能力会影响实现与运维。FastAPI 提供 ASGI、Pydantic 集成和 OpenAPI 生成，是一个常见选择；是否采用仍取决于团队生态、部署模型与任务负载。

## 为什么 FastAPI 适合 AI 后端

调用远端模型服务时，等待网络响应通常属于 I/O 等待；在 FastAPI 的 `async def` 路由中，如果客户端提供可等待的非阻塞接口，`await` 可以把控制权交还事件循环，让同一事件循环处理其他就绪任务。线程仍然存在，只是不必让每个等待中的请求独占一个阻塞线程；若在异步路由里直接调用同步阻塞 SDK，仍会阻塞该事件循环。普通 `def` 路由则由 FastAPI 放入外部线程池执行。实际并发能力还受 worker 数、连接池、线程池容量和上游限制影响，不能仅从并发请求数推导线程数。[FastAPI 异步执行说明](https://fastapi.tiangolo.com/async/)

比较框架时，应检查实际部署与调用链，而不是给出统一的性能或适用性排名：

- **FastAPI**：ASGI 应用可组合异步 I/O，类型声明、Pydantic 和 OpenAPI 集成有助于 API 开发；同步依赖、阻塞客户端与 CPU 密集任务仍需单独安排执行资源。
- **Flask**：官方文档中的 WSGI 模式即使使用异步视图，一个请求仍占用一个 worker；视图内可并发等待 I/O，但这不等于增加 worker 可同时处理的请求数。具体并发方式取决于部署配置。[Flask async/await](https://flask.palletsprojects.com/en/stable/async-await/)
- **Django 5.2**：支持异步视图与 ASGI 请求栈；要获得完整异步栈的收益，还需检查中间件及同步组件，不能把它概括成不适合 AI 服务。[Django 5.2 异步支持](https://docs.djangoproject.com/en/5.2/topics/async/)

三个核心优势对 AI/RAG/Agent 工程师的具体意义：

- **原生 async**：LLM 调用、向量库查询、多工具并发调用（`asyncio.gather`）均可无缝组合
- **Pydantic 集成**：LLM 的输入输出往往需要严格的结构化，Pydantic 的嵌套模型、Field 校验、`model_validator` 让结构化提示词和响应解析更可靠
- **自动文档**：AI 接口通常参数复杂（temperature、top_p、system_prompt、工具列表），自动文档让前端和算法团队直接在 `/docs` 联调，减少沟通成本

## 项目结构与基础路由

一个生产级 AI 后端推荐的目录结构：

```
ai_backend/
├── main.py            # FastAPI app 入口
├── routers/
│   ├── chat.py        # /chat 相关路由
│   └── agent.py       # /agent 相关路由
├── models/
│   ├── request.py     # Pydantic 请求模型
│   └── response.py    # Pydantic 响应模型
├── services/
│   ├── llm.py         # LLM 调用逻辑
│   └── vector.py      # 向量检索逻辑
├── dependencies.py    # 公共 Depends 函数
└── config.py          # 配置（读取环境变量）
```

基础路由示例，覆盖 GET/POST、路径参数、查询参数：

```python
from fastapi import FastAPI, Query, Path

app = FastAPI(title="AI Backend", version="1.0.0")

# 路径参数：{session_id} 自动映射，int 类型注解会触发自动校验
@app.get("/sessions/{session_id}/messages")
async def list_messages(
    session_id: int = Path(..., ge=1),
    limit: int = Query(20, ge=1, le=100),
    before_id: int | None = Query(None),
):
    return {"session_id": session_id, "limit": limit, "before_id": before_id}

# 路由模块化：用 APIRouter 拆分后在 main.py 注册
from fastapi import APIRouter
router = APIRouter(prefix="/v1/chat", tags=["Chat"])

@router.post("/completions")
async def chat_completions():
    ...

app.include_router(router)
```

## 请求与响应模型（Pydantic BaseModel）

Pydantic v2 是 FastAPI 的核心依赖，`BaseModel` 负责序列化、反序列化和运行时校验，`response_model` 参数负责响应体的字段裁剪和文档生成：（参见 [FastAPI request body tutorial](https://fastapi.tiangolo.com/tutorial/body/)）

```python
from pydantic import BaseModel, Field, model_validator
from typing import Literal

class Message(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(..., min_length=1)

class ChatRequest(BaseModel):
    messages: list[Message] = Field(..., min_length=1)
    model: str = "gpt-4o"
    temperature: float = Field(0.7, ge=0.0, le=2.0)
    stream: bool = False
    max_tokens: int | None = Field(None, ge=1, le=32768)

    # 跨字段校验：stream 模式下不允许指定 max_tokens（示例）
    @model_validator(mode="after")
    def check_stream_compat(self):
        if self.stream and self.max_tokens is not None:
            raise ValueError("stream 模式下请通过 stop 控制长度")
        return self

class ChatResponse(BaseModel):
    id: str
    model: str
    content: str
    usage: dict

# response_model 自动裁剪多余字段，防止内部字段泄露
@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    ...
```

`response_model` 是安全边界：即使服务内部返回了包含 `api_key`、`cost` 等字段的字典，FastAPI 也只会按 `ChatResponse` 的字段输出，避免敏感信息泄露。

## 依赖注入（Dependency Injection）

`Depends` 是 FastAPI 实现横切关注点（cross-cutting concerns）的核心机制，适合鉴权、数据库会话、配置注入、速率限制等场景：

```python
from fastapi import Depends, HTTPException, Header
from functools import lru_cache
from pydantic_settings import BaseSettings

# 配置依赖：lru_cache 保证只读取一次环境变量
class Settings(BaseSettings):
    openai_api_key: str
    vector_db_url: str
    class Config:
        env_file = ".env"

@lru_cache
def get_settings() -> Settings:
    return Settings()

# 鉴权依赖
async def verify_api_key(
    x_api_key: str = Header(...),
    settings: Settings = Depends(get_settings),
):
    if x_api_key != settings.openai_api_key:  # 实际应查数据库
        raise HTTPException(status_code=401, detail="Invalid API Key")
    return x_api_key

# 路由依赖组合：Depends 支持嵌套，执行顺序由 FastAPI 自动推导
@app.post("/chat")
async def chat(
    req: ChatRequest,
    _: str = Depends(verify_api_key),          # 鉴权
    settings: Settings = Depends(get_settings), # 配置
):
    return {"key": settings.openai_api_key[:8] + "***"}
```

依赖函数也可以是 `async def`，与路由函数完全一致。测试时可通过 `app.dependency_overrides` 替换依赖，这是 `Depends` 相比装饰器的重要优势。

## 流式响应（StreamingResponse / SSE）

流式输出是 AI 后端与传统后端最显著的差异。LLM 逐 token 生成，用户需要实时看到输出，而非等待完整响应，这要求后端支持 Server-Sent Events（SSE）或 chunked transfer：

```python
from fastapi.responses import StreamingResponse
import httpx, json

async def openai_stream(messages: list[dict], model: str, api_key: str):
    """代理 OpenAI 流式响应，逐行转发 SSE 事件"""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {"model": model, "messages": messages, "stream": True}

    async with httpx.AsyncClient(timeout=120) as client:
        async with client.stream(
            "POST",
            "https://api.openai.com/v1/chat/completions",
            json=payload,
            headers=headers,
        ) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line:
                    yield f"{line}\n\n"  # SSE 规范：每条事件后跟两个换行

@app.post("/v1/chat/completions/stream")
async def stream_chat(req: ChatRequest, settings: Settings = Depends(get_settings)):
    messages = [m.model_dump() for m in req.messages]
    return StreamingResponse(
        openai_stream(messages, req.model, settings.openai_api_key),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # 关键：禁止 Nginx 缓冲流式内容
            "Connection": "keep-alive",
        },
    )
```

关键注意点：这个异步代理示例使用 `async def` + `yield` 与 `httpx.AsyncClient`，避免在事件循环中直接执行同步阻塞请求。StreamingResponse 也支持普通同步迭代器；Starlette 会通过线程池迭代它，并非只要写成 `def` 就阻塞事件循环。线程池容量与其中的阻塞工作仍需控制。[Starlette 0.41.3 StreamingResponse 实现](https://github.com/Kludex/starlette/blob/0.41.3/starlette/responses.py)

## 后台任务（BackgroundTasks）与异步 LLM 调用

某些 AI 任务不需要实时等待结果：文档 embedding 入库、异步 Agent 任务、用量统计记录。`BackgroundTasks` 在响应发送后执行，不阻塞当前请求：

```python
from fastapi import BackgroundTasks

async def embed_and_store(doc_id: str, text: str, settings: Settings):
    """异步向量化并存入向量库"""
    # 调用 embedding API，写入 vector DB
    ...

@app.post("/documents/{doc_id}/index", status_code=202)
async def index_document(
    doc_id: str,
    text: str,
    background_tasks: BackgroundTasks,
    settings: Settings = Depends(get_settings),
):
    # 立即返回 202 Accepted，后台执行向量化
    background_tasks.add_task(embed_and_store, doc_id, text, settings)
    return {"status": "indexing", "doc_id": doc_id}
```

对于更复杂的异步 Agent 任务（需要跟踪状态、支持取消），应考虑 Celery + Redis 或 ARQ，`BackgroundTasks` 适合轻量的「fire-and-forget」场景，不适合长时间任务（进程重启会丢失）。

## 中间件、CORS 与错误处理

```python
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Request
from fastapi.responses import JSONResponse
import time, uuid

# CORS：AI 后端常被前端直调，生产环境必须指定 origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-app.com"],  # 不要在生产用 "*"
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
)

# 请求追踪中间件：为每个请求注入唯一 ID，方便日志关联
@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    start = time.perf_counter()
    response = await call_next(request)
    duration = time.perf_counter() - start
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Response-Time"] = f"{duration:.3f}s"
    return response

# 全局异常处理：捕获未处理的异常，统一响应格式
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"error": type(exc).__name__, "detail": str(exc)},
    )
```

## WebSocket 支持（Agent 实时通信）

多轮 Agent 对话、工具调用过程展示、思维链实时输出等场景需要双向通信，SSE 只能服务端推送，而 WebSocket 支持全双工，更适合 Agent 交互：

```python
from fastapi import WebSocket, WebSocketDisconnect

@app.websocket("/ws/agent/{session_id}")
async def agent_websocket(websocket: WebSocket, session_id: str):
    await websocket.accept()
    try:
        while True:
            # 接收用户输入
            data = await websocket.receive_json()
            user_message = data.get("message", "")

            # 流式推送 Agent 思考过程
            await websocket.send_json({"type": "thinking", "content": "正在调用工具..."})

            # 模拟工具调用结果
            await websocket.send_json({
                "type": "tool_result",
                "tool": "search",
                "content": "找到 3 条相关结果",
            })

            # 推送最终回答
            await websocket.send_json({"type": "answer", "content": "根据搜索结果..."})

    except WebSocketDisconnect:
        # 清理 session 资源
        print(f"Session {session_id} disconnected")
```

WebSocket 路由同样支持 `Depends`，可以在 `websocket.accept()` 之前完成鉴权。

## 典型 AI 后端架构

```mermaid
graph TD
    Client["客户端 (Browser / App)"]
    MW["中间件层<br/>(CORS / 鉴权 / 限流)"]
    Router["FastAPI Router<br/>(路由 + Pydantic 校验)"]
    Dep["依赖注入层<br/>(Depends: 配置 / DB / 鉴权)"]
    LLM["LLM Service<br/>(OpenAI / Claude / 本地模型)"]
    VDB["Vector DB<br/>(Chroma / Pinecone / PgVector)"]
    Cache["Cache<br/>(Redis)"]
    BG["BackgroundTasks<br/>(Embedding / 日志)"]

    Client -->|"HTTP / WebSocket"| MW
    MW --> Router
    Router --> Dep
    Dep --> LLM
    Dep --> VDB
    Dep --> Cache
    Router -->|"StreamingResponse / WS"| Client
    Router --> BG
    BG --> VDB
```

请求链路说明：
1. 客户端发起请求，经中间件完成 CORS 检查、请求 ID 注入、速率限制
2. FastAPI 路由层完成 Pydantic 校验，参数非法立即返回 422
3. 依赖注入层提供鉴权结果、数据库连接、配置对象
4. 业务层按数据依赖调用 LLM 和 Vector DB；只有互不依赖的工作才用 `asyncio.gather` 并发
5. 流式场景通过 StreamingResponse 或 WebSocket 实时返回
6. 后台任务异步处理 embedding、日志、统计等副作用

## 常见误区

**1. 在 async 路由里使用同步阻塞调用**
`requests.get()`、同步 ORM 查询、`time.sleep()` 等都会阻塞事件循环。应替换为 `httpx.AsyncClient`、异步 ORM（SQLAlchemy async / Tortoise），或用 `asyncio.get_event_loop().run_in_executor()` 将同步代码推到线程池。

**2. 把生成器类型直接等同于是否阻塞事件循环**
StreamingResponse 同时支持异步迭代器和普通同步迭代器；Starlette 0.41.3 对后者使用 `iterate_in_threadpool`。真正要避免的是在异步生成器里直接运行同步阻塞工作；同步迭代器则要考虑线程池占用、取消与资源清理，不能仅凭 `def` 判定不能流式返回。[实现依据](https://github.com/Kludex/starlette/blob/0.41.3/starlette/responses.py)

**3. CORS 在生产用 `allow_origins=["*"]`**
允许所有来源会绕过浏览器的同源保护，且与 `allow_credentials=True` 组合时 CORS 规范要求浏览器拒绝请求，会造成诡异的跨域失败。

**4. 把 API Key 直接硬编码在路由函数里**
应通过 `pydantic-settings` 的 `BaseSettings` 读取环境变量，并用 `Depends` 注入，方便测试时 mock，也避免密钥进入代码库。

**5. 忽略 BackgroundTasks 的生命周期**
`BackgroundTasks` 绑定到进程，进程重启时未完成的任务会丢失。长时间任务（> 30s）或需要重试的任务应放到消息队列（Celery、ARQ、RQ）。

## 最佳实践

- **统一响应格式**：定义 `APIResponse[T]` 泛型模型，所有路由通过 `response_model=APIResponse[YourModel]` 保证格式一致
- **版本化路由**：用 `APIRouter(prefix="/v1")` 和 `APIRouter(prefix="/v2")` 隔离版本，避免破坏性变更
- **依赖分层**：基础依赖（配置、DB）放 `dependencies.py`，业务依赖（当前用户、权限检查）放对应的 router 文件
- **LLM 调用超时**：示例 `httpx.AsyncClient(timeout=httpx.Timeout(connect=5, read=120, write=5, pool=5))` 显式设置连接、读取、写入与连接池等待四项预算；HTTPX 要求提供默认值或完整四项，实际预算按服务约束调整。[HTTPX 超时配置](https://www.python-httpx.org/advanced/timeouts/)
- **结构化日志**：用 `structlog` 或 `loguru` 输出 JSON 日志，结合请求追踪中间件的 `request_id`，在分布式系统中快速定位问题
- **Lifespan 管理连接池**：用 `@asynccontextmanager` 的 lifespan 在应用启动时初始化 DB 连接池、LLM 客户端，关闭时释放，避免每次请求重建连接

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动：初始化资源
    app.state.http_client = httpx.AsyncClient(timeout=120)
    yield
    # 关闭：释放资源
    await app.state.http_client.aclose()

app = FastAPI(lifespan=lifespan)
```

## 面试常问

**Q：FastAPI 的并发模型是什么？与多线程、多进程有何区别？**
A：`async def` path operation 在事件循环中协作式并发，适合非阻塞 I/O；普通 `def` handler 会由 FastAPI 在线程池运行，不能因此把阻塞调用直接放进 `async def`。（参见 [FastAPI concurrency and async/await](https://fastapi.tiangolo.com/async/)）CPU 密集 Python 代码通常放到独立进程/任务服务，或使用会释放 GIL 的原生库。部署可用 Uvicorn 的 `--workers` 或外部进程管理器；[`uvicorn.workers` 已被官方标为 deprecated](https://github.com/Kludex/uvicorn/blob/main/docs/deployment/index.md)，Gunicorn 场景应按当前文档使用独立的 `uvicorn-worker` 包，而不是复制旧命令。

**Q：`Depends` 和直接在函数里调用有什么区别？**
A：三个核心优势：1) 依赖可以嵌套，FastAPI 自动推导执行顺序和去重；2) 测试时可通过 `app.dependency_overrides[dep_fn] = mock_fn` 替换，无需修改业务代码；3) 依赖支持 `yield`（类似上下文管理器），可以在请求结束后执行清理（如关闭 DB 事务）。

**Q：SSE 和 WebSocket 如何选择？**
A：SSE（Server-Sent Events）是单向的服务端推送，基于普通 HTTP，实现简单，天然支持自动重连，适合 LLM 流式输出。WebSocket 是全双工，需要协议升级，适合 Agent 对话（需要客户端实时发送工具执行结果给服务端）。如果只是 LLM token 流式返回，SSE + StreamingResponse 足够，且对代理、CDN 的兼容性更好。

**Q：如何在 FastAPI 中实现 RAG 接口？**
A：典型流程：① Pydantic 校验请求（问题 + 可选的上下文窗口大小）→ ② `Depends` 注入 Vector DB 客户端和 LLM 客户端 → ③ 异步调用 embedding API 将问题向量化 → ④ 异步查询 Vector DB 得到相关文档 → ⑤ 构造带上下文的 prompt → ⑥ 调用 LLM，用 `StreamingResponse` 流式返回答案。关键：该向量检索依赖步骤 ③ 产出的 embedding，③④ 必须按依赖顺序执行；只有独立检索或其他互不依赖的 I/O 才可考虑用 `asyncio.gather` 重叠等待。这是由本例数据依赖推导出的约束，异步语法不会消除依赖；[Python 3.13 gather 文档](https://docs.python.org/3.13/library/asyncio-task.html#asyncio.gather)描述的是对已给定 awaitable 的并发运行，并不替应用消除前置结果依赖。

**Q：`response_model` 的作用是什么？**
A：两个作用：1) 文档生成，Swagger UI 会展示响应体的字段和类型；2) 数据过滤，FastAPI 会按 `response_model` 的字段裁剪响应，即使 handler 返回了多余字段也不会输出，防止内部数据泄露。`response_model_exclude_unset=True` 只控制序列化时是否省略未显式设置的字段，不关闭响应校验。`response_model=None` 则关闭这条路径的自动响应模型处理，也不会自动保留原模型的 OpenAPI 响应结构；若有独立文档需求，应另行明确声明。[FastAPI 响应模型与编码参数](https://fastapi.tiangolo.com/tutorial/response-model/)

## 练一练

### 高频考点题 1：response_model 的作用

路由函数内部返回的字典里含有 api_key 字段，但声明了不含该字段的 response_model。客户端会收到 api_key 吗？

- A. 会，返回什么就输出什么
- B. 不会，按模型字段裁剪
- C. 会直接报错，因为返回值和模型字段不一致
- D. 只有在调试模式下才会收到

**答案：B。** response_model 是一道安全边界，同时负责响应校验和文档生成。

### 高频考点题 2：async 路由里的阻塞调用

在 async def 路由里直接用同步 HTTP 客户端调用 LLM，会怎样？

- A. 没影响，FastAPI 会自动转成异步
- B. 会让响应变成流式输出
- C. 请求会自动并行到多个 CPU 核
- D. 阻塞事件循环，其他请求也跟着卡住

**答案：D。** 应使用可等待的非阻塞客户端，例如 httpx 的异步客户端；同步依赖和 CPU 密集任务需要单独安排。

### 高频考点题 3：Depends 的好处

鉴权、数据库会话用 Depends 注入，相比写在装饰器里的一大优势是？

- A. 运行速度更快
- B. 测试时可以替换依赖
- C. 不需要写任何类型注解和参数声明
- D. 可以绕过中间件

**答案：B。** 依赖注入适合鉴权、会话、配置、限流等横切关注点，依赖函数也可以是 async def。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯游戏安全后台一面：进程、Agent 与请求路由](../../../interview/tencent/ai/tencent-ai-34.md)
<!-- interview-source-history:end -->

## 参考资料

- [FastAPI request body tutorial](https://fastapi.tiangolo.com/tutorial/body/)
- [FastAPI concurrency and async/await](https://fastapi.tiangolo.com/async/)
- [Uvicorn deployment documentation](https://github.com/Kludex/uvicorn/blob/main/docs/deployment/index.md)

- [Starlette 0.41.3：StreamingResponse 的异步迭代与线程池迭代实现](https://github.com/Kludex/starlette/blob/0.41.3/starlette/responses.py)
- [FastAPI：响应模型、关闭响应模型与 exclude_unset](https://fastapi.tiangolo.com/tutorial/response-model/)

- [Python 3.13：gather 的并发运行合同](https://docs.python.org/3.13/library/asyncio-task.html#asyncio.gather)

- [HTTPX：四类超时与默认值配置](https://www.python-httpx.org/advanced/timeouts/)

- [Flask：异步视图的 worker 占用边界](https://flask.palletsprojects.com/en/stable/async-await/)
- [Django 5.2：ASGI 异步栈与同步适配边界](https://docs.djangoproject.com/en/5.2/topics/async/)
