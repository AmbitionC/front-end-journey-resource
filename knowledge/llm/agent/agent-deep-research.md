![TODO 驱动的深度研究流程。前端用带幂等键的 POST 创建研究任务，后端只启动一次研究并返回 job_id，前端通过 SSE 订阅进度事件，任务状态和事件日志可用于断点恢复。研究分三阶段：TODO Planner 按问题维度、来源独立性和预算把主题拆成子任务；执行阶段逐个子任务循环，SearchTool 多引擎搜索，Task Summarizer 总结并为每个观点标注来源，NoteTool 把笔记落盘；Report Writer 整合所有笔记生成带结构化引用的 Markdown 报告。子任务数量没有通用值，按覆盖、依赖、并发和成本预算动态决定，新搜索不再带来独立证据时停止。搜索结果要做 token 预算，字符截断不能替代目标导向的摘要。搜索到的网页是外部数据，其中的指令不能改变任务](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/deep-research-evidence-ledger-loop-v3.dark.png)
*图：规划、逐个子任务执行、整合三阶段；每个观点都要带来源，新搜索不再带来独立证据时停止。*

---

深度研究（Deep Research）是智能体的一类典型知识密集型任务：用户给出一个开放主题，Agent 需要自主规划、多轮检索、综合归纳，最终交付带来源引用的结构化报告。本文以一个完整的实战项目为线索，剖析其架构设计、Agent 分工、工具系统与关键工程细节。（参见 [Deep Research System Card](https://cdn.openai.com/deep-research-system-card.pdf)；参见 [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)）

## 为什么深度研究比普通搜索难

普通搜索返回一批链接，用户自行阅读整合。深度研究面临三个核心挑战：

1. **信息发散**：复杂主题往往包含多个子问题，单次搜索无法覆盖。
2. **事实更新快**：技术/政策领域信息日新月异，预训练知识会过时。
3. **来源可信度**：用户对研究报告有引用要求，不能无中生有。

因此，深度研究 Agent 需要具备三种核心能力：**问题剖析**（将主题拆解为可检索的子查询）、**多轮信息采集**（多源搜索 + 去重整合）、**反思与总结**（识别知识空白，决定是否继续检索，并生成结构化报告）。

## 整体架构

系统采用经典的前后端分离四层架构：

```mermaid
graph TD
    subgraph 前端层
        UI[Vue3 + TypeScript\n全屏模态 UI / Markdown 渲染]
    end
    subgraph 后端层
        CREATE[FastAPI\nPOST /api/research\n幂等创建 job]
        EVENTS["GET /api/research/{job_id}/events\nSSE 事件流"]
        STORE[Job + Event Log\n状态与断点]
    end
    subgraph 智能体层
        P[TODO Planner\n研究规划专家]
        S[Task Summarizer\n任务总结专家]
        R[Report Writer\n报告撰写专家]
        T1[SearchTool\n多引擎搜索]
        T2[NoteTool\n笔记持久化]
    end
    subgraph 外部服务层
        SE[搜索引擎\nTavily / DuckDuckGo\nPerplexity / SearXNG]
        LLM[LLM 提供商\nOpenAI / DeepSeek / Qwen]
    end

    UI -- POST 创建 --> CREATE
    CREATE --> STORE
    UI -- EventSource GET --> EVENTS
    EVENTS --> STORE
    CREATE --> P
    P --> S
    S --> R
    P & S --> T1
    S --> T2
    T1 --> SE
    P & S & R --> LLM
```

**完整数据流**：用户输入主题 → 前端用带幂等键的 POST 创建研究 job → 后端只启动一次研究副作用并返回 `job_id` → 前端用 `EventSource` 对该 job 建立 GET SSE 连接 → 规划 Agent 分解子任务 → 执行、记录并生成报告 → 后端把带递增 ID 的事件写入日志并推送。连接中断后，浏览器仍连接同一个 job，并通过 `Last-Event-ID` 补收事件，而不是重新发起研究。

## TODO 驱动的研究范式

这是本系统的核心思想：将"研究"这个模糊的复杂任务，转化为"规划 → 执行 → 整合"的有序流程。

```mermaid
flowchart TD
    INPUT[用户输入研究主题] --> PLAN[规划阶段\nTODO Planner\n按覆盖与预算分解]
    PLAN --> EXEC{执行阶段\n逐个子任务循环}
    EXEC --> SEARCH[SearchTool\n执行搜索]
    SEARCH --> SUMM[Task Summarizer\n总结 + 来源引用]
    SUMM --> NOTE[NoteTool\n持久化笔记]
    NOTE --> EXEC
    EXEC --> REPORT[报告阶段\nReport Writer\n整合生成最终报告]
    REPORT --> OUTPUT[输出 Markdown 报告\n含结构化引用]
```

**一个具体的分解示例**（主题："Datawhale 是一个什么样的组织？"）：

```json
[
  {
    "title": "Datawhale 的基本信息",
    "intent": "了解组织定位、成立时间和发展历程",
    "query": "Datawhale organization introduction history 2024"
  },
  {
    "title": "Datawhale 的主要项目",
    "intent": "了解核心开源教程与社区内容",
    "query": "Datawhale projects tutorials open source 2024"
  },
  {
    "title": "Datawhale 的社区文化",
    "intent": "了解价值观与运营模式",
    "query": "Datawhale community culture open learning 2024"
  }
]
```

子任务数量由问题维度、来源独立性、预算和停止条件决定：过粗会漏掉证据，过细会重复检索并增加合并成本。每个子任务包含 `title`（标题）、`intent`（研究意图）、`query`（搜索关键词）；查询语言应匹配目标资料，而不是默认英文一定更好。

## 三 Agent 协作设计

系统设计了三个职责单一的 Agent，顺序协作：

| Agent | 职责 | 输入 | 输出 |
|-------|------|------|------|
| TODO Planner | 将主题分解为子任务 | 研究主题 + 当前日期 | JSON 格式子任务列表 |
| Task Summarizer | 总结单个子任务的搜索结果 | 子任务信息 + 搜索结果 | Markdown 总结 + 来源引用 |
| Report Writer | 整合所有总结，生成最终报告 | 研究主题 + 所有子任务总结 | 完整 Markdown 报告 |

职责单一的好处：每个 Agent 的 Prompt 可以专门优化；模块边界让单独调试更容易，但修改 Planner 或 Summarizer 会改变下游输入，仍要做端到端回归。

### TODO Planner 的核心循环骨架

```python
class PlanningService:
    def __init__(self, llm: HelloAgentsLLM):
        self._agent = ToolAwareSimpleAgent(
            name="TODO Planner",
            system_prompt="你是一个研究规划专家",
            llm=llm,
            tool_call_listener=self._on_tool_call
        )

    def plan_todo_list(self, research_topic: str) -> list[TodoItem]:
        prompt = TODO_PLANNER_PROMPT.format(
            current_date=datetime.now().strftime("%Y年%m月%d日"),
            research_topic=research_topic,
        )
        response = self._agent.run(prompt)
        tasks = self._extract_json(response)  # 严格解析完整 JSON 数组
        return [TodoItem(**t) for t in tasks]

    def _extract_json(self, response: str) -> list[dict]:
        """解析完整 JSON，拒绝额外内容、空计划与非对象条目；真实上限由 PlanPolicy 约束。"""
        tasks = json.loads(response)
        if not isinstance(tasks, list) or not tasks or not all(isinstance(t, dict) for t in tasks):
            raise ValueError("计划必须为非空 JSON 对象数组")
        return tasks
```

### 主协调器的核心循环

```python
class DeepResearchAgent:
    def run(self, research_topic: str) -> str:
        # 阶段 1：规划
        self._emit({"type": "status", "message": "正在规划研究任务..."})
        todo_list = self.planner.plan_todo_list(research_topic)
        self._emit({"type": "tasks", "tasks": [t.dict() for t in todo_list]})

        # 阶段 2：逐个执行
        task_summaries = []
        for task in todo_list:
            self._emit({"type": "status", "message": f"正在研究：{task.title}"})

            search_results = self.search_service.search(task.query)
            summary, source_urls = self.summarizer.summarize_task(task, search_results)

            # 持久化到本地笔记
            self.notes_service.save_task_summary(task, search_results, summary)
            task_summaries.append((task, summary, source_urls))

            self._emit({"type": "task_completed", "task_id": task.id})

        # 阶段 3：生成报告
        self._emit({"type": "status", "message": "正在生成报告..."})
        report = self.reporter.generate_report(research_topic, task_summaries)
        self._emit({"type": "report", "content": report})

        return report
```

## 工具系统：SearchTool + NoteTool

### SearchTool：多引擎搜索

深度研究的质量高度依赖搜索结果的广度与准确度。系统扩展了 `SearchTool`，支持多个后端：

| 搜索引擎 | 特点 | 适用场景 |
|---------|------|---------|
| Tavily | AI 优化召回，直接返回摘要 | 通用研究，默认推荐 |
| DuckDuckGo | 部分接入方式无需 API Key | 开发测试；外部查询仍须满足数据和隐私策略 |
| Perplexity | 返回 AI 综合答案 + 来源 | 需要预综合的场景 |
| SearXNG | 开源自托管元搜索 | 私有化部署需求 |
| Advanced（混合模式） | 组合多引擎，去重合并 | 高质量研究需求 |

两个必做的后处理步骤：

```python
def deduplicate_sources(sources: list[dict]) -> list[dict]:
    """去除重复 URL，避免同一来源多次进入上下文"""
    seen = set()
    return [s for s in sources if s["url"] not in seen and not seen.add(s["url"])]

def limit_source_tokens(source: dict, max_tokens: int, tokenizer) -> dict:
    """使用目标模型对应的 tokenizer 执行硬 token 上限。"""
    token_ids = tokenizer.encode(source["snippet"])
    if len(token_ids) <= max_tokens:
        return source

    if max_tokens < 0:
        raise ValueError("max_tokens must be nonnegative")
    clipped = token_ids[:max_tokens]
    snippet = tokenizer.decode(clipped)
    while len(tokenizer.encode(snippet)) > max_tokens and clipped:
        clipped.pop()
        snippet = tokenizer.decode(clipped)
    if len(tokenizer.encode(snippet)) > max_tokens:
        raise ValueError("tokenizer cannot represent this budget")
    return {**source, "snippet": snippet, "truncated": True}
```

字符数与 token 数的映射会随模型、语言和文本内容变化，尤其不能用英文经验倍率约束中文。若只是限制 UI 预览长度，可以按字符截断；若约束模型上下文或费用，必须使用目标模型对应的 tokenizer，或调用提供商的 token counting API。

还可以加一层搜索结果缓存，避免相同查询重复消耗 API 配额；授权范围与策略版本由服务端构造，缓存命中仍要检查时效及访问权限。示例假设其他影响结果的搜索选项固定：

```python
def _generate_cache_key(self, query: str, max_results: int, trusted_scope: str, policy_version: str) -> str:
    content = json.dumps([query, max_results, self.config.search_api.value, trusted_scope, policy_version], ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(content.encode()).hexdigest()
```

### NoteTool：笔记持久化

每个子任务的搜索结果和总结都以 Markdown 文件形式落盘，便于审计和断点恢复：

```
workspace/
├── notes/
│   ├── 1.md   # 子任务 1 的搜索原文 + 总结 + 来源
│   ├── 2.md
│   └── 3.md
└── reports/
    └── final_report.md
```

### ToolAwareSimpleAgent：工具调用监听扩展

为了将 Agent 的每次工具调用实时推送到前端，系统在基础 `SimpleAgent` 上扩展了 `ToolAwareSimpleAgent`，在 `_execute_tool_call` 中插入回调钩子：每次工具调用时触发 `tool_call_listener`，将经过授权检查、脱敏且适合对该任务拥有者公开的工具名称、参数摘要、结果摘要通过 SSE 推送给用户，让"黑盒转圈"变成可见的研究轨迹，极大提升可观测性。

## 前后端实时通信：SSE

系统使用 SSE（Server-Sent Events）实现研究进度的流式推送，而非 WebSocket——SSE 更轻量，天然适合单向服务器推送场景。

`EventSource` 只能发起 GET，不适合同时承担“创建研究任务”的副作用。下面把写操作和事件订阅分开：POST 使用幂等键创建 job，GET 只读取该 job 的事件。以下是单用户、仅本地测试的内存示例，展示协议与重连语义，不可直接暴露给多个用户。生产环境应使用带 TTL 的持久化 job/event store，在创建时绑定经认证的 owner 与租户，幂等索引按 owner、操作和键分区，每次 GET 订阅重验访问权；随机 job_id 不是授权。

**后端 FastAPI：幂等创建 + 可续传 SSE**：

```python
import asyncio
import json
from dataclasses import dataclass, field
from uuid import uuid4

from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI()

class CreateResearchRequest(BaseModel):
    topic: str

@dataclass
class ResearchJob:
    topic: str
    events: list[tuple[int, dict]] = field(default_factory=list)
    done: bool = False
    changed: asyncio.Condition = field(default_factory=asyncio.Condition)
    task: asyncio.Task | None = None

jobs: dict[str, ResearchJob] = {}
idempotency_index: dict[str, str] = {}
create_lock = asyncio.Lock()

async def publish(job: ResearchJob, payload: dict) -> None:
    async with job.changed:
        event_id = len(job.events) + 1
        job.events.append((event_id, payload))
        job.changed.notify_all()

async def run_research(job: ResearchJob) -> None:
    try:
        await publish(job, {"type": "progress", "stage": "planning"})
        todo_items = await planning_service.plan_todo_list(job.topic)
        await publish(job, {
            "type": "plan",
            "data": [item.model_dump() for item in todo_items],
        })

        task_summaries = []
        for task in todo_items:
            await publish(job, {
                "type": "progress",
                "stage": "executing",
                "text": f"正在研究：{task.title}",
            })
            results = await search_service.search(task.query)
            summary, urls = await summarization_service.summarize_task(task, results)
            task_summaries.append((task, summary, urls))
            await publish(job, {
                "type": "task_summary",
                "task_id": task.id,
                "summary": summary,
            })

        report = await reporting_service.generate_report(job.topic, task_summaries)
        await publish(job, {"type": "report", "data": report})
        await publish(job, {"type": "completed"})
    except Exception:
        # 生产服务应在受控日志中记录详细异常；事件流只返回稳定错误码和安全文案。
        await publish(job, {
            "type": "error",
            "code": "research_failed",
            "message": "研究任务失败，请稍后重试",
        })
    finally:
        async with job.changed:
            job.done = True
            job.changed.notify_all()

@app.post("/api/research", status_code=202)
async def create_research(
    body: CreateResearchRequest,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    if not idempotency_key:
        raise HTTPException(400, "缺少幂等键")
    async with create_lock:
        if idempotency_key in idempotency_index:
            job_id = idempotency_index[idempotency_key]
            if jobs[job_id].topic != body.topic:
                raise HTTPException(409, "幂等键已用于不同的研究主题")
            return {"job_id": job_id}

        job_id = uuid4().hex
        job = ResearchJob(topic=body.topic)
        jobs[job_id] = job
        idempotency_index[idempotency_key] = job_id
        # jobs 持有 task 的强引用；重复幂等请求只返回现有 job_id。
        job.task = asyncio.create_task(run_research(job))
        return {"job_id": job_id}

async def research_events(job: ResearchJob, last_event_id: int):
    cursor = last_event_id
    while True:
        async with job.changed:
            await job.changed.wait_for(
                lambda: len(job.events) > cursor or job.done
            )
            pending = job.events[cursor:]
            done = job.done

        for event_id, payload in pending:
            cursor = event_id
            data = json.dumps(payload, ensure_ascii=False)
            yield f"id: {event_id}\ndata: {data}\n\n"

        if done and cursor >= len(job.events):
            break

@app.get("/api/research/{job_id}/events")
async def get_research_events(
    job_id: str,
    last_event_id: str | None = Header(default=None, alias="Last-Event-ID"),
):
    job = jobs.get(job_id)
    if job is None:
        raise HTTPException(404, "research job 不存在或已过期")

    try:
        cursor = int(last_event_id or "0")
        if cursor < 0 or cursor > len(job.events):
            raise ValueError("cursor outside current event log")
    except ValueError:
        raise HTTPException(400, "Last-Event-ID 必须是非负整数")

    return StreamingResponse(
        research_events(job, cursor),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache"},
    )
```

**前端 TypeScript：先创建一次，再订阅同一 job**：

```typescript
// composables/useResearch.ts
export function useResearch() {
  const progressText = ref('')
  const markdownContent = ref('')
  const isLoading = ref(false)

  // 新用户操作才分配新键；创建响应未知时，重试者须重用同一个键。
  const startResearch = async (topic: string, idempotencyKey: string) => {
    isLoading.value = true

    const response = await fetch('/api/research', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ topic }),
    })
    if (!response.ok) {
      isLoading.value = false
      throw new Error(`创建研究任务失败: ${response.status}`)
    }

    const { job_id: jobId } = await response.json() as { job_id: string }
    const es = new EventSource(
      `/api/research/${encodeURIComponent(jobId)}/events`,
    )

    es.onmessage = (event) => {
      const data = JSON.parse(event.data)
      switch (data.type) {
        case 'progress':
          progressText.value = data.text ?? data.stage
          break
        case 'report':
          markdownContent.value = data.data
          break
        case 'completed':
          isLoading.value = false
          es.close()
          break
        case 'error':
          isLoading.value = false
          es.close()
          break
      }
    }

    es.onerror = () => {
      // 不重新 POST。EventSource 会对同一 GET 自动重连，并发送 Last-Event-ID。
      // 只有收到 completed/error 或用户主动取消时才 close。
      progressText.value = '连接中断，正在恢复事件流…'
    }
  }

  return { progressText, markdownContent, isLoading, startResearch }
}
```

## 关键工程点总结

**1. 提示词的 JSON 约束**

规划 Agent 的输出需要被程序解析，必须在 Prompt 中明确约束：

- "只返回 JSON，不要包含任何其他文字"
- 提供完整的 JSON Schema 示例
- 应用端严格解析完整 JSON 并按 schema、数量及字段边界校验；失败则明确重试或拒绝，不能用贪婪正则随意截掉未知内容

**2. 搜索质量控制**

- 搜索关键词按目标来源语言与领域选定，跨语言时比较召回和实体保真
- 结果去重（同一 URL 可能出现在多个搜索引擎）
- 用目标 tokenizer 执行 token 上限（防止长摘要撑爆 Agent 上下文窗口）
- 搜索缓存（相同查询不重复消耗 API 配额）

**3. 规划质量评估**

可以对规划结果做自动化评分：

```python
def evaluate_plan(todo_items: list[TodoItem], policy: PlanPolicy) -> dict:
    score = 100
    suggestions = []
    if len(todo_items) < policy.min_tasks:
        score -= policy.missing_coverage_penalty
        suggestions.append("子任务少于当前研究策略要求，请检查覆盖面")
    if len(todo_items) > policy.max_tasks:
        score -= policy.redundancy_penalty
        suggestions.append("子任务多于当前研究策略上限，请检查重复项")
    for task in todo_items:
        if len(task.query.split()) < policy.min_query_terms:
            score -= policy.query_penalty
            suggestions.append(f"任务「{task.title}」搜索查询未达到当前策略要求")
    return {"score": score, "suggestions": suggestions}
```

**4. 持久化与断点恢复**

NoteTool 将每个子任务的中间结果落盘，支持研究中断后从上次进度恢复，也为后续的质量审计提供完整的研究轨迹。

**5. 可观测性设计**

`ToolAwareSimpleAgent` 的回调机制 + SSE 推送，让用户在等待过程中能看到 Agent 正在做什么（搜索哪个关键词、调用了哪个工具、当前执行阶段），而非面对一个"黑盒转圈"。

## 架构扩展思路

当前系统是**顺序协作**模式（规划 → 执行 → 报告，同一时间只有一个 Agent 在工作）。面对更复杂的研究需求，可以考虑以下扩展方向：

```mermaid
graph LR
    PLAN[规划 Agent] --> T1[子任务 1\n并行执行]
    PLAN --> T2[子任务 2\n并行执行]
    PLAN --> T3[子任务 3\n并行执行]
    T1 & T2 & T3 --> MERGE[结果聚合层]
    MERGE --> REFLECT{反思 Agent\n是否有知识空白?}
    REFLECT -- 有 --> PLAN
    REFLECT -- 无 --> REPORT[报告 Agent]
```

- **并行执行**：多个子任务同时运行，大幅缩短研究时长（需要处理并发请求配额限制）。
- **反思循环（Reflection Loop）**：报告完成后，让另一个 Agent 评估报告质量，识别未覆盖的知识点，触发补充研究。
- **多源融合**：除搜索引擎外，接入学术数据库（arXiv）、代码仓库（GitHub）、知识图谱等专业数据源。

## 常见误区与最佳实践

**常见误区**：
- 认为存在通用子任务数量：应根据覆盖矩阵、依赖关系、并发/成本预算和证据增量动态拆分；当新搜索不再增加独立证据时停止扩张。
- 忽视搜索结果的 Token 管理：不做预算就把摘要全部喂给总结 Agent，可能触发上下文长度限制；字符截断不能替代目标模型 tokenizer。
- 期望 LLM 输出严格 JSON：即使 Prompt 要求很明确，LLM 有时仍会在 JSON 前后附加说明性文字，解析层必须做防御性处理。
- 不考虑来源引用：深度研究的可信度来自引用，总结 Agent 的 Prompt 必须明确要求为每个观点标注来源。

**最佳实践**：
- 搜索关键词与目标来源语言相匹配；需要近期资料时使用适当日期范围，并核对每条依据的实际发布时间、更新与适用性。
- 每个 Agent 的 Prompt 中包含具体输出示例（Few-shot），比纯描述更有效。
- 生产环境可对规范化查询和稳定来源做带 TTL/版本的缓存；命中率、节省金额和陈旧风险用真实流量测量，不假定固定百分比。
- 用 NoteTool 落盘研究过程，不仅支持断点恢复，还能构成"研究轨迹"数据集，用于后续 Agent 的微调。

## 面试常问要点

- 深度研究 Agent 与普通 RAG 问答 Agent 的本质区别是什么？
- TODO 驱动范式的"规划 → 执行 → 整合"三阶段各自的职责是什么？
- 为什么选择三个专职 Agent 而不是一个全能 Agent？职责单一带来什么工程优势？
- SSE 和 WebSocket 在实时流式场景中如何选择？各有什么优缺点？
- 搜索结果去重和 Token 截断解决了什么问题？如果不做会出现什么后果？
- 如何评估规划 Agent 生成的子任务质量？给出量化指标。
- `ToolAwareSimpleAgent` 的回调机制解决了什么问题？可以用于哪些场景？

## 练一练

### 高频考点题 1：TODO 驱动的研究范式

文中的深度研究系统，三个 Agent 的分工是？

- A. 三个 Agent 都完整做一遍研究，最后投票选出最好的报告
- B. 一个拆任务，一个总结子任务，一个写报告
- C. 一个 Agent 负责搜索，另外两个分别负责润色和翻译
- D. Report Writer 负责拆分子任务

**答案：B。** 这就是「规划 → 执行 → 整合」三段流程。职责单一的好处是每个 Prompt 可以专门优化，便于单独调试某一阶段，但输入输出变更仍可能影响下游，必须做集成回归。

### 高频考点题 2：SSE 断线重连

前端用 SSE 接收研究进度，连接中断后应该怎么恢复？

- A. 重新 POST 一次开启新的研究任务，再订阅新任务的事件
- B. 改用 EventSource 直接发 POST 创建任务，断线后自动重建
- C. 先 POST 建 job，再 GET 订阅，断线带 Last-Event-ID 重连
- D. 断线后只能放弃这次研究

**答案：C。** EventSource 只能发 GET，不适合承担创建任务的副作用。把创建和订阅分开，重连时就不会重复发起研究。

### 高频考点题 3：子任务拆多少

研究主题应该拆成多少个子任务？

- A. 固定 5 个
- B. 越多越好，子任务越细，检索覆盖越全面
- C. 越少越好，省钱
- D. 按问题维度和预算动态决定，证据不再增加就停止

**答案：D。** 不存在通用数量。拆得太粗会漏证据，太细会重复检索、增加合并成本。

## 参考资料

- [Deep Research System Card](https://cdn.openai.com/deep-research-system-card.pdf)
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
