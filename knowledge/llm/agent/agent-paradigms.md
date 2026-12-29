智能体不止一种思考方式。除了 ReAct 的"边想边做"，业界还形成了几种更具针对性的范式：**Reflection（反思范式）**、**Plan-and-Execute（先规划后执行）**、**Tool-Use（工具调用）**。理解它们各自的适用边界，是构建生产级智能体的必要前提。

## 一、Reflection / Self-Refine：反思范式

### 核心思想

人类写作、编程时都有一个习惯：完成初稿后回头检视，发现错误再修改。Reflection 范式就是将这一"事后自我校正"机制引入智能体。

其工作流由三步构成：**执行（Execution）→ 反思（Reflection）→ 优化（Refinement）**，构成一个可重复的迭代循环。

- **执行**：智能体用已有方法（可以是直接生成，也可以嵌套 ReAct）产出初稿。
- **反思**：一个"评审员"角色的 LLM 调用（可以是同一模型加不同 Prompt，也可以是独立模型）对初稿进行批判，输出结构化反馈。
- **优化**：智能体根据反馈修改初稿，生成新版本。

这里要区分两项研究：[Self-Refine](https://arxiv.org/abs/2303.17651)用同一模型生成、反馈和修订，不额外更新权重；[Reflexion](https://arxiv.org/abs/2303.11366)则把任务反馈提炼为文字反思，存入情景记忆以影响后续试验。下文是反馈—修订的教学骨架，不是 Reflexion 完整算法。两篇论文报告各自任务条件下的改善，更多自评轮次不能保证质量提高。

形式化地，第 $i$ 轮迭代中，反思模型 $\pi_\text{reflect}$ 对当前输出 $O_i$ 生成反馈 $F_i$：

$$
F_i = \pi_\text{reflect}(\text{Task},\, O_i)
$$

优化模型 $\pi_\text{refine}$ 基于任务、旧版输出和反馈生成新输出：

$$
O_{i+1} = \pi_\text{refine}(\text{Task},\, O_i,\, F_i)
$$

“无需改进”可以作为停止继续修订的候选信号，但不构成验收证据。系统还需独立测试或评分，并在达到迭代、时间、token 预算或无进展条件时停止。

```mermaid
flowchart LR
    T[任务] --> E[初始执行<br/>生成初稿 O₀]
    E --> R{Reflection<br/>评审员分析}
    R -- 发现问题 --> RF[Refinement<br/>生成优化稿 Oᵢ₊₁]
    RF --> R
    R -- 自评无需改进 --> V{独立验收<br/>测试或证据检查}
    V -- 通过 --> DONE[最终输出]
    V -- 未通过 / 证据不足 --> STOP[失败 / 需干预]

    style E fill:#6366f1,color:#fff
    style R fill:#d97706,color:#fff
    style RF fill:#059669,color:#fff
    style V fill:#2563eb,color:#fff
    style DONE fill:#059669,color:#fff
    style STOP fill:#dc2626,color:#fff
```

[Self-Refine 官方项目页](https://selfrefine.info/)将停止条件设为任务相关，并用人工评价或任务指标报告效果。图中的独立验收是应用层放行门；下方教学代码只返回待验收候选，未接入验收器或证据不足时不能声称验证通过。

### 三套提示词

下面的教学实现为生成、反馈和修订分别提供提示词；角色拆分不是所有反思实现都必须采用的协议：

```python
# ── 1. 初始执行提示词 ──────────────────────────────────────────────
INITIAL_PROMPT = """
你是一位资深 Python 工程师。请根据以下要求编写函数，
包含完整函数签名、文档字符串，遵循 PEP 8。

要求: {task}

请直接输出代码，不含多余解释。
"""

# ── 2. 反思提示词（评审员角色） ────────────────────────────────────
REFLECT_PROMPT = """
你是极其严格的代码评审专家，专注于算法效率。
请分析以下 Python 代码的时间复杂度，判断是否存在更优算法。
若存在，请清晰指出瓶颈并给出改进建议。
若算法已最优，回复"无需改进"。

任务: {task}
代码:
<CODE>
{code}
</CODE>

直接输出反馈，不含多余说明。
"""

# ── 3. 优化提示词 ──────────────────────────────────────────────────
REFINE_PROMPT = """
你是资深 Python 工程师，正根据评审反馈优化代码。

任务: {task}
上一版代码:
<CODE>
{last_code}
</CODE>
评审反馈:
{feedback}

请生成优化后的新版本，直接输出代码。
"""
```

### 短期记忆模块

反思迭代需要记住"历史尝试"，否则每次优化都是无状态的从头来过：

```python
import time
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

class BudgetExceeded(RuntimeError):
    pass

@dataclass
class RuntimeBudget:
    """所有模型循环共享的步数、墙钟时间和实际 token 预算。"""
    max_model_steps: int
    max_seconds: float
    max_total_tokens: int
    model_steps: int = 0
    total_tokens: int = 0
    started_at: float = field(default_factory=time.monotonic)

    def before_model_call(self) -> None:
        if self.model_steps >= self.max_model_steps:
            raise BudgetExceeded("model step budget exhausted")
        if self.total_tokens >= self.max_total_tokens:
            raise BudgetExceeded("token budget exhausted")
        if time.monotonic() - self.started_at >= self.max_seconds:
            raise BudgetExceeded("wall-clock budget exhausted")

    def after_model_call(self, actual_tokens: int) -> None:
        self.model_steps += 1
        self.total_tokens += actual_tokens
        if self.total_tokens > self.max_total_tokens:
            raise BudgetExceeded("token budget exhausted")

class Memory:
    """存储执行与反思的迭代轨迹。"""

    def __init__(self):
        self.records: List[Dict[str, Any]] = []

    def add(self, record_type: str, content: str):
        """record_type: 'execution' | 'reflection'"""
        self.records.append({"type": record_type, "content": content})

    def get_trajectory(self) -> str:
        """序列化为可注入提示词的字符串。"""
        parts = []
        for r in self.records:
            label = "上一轮代码" if r["type"] == "execution" else "评审反馈"
            parts.append(f"--- {label} ---\n{r['content']}")
        return "\n\n".join(parts)

    def last_execution(self) -> Optional[str]:
        for r in reversed(self.records):
            if r["type"] == "execution":
                return r["content"]
        return None
```

### ReflectionAgent 教学骨架

示例假设适配器提供 `think_with_usage` 和实际 token 用量，尚未连接真实模型执行。循环前后检查预算不等于能中断阻塞调用；适配器还需将剩余 deadline 传为请求超时，并限制单次输出。

```python
class ReflectionAgent:
    def __init__(self, llm_client, max_iterations: int, runtime_policy):
        self.llm = llm_client
        # 每次 run 单独建立记忆，不把旧任务轨迹挂在实例上。
        self.max_iterations = max_iterations
        self.runtime_policy = runtime_policy

    def _call(self, prompt: str, budget: RuntimeBudget) -> str:
        budget.before_model_call()
        # 适配层必须返回文本和提供商报告的实际 token 用量。
        result = self.llm.think_with_usage([{"role": "user", "content": prompt}])
        budget.after_model_call(result.usage.total_tokens)
        return result.text or ""

    def run(self, task: str) -> str:
        budget = RuntimeBudget(
            max_model_steps=self.runtime_policy.max_model_steps,
            max_seconds=self.runtime_policy.max_seconds,
            max_total_tokens=self.runtime_policy.max_total_tokens,
        )
        memory = Memory()  # 本次运行独享，避免跨任务残留
        # 1. 初始执行
        initial_code = self._call(INITIAL_PROMPT.format(task=task), budget)
        memory.add("execution", initial_code)
        print("初稿生成完毕。")

        # 2. 迭代反思与优化
        for i in range(1, self.max_iterations + 1):
            print(f"\n── 第 {i} 轮迭代 ──")
            last_code = memory.last_execution()

            # 反思
            feedback = self._call(
                REFLECT_PROMPT.format(task=task, code=last_code), budget
            )
            memory.add("reflection", feedback)
            print(f"反馈: {feedback[:80]}...")

            if feedback.strip() == "无需改进":
                print("停止继续修订；结果仍需独立验收。")
                break

            # 优化
            refined = self._call(
                REFINE_PROMPT.format(
                    task=task, last_code=last_code, feedback=feedback
                ),
                budget,
            )
            memory.add("execution", refined)

        return memory.last_execution() or ""
```

**手工教学示意（查找不大于 n 的素数；不是实测输出）**：

- 初稿：试除法，时间复杂度 $O(n\sqrt{n})$
- 第 1 轮反思：指出效率瓶颈，建议改为埃拉托斯特尼筛法
- 第 1 轮优化：筛法实现，复杂度降至 $O(n \log\log n)$
- 第 2 轮反思：提出停止修订；仍需验证素数结果、边界和资源占用，不能凭模型评价证明算法最优

### 成本收益分析

| 维度 | 评估 |
|------|------|
| API 调用次数 | 每个完整修订轮额外 2 次，完成 $k$ 轮为 $2k+1$ 次；反思后提前停止或预算耗尽时另计 |
| 总延迟 | 串行叠加，随每轮模型/工具耗时和迭代次数增长；在目标任务上测量 |
| 输出质量变化 | 需在目标任务与固定评分口径上测量；更多迭代不保证更好 |
| 提示词复杂度 | 高，需要为执行/反思/优化三种角色各自调试 |

**适用场景**：有可操作评审标准、允许额外调用且可验证改稿质量的任务。是否用于实时请求取决于实际延迟预算，而不是范式名称。

---

## 二、Plan-and-Execute：先规划后执行

### 核心思想

Lei Wang 等人于 2023 年提出 [Plan-and-Solve Prompting](https://arxiv.org/abs/2305.04091)，重点缓解零样本 CoT 的漏步骤问题：先划分子任务，再按计划求解。它是提示策略，不能等同于所有工具型 Plan-and-Execute 架构。[LangChain 的工程示例](https://www.langchain.com/blog/planning-agents)明确包含执行后的重规划。下面先讲一个不重规划、顺序推进的简化版本：

1. **规划阶段（Planning）**：LLM 接收完整问题，输出一个分步执行计划。此阶段不执行任何操作，只生成计划列表。
2. **执行阶段（Solving）**：执行器按照计划顺序逐步推进，将每步的结果作为下一步的输入。

形式化地，规划阶段：

$$
P = (p_1, p_2, \ldots, p_n) = \pi_\text{plan}(q)
$$

执行阶段第 $i$ 步：

$$
s_i = \pi_\text{solve}(q,\, P,\, (s_1,\ldots,s_{i-1}))
$$

```mermaid
flowchart TD
    Q[用户问题] --> P[Planner\n生成步骤列表 P = p₁,p₂,...,pₙ]
    P --> E1[执行 p₁\n得到 s₁]
    E1 --> E2[执行 p₂\n输入包含 s₁]
    E2 --> E3[...]
    E3 --> EN[执行 pₙ\n输入包含所有前序结果]
    EN --> DONE[最终答案 sₙ]

    style P fill:#6366f1,color:#fff
    style DONE fill:#dc2626,color:#fff
```

与 ReAct 的对比：

| 维度 | ReAct | Plan-and-Execute |
|------|-------|-----------------|
| 决策时机 | 每步动态决策 | 先一次性规划，后顺序执行 |
| 中途纠错 | 可依据观察提出调整，仍需验证 | 本文静态示例不重规划；其他实现可加入重规划 |
| 全局结构性 | 是否维护全局计划由应用决定 | 显式保存分步计划 |
| 适合任务类型 | 探索性、结果依赖未知 | 结构清晰、步骤可提前分解 |
| LLM 调用次数 | 动态（步骤数不确定） | 规划 1 次 + 执行 n 次，可预估 |

### Planner 实现

```python
import json

PLANNER_PROMPT = """
你是顶级 AI 规划专家。将以下问题分解为逻辑顺序的若干子步骤。
每个步骤目标明确、可验证，并按前后依赖顺序安排。
只输出 JSON 字符串数组，不要使用 Markdown 代码围栏。

问题: {question}

["步骤1描述", "步骤2描述"]
"""

class Planner:
    def __init__(self, llm_client, max_plan_steps: int):
        self.llm = llm_client
        self.max_plan_steps = max_plan_steps

    def plan(self, question: str, budget: RuntimeBudget) -> list[str]:
        prompt = PLANNER_PROMPT.format(question=question)
        budget.before_model_call()
        result = self.llm.think_with_usage([{"role": "user", "content": prompt}])
        budget.after_model_call(result.usage.total_tokens)
        response = result.text or ""
        try:
            result = json.loads(response)
            if not isinstance(result, list) or not all(
                isinstance(step, str) for step in result
            ):
                return []
            if not result or len(result) > self.max_plan_steps or any(
                not step.strip() for step in result
            ):
                return []  # 不截断依赖计划；由调用方澄清、重规划或停止
            return result
        except Exception as e:
            print(f"解析计划失败: {e}")
            return []
```

### Executor 与状态管理

```python
EXECUTOR_PROMPT = """
你是顶级 AI 执行专家，严格按计划逐步解决问题。

原始问题: {question}
完整计划: {plan}
已完成步骤与结果:
{history}

当前步骤: {current_step}

仅输出当前步骤的答案，不含其他内容。
"""

class Executor:
    def __init__(self, llm_client):
        self.llm = llm_client

    def execute(
        self, question: str, plan: list[str], budget: RuntimeBudget
    ) -> str:
        history = ""
        last_result = ""

        for i, step in enumerate(plan, 1):
            print(f"执行步骤 {i}/{len(plan)}: {step}")
            prompt = EXECUTOR_PROMPT.format(
                question=question,
                plan="\n".join(f"{j+1}. {s}" for j, s in enumerate(plan)),
                history=history if history else "（尚无）",
                current_step=step
            )
            budget.before_model_call()
            response = self.llm.think_with_usage(
                [{"role": "user", "content": prompt}]
            )
            budget.after_model_call(response.usage.total_tokens)
            step_result = response.text or ""
            history += f"步骤{i}: {step}\n结果: {step_result}\n\n"
            last_result = step_result
            print(f"  结果: {step_result}")

        return last_result
```

### 组装 PlanAndExecuteAgent

```python
class PlanAndExecuteAgent:
    def __init__(self, llm_client, runtime_policy):
        self.planner  = Planner(llm_client, runtime_policy.max_plan_steps)
        self.executor = Executor(llm_client)
        self.runtime_policy = runtime_policy

    def run(self, question: str) -> str:
        budget = RuntimeBudget(
            max_model_steps=self.runtime_policy.max_model_steps,
            max_seconds=self.runtime_policy.max_seconds,
            max_total_tokens=self.runtime_policy.max_total_tokens,
        )
        plan = self.planner.plan(question, budget)
        if not plan:
            return "无法生成有效计划"
        print(f"\n生成计划: {plan}\n")
        return self.executor.execute(question, plan, budget)

# 示例：多步数学题
agent = PlanAndExecuteAgent(llm, runtime_policy)
answer = agent.run(
    "水果店周一卖出 15 个苹果，周二是周一的两倍，"
    "周三比周二少 5 个。三天总共卖出多少个？"
)
# 计划: ['计算周二: 15×2=30', '计算周三: 30-5=25', '总计: 15+30+25=70']
# 最终答案: 70
```

### 适用场景

Plan-and-Execute 特别适合以下类型的任务：
- **多步数学或逻辑推理**：步骤之间有严格的前后依赖关系
- **报告生成**：先确定章节结构，再逐章填写内容
- **代码架构设计**：先规划模块划分，再逐模块实现
- **流程自动化**：任务流程固定，每步目标明确

本文不重规划的静态示例不适合步骤高度依赖运行时观察的任务。可以评估 ReAct，或给显式计划增加有预算的重规划；两者也可组合，需按任务成功、延迟与成本比较。

---

## 三、Tool-Use：工具调用范式

[Toolformer](https://arxiv.org/abs/2302.04761) 研究了语言模型通过自监督方式学习何时调用外部 API 以及如何使用返回结果；它与产品 API 的 function-calling 协议相关，但不是同一个抽象层。


### 核心思想

Tool-Use（工具调用）是一种更通用的范式视角，可以看作是 ReAct 的底层机制抽象。它的核心问题是：**如何让 LLM 知道什么时候、调用哪个工具、用什么参数？**

现代 LLM 的 Function Calling / Tool Use 接口是 Tool-Use 范式的一类产品化实现。它通过结构化 schema 定义工具，并让模型输出结构化调用，可减少应用层正则解析；整体可靠性仍取决于目标模型对 schema 的遵循、API 契约、参数校验与错误恢复，必须在真实任务集上验证。

```mermaid
flowchart LR
    U[用户请求] --> LLM[LLM\n分析意图]
    LLM -- "决定调用工具" --> TC[Tool Call\n结构化 JSON]
    TC --> TE[Tool Executor\n实际执行]
    TE -- "返回结果" --> LLM2[LLM\n整合结果，继续推理]
    LLM2 -- "完成任务" --> RESP[最终响应]
    LLM2 -- "需要更多工具" --> TC

    style TC fill:#059669,color:#fff
    style TE fill:#d97706,color:#fff
```

### 工具定义：三要素

一个良好定义的工具必须包含三个核心要素：

| 要素 | 说明 | 示例 |
|------|------|------|
| **名称（Name）** | 唯一标识符，LLM 在调用时使用 | `web_search` |
| **描述（Description）** | 与名称、参数 schema、对话和系统约束共同帮助模型判断何时使用 | "查询实时信息；不适合数学计算" |
| **参数 Schema（Parameters）** | 结构化描述输入格式，通常是 JSON Schema | `{"query": {"type": "string"}}` |

描述的质量直接影响工具调用准确率，这是 Tool-Use 范式中最需要精心打磨的部分。

### Function Calling 骨架（Python，以 OpenAI 兼容接口为例）

```python
import ast
import json
import math
import operator
import time
from openai import OpenAI

client = OpenAI()

_BIN_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}
_UNARY_OPS = {ast.UAdd: operator.pos, ast.USub: operator.neg}

def safe_calculate(expression: str) -> str:
    """解释白名单算术 AST；名称、函数调用、属性和下标一律拒绝。"""
    if len(expression) > 256:
        raise ValueError("expression too long")
    tree = ast.parse(expression, mode="eval")

    def evaluate(node):
        if isinstance(node, ast.Expression):
            return evaluate(node.body)
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            value = node.value
        elif isinstance(node, ast.UnaryOp) and type(node.op) in _UNARY_OPS:
            value = _UNARY_OPS[type(node.op)](evaluate(node.operand))
        elif isinstance(node, ast.BinOp) and type(node.op) in _BIN_OPS:
            left, right = evaluate(node.left), evaluate(node.right)
            if isinstance(node.op, ast.Pow) and abs(right) > 10:
                raise ValueError("exponent outside policy")
            value = _BIN_OPS[type(node.op)](left, right)
        else:
            raise ValueError(f"disallowed syntax: {type(node).__name__}")
        if not math.isfinite(float(value)) or abs(value) > 1e100:
            raise ValueError("result outside policy")
        return value

    return str(evaluate(tree))

# 1. 定义工具 schema
tools = [
    {
        "type": "function",
        "function": {
            "name": "web_search",
            "description": "搜索互联网获取实时信息。适用于时事、最新数据；不适合数学计算。",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "搜索关键词"
                    }
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "calculator",
            "description": "计算白名单算术表达式；结果受 Python 数值精度与资源策略限制。",
            "parameters": {
                "type": "object",
                "properties": {
                    "expression": {
                        "type": "string",
                        "description": "合法的数学表达式，如 '(123 + 456) * 789'"
                    }
                },
                "required": ["expression"]
            }
        }
    }
]

# 2. 工具路由层
def dispatch_tool(name: str, args: dict) -> str:
    if name == "web_search":
        return web_search(args["query"])       # 对接真实搜索 API
    elif name == "calculator":
        return safe_calculate(args["expression"])
    return f"Unknown tool: {name}"

# 3. Tool-Use 循环（以官方文档为准）
def run_with_tools(user_message: str) -> str:
    messages = [{"role": "user", "content": user_message}]
    deadline = time.monotonic() + runtime_policy.max_seconds
    total_tokens = 0

    for _step in range(runtime_policy.max_model_steps):
        if time.monotonic() >= deadline or total_tokens >= runtime_policy.max_total_tokens:
            return "任务因运行预算耗尽而停止"
        response = client.chat.completions.create(
            model=runtime_policy.model,
            messages=messages,
            tools=tools,
            tool_choice="auto"
        )
        total_tokens += response.usage.total_tokens
        if total_tokens > runtime_policy.max_total_tokens or time.monotonic() >= deadline:
            return "任务因运行预算耗尽而停止"
        msg = response.choices[0].message

        # 没有工具调用，直接返回
        if not msg.tool_calls:
            if response.choices[0].finish_reason != "stop":
                return "模型输出未正常结束，不能当作完整结果"
            return msg.content or "模型未返回可用结果"

        # 追加 assistant 消息（含 tool_calls）
        messages.append(msg)

        # 执行每个工具调用，将结果追加为 tool 消息
        for tc in msg.tool_calls:
            if time.monotonic() >= deadline:
                return "任务因运行预算耗尽而停止"
            args = json.loads(tc.function.arguments)
            result = dispatch_tool(tc.function.name, args)
            messages.append({
                "role": "tool",
                "tool_call_id": tc.id,
                "content": result
            })
        # 下一轮前还会再次检查步数、墙钟时间和实际 token 用量。

    return "任务因模型调用步数预算耗尽而停止"

result = run_with_tools("2025 年华为最新旗舰手机的定价是多少元人民币？")
```

以上是 Chat Completions 手工工具循环的教学骨架，工具结果以匹配的 `tool_call_id` 回填。它没有实现完整参数校验、授权、幂等、异常恢复和单次调用超时，不能直接作为生产执行器。模型生成的 JSON 参数仍可能无效或超出 Schema，执行前应由应用校验。[官方 SDK 工具调用类型与校验说明](https://github.com/openai/openai-python/blob/main/src/openai/types/chat/chat_completion_message_function_tool_call_param.py)说明了这条边界。

### 工具设计的最佳实践

**粒度原则**：工具粒度不应过细（目录过大且功能重叠会增加选择难度），也不应过粗（一个工具塞入无关能力会让参数和权限难以约束）。可同时暴露的工具数没有通用区间，应在目标模型和真实意图集上测工具选择准确率、Prompt token、延迟与误调用成本。

**描述中避免歧义**：两个功能相近的工具（如 `web_search` 和 `knowledge_base_search`）必须在描述中明确区分：前者"适用于实时、最新信息"，后者"适用于内部文档库"。

**错误处理**：适配层捕获可处理异常并归一化为带稳定错误码、可重试标志与副作用状态的结果；不可恢复或权限错误交给运行时停止/升级。给模型的描述性文本只是证据，不能自行决定无限重试。

**幂等性设计**：LLM 可能因解析问题重复调用同一工具。写操作类工具（发邮件、提交表单）应设计幂等保护，防止重复执行。

---

## 四种范式横向对比

| 维度 | ReAct | Plan-and-Execute | Reflection | Tool-Use（Function Calling） |
|------|-------|-----------------|------------|------------------------------|
| 决策方式 | 依据最新观察选择动作 | 显式计划后执行，可配置重规划 | 生成 → 评审 → 改进循环 | 通过工具契约提出调用 |
| 纠错来源 | 新观察与验证 | 执行反馈与可选重规划 | 反馈与独立验收 | 工具结果与运行时校验 |
| 计划与状态 | 应用可维护 | 显式计划 | 候选与反馈版本 | 由调用方维护 |
| 可观察轨迹 | Action/Observation 可追踪 | 计划与步骤可读 | 反馈与版本可追溯 | 结构化工具调用可追踪 |
| LLM 调用成本 | 按实际轮数计 | 本文静态例为1+n，重规划另计 | 完整k轮为2k+1，早停另计 | 依实际工具循环计 |
| 格式解析 | 原始文本提示需解析；也可结构化 | 计划与步骤需校验 | 反馈与修订需校验 | 原生结构化调用仍需校验 |
| 更适合的任务 | 探索性、依赖运行时反馈 | 结构清晰、多步推理 | 可迭代评审的生成任务 | 有明确工具契约的场景 |
| 主要边界 | 长循环需计划、预算与恢复 | 静态计划不适应未知分支 | 额外调用可能超出延迟/成本预算 | 不需要工具时无需增加调用 |

### 场景选择决策树

下图只用于提出候选架构，不是放行规则；“质量要求高”并不自动意味着应增加 Reflection。先确认反馈可靠、结果可独立验收，再用相同任务和总预算验证组合的收益。

```mermaid
flowchart TD
    START[新任务] --> Q1{需要外部工具吗？}
    Q1 -- 否 --> PLAIN[纯 LLM 或 CoT]
    Q1 -- 是 --> Q2{步骤能提前规划吗？}
    Q2 -- 能 --> Q3{对结果质量要求极高？}
    Q3 -- 是 --> RFL[Plan-and-Execute\n+ Reflection]
    Q3 -- 否 --> PE[Plan-and-Execute]
    Q2 -- 不能（依赖运行时） --> Q4{对结果质量要求极高？}
    Q4 -- 是 --> REFL2[ReAct + Reflection]
    Q4 -- 否 --> REACT[ReAct]

    style REACT fill:#6366f1,color:#fff
    style PE fill:#059669,color:#fff
    style RFL fill:#d97706,color:#fff
    style REFL2 fill:#dc2626,color:#fff
```

## CoT、Plan-and-Execute、RAG 与原生 Thinking 怎样比较

这几个名称经常一起出现在方案讨论里，却回答不同问题。不要把它们排成从低级到高级的一条线，也不要把“边检索边思考”当作所有 RAG 的定义：一次检索后生成和多轮按需检索，都可以采用外部证据。

| 选择维度 | 核心作用 | 适用情形与边界 |
| --- | --- | --- |
| CoT / 推理提示 | 用分解要求或示范引导多步求解 | 普通模型的多步题可作实验；不补充未知事实，不保证步骤正确 |
| Plan-and-Execute | 显式组织计划、执行和可选重规划 | 多步目标与依赖需要管理时使用；计划仍需验收，变化后可能重规划 |
| RAG | 取回外部资料并让回答使用证据 | 知识需要更新、溯源或受权限约束时；取回资料不等于完成推理或验证 |
| 原生 Thinking / 推理模型 | 用模型训练与推理时计算支持多步求解 | 数学、代码等可验证复杂任务可评估；实际接口、预算与可见输出依具体模型合同 |

[CoT 原论文](https://arxiv.org/abs/2201.11903)研究的是推理示范提示；[ReAct](https://arxiv.org/abs/2210.03629)研究推理与行动交替，以外部知识库等环境的观察支持后续步骤；[DeepSeek-R1](https://arxiv.org/abs/2501.12948)则展示了训练阶段强化推理行为的具体路线。它们分别提供提示、执行交互和训练层面的依据，不证明任意冠以 Thinking 的模型具有相同能力。更多机制见[推理提示策略](../prompt/prompt-cot.md)、[RAG 流程](../rag/rag-pipeline.md)和[推理模型与预算](../basics/llm-reasoning-models.md)。

例如，教学任务“核对多份现行规则并提出迁移方案”，可以先规划要核对的事项，逐步检索有权访问的规则，再让合适模型比较约束，最后用引用与可执行检查验收。这个组合是工程设计示例：规划不能替代证据，更多思考不能弥补漏检，模型自省也不能替代外部验收。固定相同任务、证据范围和总预算，与直接回答、固定检索等简单基线比较，才知道新增环节是否有价值。

## 混合范式：组合使用

三种范式并不互斥，高质量的生产系统往往是组合的：

- **Plan-and-Execute + ReAct**：外层 Planner 制定整体结构，内层每个子步骤用 ReAct 动态执行并调用工具。适合"大任务 + 工具密集"的场景，如 AutoGPT 式的自主代理。
- **ReAct + Reflection**：每次完整 ReAct 循环结束后，加一轮反思来评审整体答案质量。适合需要高可靠性的问答场景。
- **Plan-and-Execute + Reflection**：规划与执行完成后，对最终结果进行反思评审，适合代码生成、报告撰写类高质量输出任务。

## 面试常问

**Q：Reflection 和 RLHF 有什么区别？**
RLHF 在训练阶段利用人类偏好信号更新模型；这些权重变化会影响之后的推理行为，但不会在每次推理时自动继续训练。[InstructGPT 论文](https://arxiv.org/abs/2203.02155)给出了一种具体流程。本文的反馈—修订循环在推理时改变上下文与输出，不更新权重；它是否有效仍须独立评测。

**Q：Plan-and-Execute 如何处理执行失败？**
本文静态骨架没有实现重规划，但这不是所有 Plan-and-Execute 的定义。生产可把失败类型、已完成步骤和新证据交给 Planner 修订剩余计划；恢复前仍检查权限、幂等、预算与结果有效性，不能盲目重跑已产生副作用的步骤。

**Q：Function Calling 和 ReAct 文本解析哪个更好？**
如果所用模型与 SDK 提供结构化 Tool Use，通常应先评估该接口，因为它能把工具名和参数放进机器可解析的契约；但 schema 遵循、并行调用、token 用量和准确率都取决于具体模型与 API，不能宣称普遍更高。文本 ReAct 仍可用于研究、教学或不支持结构化调用的模型；生产系统还要避免把隐藏推理当作必须展示给用户的接口数据。

**Q：工具目录变大后如何优化？**
当全量注入导致 Prompt 膨胀、混淆工具或违反最小权限原则时，可以：(1) **工具检索**：根据用户意图，从工具库中检索候选工具再注入，候选数由召回率和误调用评估校准；(2) **工具分层**：按功能域先路由再选工具；(3) **工具元数据索引**：为名称、描述、schema、权限和版本建立可搜索索引。是否需要这些机制，应由全量目录的基准结果决定，而不是固定数量阈值。

## 练一练

### 高频考点题 1：反思范式

关于 Reflection / Self-Refine，下面说法正确的是？

- A. 反思会在推理时更新模型权重，所以多轮之后效果会持续变好
- B. 反思轮次越多，质量一定越好
- C. 完成 k 轮修订只需要 k 次模型调用
- D. 只改上下文和输出、不更新权重，「无需改进」不等于验收

**答案：D。** Self-Refine 用同一模型生成、反馈和修订，不改权重；RLHF 才是在训练阶段更新权重。每个完整修订轮额外 2 次调用，k 轮共 2k+1 次；结果仍要用独立测试或评分验收。

### 高频考点题 2：ReAct 与 Plan-and-Execute

下面哪类任务更适合先规划后执行？

- A. 结构清晰、步骤可以提前分解的任务
- B. 每一步都依赖上一步工具结果、方向事先未知的探索性任务
- C. 只需要一次简单问答的任务
- D. 所有任务都应该用 Plan-and-Execute

**答案：A。** Plan-and-Execute 显式保存计划，调用次数可预估；探索性、结果依赖未知的任务更适合 ReAct。两者也可以组合：外层规划，内层每一步用 ReAct 执行。

### 高频考点题 3：工具变多以后

工具目录越来越大，全量注入导致 Prompt 膨胀、经常选错工具。下面哪种做法合适？

- A. 把功能相近的工具合并成一个万能工具，减少工具数量
- B. 按意图检索候选工具或分层路由，候选数量用评测校准
- C. 删掉工具描述，只留名字
- D. 规定最多只能有 5 个工具

**答案：B。** 万能工具会让参数和权限难以约束，删描述会更容易混淆。工具数量没有通用阈值，要在目标模型和真实意图集上测选择准确率、token、延迟和误调用成本。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [百度 Agent 秋招二三面：记忆、工具可靠性与运行循环](../../../interview/baidu/ai/baidu-ai-6.md)
- [字节 AI 应用开发一、二面：规划、结构化输出与部署取舍](../../../interview/bytedance/base/bytedance-base-65.md)
- [小红书 PE 一面：订单号、上下文摘要与执行范式](../../../interview/redbook/ai/redbook-ai-14.md)
- [阿里 Token Foundry AI 应用研发一面：Critic、上下文与幂等](../../../interview/alibaba/ai/alibaba-ai-17.md)
- [小红书 AI 后端一面：执行模式、Memory、意图与 RAG](../../../interview/redbook/ai/redbook-ai-8.md)
- [字节抖音研发一面：Agent 执行范式与缓存恢复](../../../interview/bytedance/base/bytedance-base-69.md)
- [快手大模型应用 Java 实习一面：Agent、SkillHub 与 Vibe Coding](../../../interview/kuaishou/ai/kuaishou-ai-1.md)
- [淘天 AI 应用研发实习：后端基础、Transformer 与训练](../../../interview/alibaba/ai/alibaba-ai-32.md)
<!-- interview-source-history:end -->

## 参考资料

- [Self-Refine: Iterative Refinement with Self-Feedback](https://arxiv.org/abs/2303.17651)
- [LangChain：Plan-and-Execute Agents](https://www.langchain.com/blog/planning-agents)
- [InstructGPT：Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155)
- [OpenAI Python SDK：工具参数类型与校验边界](https://github.com/openai/openai-python/blob/main/src/openai/types/chat/chat_completion_message_function_tool_call_param.py)
- [Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366)
- [Plan-and-Solve Prompting](https://arxiv.org/abs/2305.04091)
- [Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761)
- [Self-Refine 官方项目页：停止条件与评估方式](https://selfrefine.info/)

- [Wei et al.：Chain-of-Thought Prompting](https://arxiv.org/abs/2201.11903)
- [Yao et al.：ReAct](https://arxiv.org/abs/2210.03629)
- [DeepSeek-AI：DeepSeek-R1](https://arxiv.org/abs/2501.12948)
