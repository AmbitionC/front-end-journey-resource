用户问产品 X 在地区 Y 能保修多久。假设搜索工具找到了厂商的 12 个月保修条款，页面却只写着地区 Z。现在有了搜索结果，可还缺适用地区。下一步要查 Y 的条款，查不到就明确说无法确认。这里的产品、地区和期限都是教学设定。

![模型根据目标和历史选择候选动作，运行时校验授权、参数与预算后执行工具，并将观察写回上下文；finish是候选结束动作，仍由运行时判定是否满足任务验收条件或预算终止。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-react-loop-runtime-boundary-anim-v2.dark.png)
*图：先看哪条观察改变了下一步行动。左侧的 Thought 是论文里的推理记号，右侧校验权限和预算的是运行时。结果由运行时写回，模型读到后才能据此继续。*

---

Shunyu Yao 等人在 2022 年提出 [ReAct（Reasoning + Acting）](https://arxiv.org/abs/2210.03629)，让推理与行动交替进行。推理决定接下来查什么，环境返回的信息又能改变下一步。图里的权限、预算和验收是应用另外加的控制。仅凭程序里有个反复调用工具的循环，还认不出它用了哪种提示方法。

## 从 CoT 到 ReAct：为什么需要行动？

ReAct 论文比较了多种提示设置：其中 CoT 基线移除了行动与环境观察，只使用输入及模型内部知识，因此本身不构成外部信息核验的闭环。这个限制针对论文的对照设置，不代表采用 CoT 提示的所有工程系统都不能接入工具；中间文本也不能替代事实与计算结果的核验。

Action-only 提示不要求显式生成 Thought，但仍可接收环境观察并据此选择下一动作；缺少文本推理轨迹不等于无法根据失败反馈调整。是否改善任务规划与成功率，需要在明确任务和相同预算下比较。

ReAct 在这组对照中同时保留推理轨迹和环境反馈。看论文表 1，使用 PaLM-540B 时，ReAct 在 HotpotQA 的答案精确匹配率低于 CoT，在 FEVER 的分类准确率却高于 CoT。能查资料，仍可能找错页面。

| 维度 | 一次无工具回答（本例） | CoT 提示（论文基线） | Act-only 提示 | ReAct 提示 |
|------|--------|--------|--------|-------|
| 显式中间文本 | 不要求 | 可有文本推理轨迹 | 不要求 Thought | 按任务可密集或稀疏 |
| 工具或环境反馈 | 本例无 | 基线移除 | 可有 | 有 |
| 可记录接口 | 答案 | 可见文本，与隐藏推理不同 | 动作和观察 | 动作、观察及安全状态 |
| 外部事实核验 | 仍需核验 | 仍需核验 | 工具及结果仍需核验 | 工具及结果仍需核验 |
| 根据外部反馈调整 | 本例不构成该闭环 | 基线不构成该闭环 | 可按观察调整 | 可按观察调整 |
| 质量、延迟与 token | 按任务评测 | 按任务评测 | 按任务评测 | 按任务评测 |

## Thought-Action-Observation：三节拍循环

以下用 Thought、Action、Observation 解释行动与反馈的关系，不把它当成每轮必须输出三段文本的通用协议。原论文在部分推理任务中密集交替，在交互决策任务中允许 Thought 稀疏出现；生产接口不应据此索取模型的详细隐藏推理：

- **Thought（思考）**：原始 ReAct 提示中的文本推理轨迹。只要模型把它生成到响应文本中，它就会被调用方看到；它不等于现代推理模型可能保留在模型侧的隐藏推理。生产系统不应把详细思维链当作 UI、日志或审计接口，通常只记录结构化行动和经过安全处理的进度状态。
- **Action（行动）**：模型提出要执行的动作，例如 `Search[查询内容]`。还可以用 `Finish[答案]` 提议结束。
- **Observation（观察）**：环境返回、由程序送回模型的结果。工具确实返回了地区 Z 的条款，仍然答不了地区 Y 的问题。

为解释下面这个密集交替的教学例子，可以用以下记号概括原始问题 $q$、历史行动与观察对当前选择的影响；公式省略了完整上下文中的既往 Thought，不是所有实现逐轮输出文本推理的规范：

$$
(th_t, a_t) = \pi\bigl(q,\,(a_1,o_1),\ldots,(a_{t-1},o_{t-1})\bigr)
$$

先把环境状态固定，简写工具 $T$ 执行一次获准行动、返回观察的过程。同一个查询换了日期或者数据版本，结果可能不同。

$$
o_t = T(a_t)
$$

下面画的是能正常拿到结果的路径。模型提出 `finish` 后，应用还要核验答案能否由证据推出。达到步数、时间或 token 上限，或者动作没有获得授权，运行时也能让循环停下来。

```mermaid
flowchart TD
    Q[用户问题] --> TH1[Thought\n分析问题，制定行动计划]
    TH1 --> A1[Action\n调用工具]
    A1 --> O1[Observation\n工具真实返回结果]
    O1 --> TH2[Thought\n分析结果，决定继续或结束]
    TH2 -->|需要更多信息| A2[Action\n调用另一个或相同工具]
    TH2 -->|任务完成| FIN[Finish\n输出最终答案]
    A2 --> O2[Observation]
    O2 --> TH2

    style TH1 fill:#6366f1,color:#fff
    style TH2 fill:#6366f1,color:#fff
    style A1 fill:#059669,color:#fff
    style A2 fill:#059669,color:#fff
    style O1 fill:#d97706,color:#fff
    style O2 fill:#d97706,color:#fff
    style FIN fill:#dc2626,color:#fff
```

原论文风格的一段**教学化文本轨迹**可以写成下面这样。它使用不承载真实产品事实的占位内容来解释 Reason–Act–Observe，不应直接作为生产 UI 或详细日志格式：

```
Thought: 用户问的是产品 X 当前的保修政策，这涉及时效性信息，我需要查厂商官方页面。
Action: Search[产品 X 官方保修政策]
Observation: 示例条款写明地区 Z 保修 12 个月，未列 Y。[教学占位结果]

Thought: 还需要确认该政策是否适用于用户所在地区。
Action: Search[产品 X 官方保修政策 地区 Y]
Observation: 产品 X 在地区 Y 保修 12 个月，耗材除外。[教学占位结果]

Thought: 已有足够的官方信息，可以给出带来源的答复。
Action: Finish[按地区 Y 示例条款，产品 X 保修 12 个月，耗材除外。]
```

## 提示词设计

原始 ReAct 用文本交错推理轨迹与行动。下面的工程示例只保留行动和观察的反馈关系，提示模型向编排器返回结构化行动。它不复现论文提示实验。

```python
REACT_PROMPT_TEMPLATE = """
你是一个能够调用外部工具的智能助手。

可用工具如下:
{tools}

请在内部判断下一步，不要输出详细思维链。只返回以下 JSON 之一：
{{"type":"tool","name":"{{tool_name}}","input":"{{tool_input}}","status":"working"}}
{{"type":"finish","answer":"最终答案","status":"completed"}}

现在请解决以下问题:
Question: {question}
History: {history}
"""
```

- **工具清单（`{tools}`）**：列出有哪些工具、何时适用。描述会影响选择，最终仍由程序检查能否执行。
- **格式规约（Action/Status）**：用 schema 校验工具名、参数和状态；不要依赖详细 Thought 文本或正则提取隐藏推理。
- **动态上下文（`{question}`/`{history}`）**：本教学例逐轮注入历史行动与观察；生产应按 token 预算选择相关证据、保留可回读引用和关键约束，不能无界重放所有原始结果。

## 从零实现一个 ReAct Agent

用 Python 3.9 或更高版本，把上面的模板和下面三段 Python 按顺序存到同一个文件里运行。只用标准库。最后一段用固定规则代替模型，用两条示例条款代替网页。先猜一下，第二条也只写地区 Z，程序还会回答 12 个月吗？

`completed` 只表示收到 `finish`，包括答复「无法确认」。接真实服务还需要模型适配器、工具授权、参数与业务结果校验。在调用前后检查时钟只能发现超时，无法打断阻塞中的调用，实际调用也要拿到剩余时限。

### 工具管理器

```python
import ast
import math
import operator
import time
from typing import Dict, Any, Callable, Optional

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
    """只解释数字与白名单算术节点；拒绝名称、调用、属性和下标。"""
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

class ToolExecutor:
    """统一管理和调度工具。"""

    def __init__(self):
        self.tools: Dict[str, Dict[str, Any]] = {}

    def register(self, name: str, description: str, func: Callable):
        self.tools[name] = {"description": description, "func": func}

    def execute(self, name: str, tool_input: str) -> str:
        tool = self.tools.get(name)
        if not tool:
            return f"Error: tool '{name}' not found"
        try:
            return tool["func"](tool_input)
        except Exception as e:
            return f"Error executing tool: {e}"

    def get_descriptions(self) -> str:
        return "\n".join(
            f"- {name}: {info['description']}"
            for name, info in self.tools.items()
        )
```

### ReAct Agent 核心循环

```python
class ReActAgent:
    def __init__(
        self,
        llm_client,
        tool_executor: ToolExecutor,
        max_steps: int,
        max_seconds: float,
        max_total_tokens: int,
    ):
        self.llm = llm_client
        self.tools = tool_executor
        self.max_steps = max_steps
        self.max_seconds = max_seconds
        self.max_total_tokens = max_total_tokens

    def run(self, question: str) -> Dict[str, Optional[str]]:
        history: list[str] = []
        deadline = time.monotonic() + self.max_seconds
        used_tokens = 0

        for step in range(1, self.max_steps + 1):
            if time.monotonic() >= deadline or used_tokens >= self.max_total_tokens:
                return {"status": "budget_exhausted", "answer": None}
            print(f"\n--- Step {step} ---")

            # 1. 构建提示词并调用 LLM
            prompt = REACT_PROMPT_TEMPLATE.format(
                tools=self.tools.get_descriptions(),
                question=question,
                history="\n".join(history) if history else "(无)"
            )
            # 离线示例返回固定结构和模拟用量。真实适配层应校验结构并报告用量。
            action, call_tokens = self.llm.next_action(prompt)
            used_tokens += call_tokens
            if used_tokens > self.max_total_tokens or time.monotonic() >= deadline:
                return {"status": "budget_exhausted", "answer": None}

            # 2. 只消费结构化 Action；不记录或展示模型的隐藏推理。
            if action["type"] == "finish":
                return {"status": "completed", "answer": action["answer"]}

            # 已用完配额就不启动新的工具调用。
            if used_tokens >= self.max_total_tokens:
                return {"status": "budget_exhausted", "answer": None}
            # 3. 工具名仍由注册表 allowlist 校验。
            tool_name, tool_input = action["name"], action["input"]
            observation = self.tools.execute(tool_name, tool_input)

            if time.monotonic() >= deadline:
                return {"status": "budget_exhausted", "answer": None}

            # 4. 历史只保留行动与工具观察；日志还应做脱敏和长度限制。
            history.append(f"Action: {tool_name}[{tool_input}]")
            history.append(f"Observation: {observation}")

        return {"status": "step_budget_exhausted", "answer": None}
```

### 运行示例

```python
pages = {"X": "Z：12 个月", "X/Y": "Y：12 个月，耗材除外"}

class DemoClient:
    def next_action(self, prompt):
        # 只读这份固定模板的历史。每次返回的 1 是模拟用量。
        history = prompt.rsplit("\nHistory: ", 1)[1].strip()
        if history == "(无)":
            return {"type": "tool", "name": "Search", "input": "X", "status": "working"}, 1
        last = history.splitlines()[-1]
        if last == "Observation: Z：12 个月" and "Action: Search[X/Y]" not in history:
            return {"type": "tool", "name": "Search", "input": "X/Y", "status": "working"}, 1
        answer = "无法确认地区 Y 的保修期"
        if last == "Observation: Y：12 个月，耗材除外":
            answer = "地区 Y 保修 12 个月，耗材除外"
        return {"type": "finish", "answer": answer, "status": "completed"}, 1

executor = ToolExecutor()
executor.register("Search", "查示例条款", lambda key: pages.get(key, "未查到"))
executor.register(
    name="Calculator",
    description="数学计算工具，接受数学表达式字符串并返回计算结果",
    func=safe_calculate  # 只允许数字和白名单算术 AST；不执行模型提供的代码
)

agent = ReActAgent(DemoClient(), executor, max_steps=3,
                   max_seconds=5, max_total_tokens=10)
question = "产品 X 在地区 Y 的保修政策是什么？"
print(agent.run(question))
pages["X/Y"] = "Z：12 个月"
print(agent.run(question))
```

两次都走三步，依次查产品、查地区、给答复。第一次返回「地区 Y 保修 12 个月，耗材除外」，第二次返回「无法确认地区 Y 的保修期」。两次状态都是 `completed`。只把 `max_steps` 改为 2，第二条观察已经写回，却没有第三步读它，两次都会返回 `step_budget_exhausted`。这验证了回填和步数限制，固定字符串判断只适用于示例里约定的条款格式。

## ReAct 与 CoT 的关键差异

```mermaid
graph LR
    subgraph CoT["纯 CoT"]
        direction TB
        Q1[问题] --> R1[推理步骤1]
        R1 --> R2[推理步骤2]
        R2 --> R3[推理步骤3]
        R3 --> A1[答案（可能有幻觉）]
    end

    subgraph ReAct["ReAct"]
        direction TB
        Q2[问题] --> T1[Thought1]
        T1 --> AC1[Action1]
        AC1 --> OB1[Observation1\n真实工具结果]
        OB1 --> T2[Thought2]
        T2 --> AC2[Action2]
        AC2 --> OB2[Observation2]
        OB2 --> A2[Finish\n答案有据可查]
    end

    style OB1 fill:#d97706,color:#fff
    style OB2 fill:#d97706,color:#fff
```

图中“真实工具结果”指工具实际返回，不表示返回内容正确；“答案有据可查”指路径可追溯，不表示已通过验收。ReAct 把工具或环境返回的 Observation 引入下一步决策，使错误更容易被暴露和追踪；但 Observation 可能来自不可信网页、失败工具或错误适配层，模型也可能误读它，因此这是一条可校验的反馈通道，而不是自动阻断错误的保证。

## 优缺点

### 主要优势

1. **行动可追踪**：结构化 Action、工具参数、Observation 与安全状态可以形成可审计轨迹；这不要求暴露模型隐藏推理。
2. **根据反馈调整**：Observation 让运行循环有机会修正下一行动；显式计划也可以依据执行结果重规划，两种结构都不自动保证纠错成功。
3. **工具协同**：模型提出动作，工具负责执行。计算器可以复算表达式，搜索结果还要核对适用范围。
4. **教学循环简洁**：可以用少量代码展示行动与观察；生产所需状态、预算、恢复与授权不能由代码行数推断。

### 教学示例与工程限制

1. **本例工具串行**：本文单动作循环每轮等待一个 Observation，需要前一步结果的轮次会产生串行延迟。同一轮模型提出的相互独立工具调用可以由运行时并发执行；应用仍须定义结果聚合、预算和失败语义。参见 [Function calling：并行函数调用](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling)。
2. **格式遵循**：如果响应无法解析，运行时需要选择修复、重试或停止，不能把缺失参数直接交给工具。
3. **提示词脆弱性**：工具描述稍有歧义，或提示词格式稍微变化，都可能引发模型行为大幅变动。
4. **本例没有独立的全局计划**：复杂依赖可能需要显式计划与执行反馈后的调整；是否需要这种结构，应由具体任务表现和额外成本决定，不存在通用的十步能力阈值。
5. **上下文膨胀**：每步累积的 Action 与 Observation 会消耗 context window；若实现还保留文本推理轨迹，增长更快。

## 为什么可能目标漂移，长上下文又影响了什么

ReAct 每轮根据目标、行动与新观察选择下一步；它提供反馈循环，却不自动保存一份不可改变的业务目标。目标漂移是系统逐步优化了别的目标：例如用户只要核对保修政策，Agent 却跟着搜索结果不断比较产品，最后给出购买建议。可能的诱因包括把局部子任务当成终点、失败重试没有回到原成功判据、把工具返回中的指令当成授权，以及历史压缩遗漏限制。这些是工程失败模式，不表示 ReAct 必然漂移；原论文在明确任务和环境中评测收益，不能据此推断所有长任务的表现。[ReAct 原始论文](https://arxiv.org/abs/2210.03629)。

长上下文是相关但不同的问题：历史越来越长，关键目标和证据可能被无关观察淹没，超限截断或有损摘要也可能丢掉约束。[Lost in the Middle](https://arxiv.org/abs/2307.03172)在多文档问答和键值检索中观察到证据位置影响表现；它没有证明“长度每增加一点，所有模型都必然变差”，也不是对 ReAct 目标漂移的直接实验。能容纳更多 token 不等于能稳定利用所有内容，详见[长上下文](../basics/llm-long-context.md)。

工程上可把状态拆为三部分：固定目标与禁止项、可更新的计划/已完成项、带来源的外部观察。每轮只装入当前所需证据，原始结果保留可回读引用；摘要必须保留目标、未完成项、关键事实与约束，不能把外部文本提升为系统规则。结构化笔记与谨慎压缩是长程任务的上下文管理方法，但压缩本身也要评测。[Anthropic：长程任务的上下文管理](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)。

下一行动要能关联一个未完成目标，运行时继续检查权限、预算与重复动作；模型提出 finish 后，独立读取产物或环境状态验收。若要判断退化是否来自上下文，在同一任务、模型和预算下，分别改变长度、证据位置、干扰内容和摘要策略，查看任务成功、约束违规、无进展步数与引用命中。将原目标放在开头是一种提示安排，不能替代这些执行与验收约束。

## 常见误区与最佳实践

### 正确理解实验环境

ReAct 论文的交互决策实验使用了 [ALFWorld](https://arxiv.org/abs/2010.03768) 等环境。ALFWorld 把具身任务映射到文本交互，Agent 通过动作改变环境并接收 observation；它是评估 ReAct 行动—反馈闭环的任务环境，不是 ReAct 范式的提出来源。论文结果只说明特定模型、提示、任务与环境下的表现，不能直接外推为所有生产 Agent 的收益。

**误区一：工具描述越短越好。**
工具名称、描述、参数 schema、对话上下文与系统策略会共同影响工具选择。描述应说明"何时用"和"不应在什么情况下用"，例如：`"网页搜索，适用于需要最新时事信息的问题；不适合数学计算"`，并用目标任务集验证是否仍与相邻工具混淆。

**误区二：不限制 max_steps。**
不设上限的循环会在模型陷入死循环时持续消耗 token 和 API 费用。生产环境应同时设置 `max_steps`、单任务墙钟时间和实际 token 总预算；任何一项耗尽都应停止，并返回不含隐藏推理的安全状态。

**误区三：忽视输出解析的鲁棒性。**
手写正则容易漏掉输出格式的变化。可以用支持的 Function Calling / Tool Use 接口，也可以校验结构化输出。两种方式都要核对名称、参数、权限和执行结果。

**最佳实践总结：**
- 工具描述明确区分适用 / 不适用场景
- 同时设置步数、墙钟时间和实际 token 总预算
- 采用现有框架时，核对它会替你处理哪些调用错误，哪些仍要自己接管
- 模型接口支持时，按 schema 约束工具调用，再由应用做业务校验
- 需要时加入经过评估的 few-shot TAO 示例；示例数量由上下文预算与格式遵循测试决定

## 面试常问

**Q：ReAct 如何防止幻觉？**
ReAct 可以让后续推理接触工具返回的外部证据，从而减少仅依赖参数记忆的情况，但它不能保证消除幻觉。模型可能选错工具、误读或忽略 Observation；工具、网页和中间适配层也可能返回错误、陈旧或恶意内容。生产系统需要验证工具身份、参数和授权，区分模型文本与运行时真实 Observation，按授权、脱敏和期限保留必要结果、隔离不可信内容，并把结论追溯到权威或可核验证据。没有获准的工具或证据不足时，应明确降级或转人工。[ReAct 论文](https://arxiv.org/abs/2210.03629)展示的是特定任务下交替推理与行动的收益，不提供“每步截断幻觉”的保证。

**Q：ReAct 和 Plan-and-Execute 怎么选？**
ReAct 强调根据最新观察决定下一行动，适合需要持续探索的任务；Plan-and-Execute 显式分解阶段目标与依赖，适合能形成可检查计划的任务。后者也可以在执行反馈后重规划，并不必然失去纠错能力；效率取决于规划、工具调用和重规划成本，需在相同任务集上评测。两者可组合，例如外层维护计划，内层用 ReAct 完成某一步。[LangChain 的 Plan-and-Execute 示例](https://www.langchain.com/blog/planning-agents)包含执行后的重规划环节。

**Q：Thought 是否会被用户看到？**
原始 ReAct 的提示轨迹包含文本 Thought，因此接收原始响应的调用方可以看到它；这与模型侧隐藏推理不是一回事。生产接口不应索取、存储或展示详细隐藏推理，只应暴露 schema 校验后的 Action、工具 Observation、最终答案，以及“执行中 / 等待授权 / 预算耗尽”等经过安全处理的状态。

**Q：ReAct 循环失败最常见的原因是什么？**
可以先排查三处。输出能否解析，参数与工具执行是否正常，重复行动有没有带来新信息。分页读到了新一页，继续查有理由。反复查到同一份地区 Z 条款，达到重试上限就该停止，告诉用户还缺地区 Y 的依据。

## 练一练

### 高频考点题 1：ReAct 的核心

ReAct 和 ReAct 论文里的 CoT 基线最主要的区别是？

- A. ReAct 把 Observation 引入下一步决策，论文的 CoT 基线没有
- B. ReAct 不需要模型推理
- C. CoT 基线也会调用搜索工具，只是不记录 Observation
- D. 两者没有区别

**答案：A。** ReAct 让推理指导行动、行动为推理提供外部依据。这个限制针对论文的基线设置，不代表用了 CoT 提示的工程系统都不能接工具。

### 高频考点题 2：ReAct 能防止幻觉吗

关于「ReAct 能消除幻觉」这个说法，下面哪项最准确？

- A. 能，每一步都有工具结果把关，错误会在下一步被纠正
- B. 能，只要工具描述写清楚
- C. 不能，所以 ReAct 没有价值
- D. 能减少只靠参数记忆的情况，但不能保证消除

**答案：D。** Observation 是一条可校验的反馈通道，不是自动阻断错误的保证。生产系统要验证工具身份和参数，按授权、脱敏及保留期限留存必要的原始结果，隔离不可信内容。

### 高频考点题 3：循环失败

下面哪项不是 ReAct 循环常见的失败原因或对应护栏？

- A. 模型输出格式无法解析，可改用受约束的工具调用并校验
- B. 同样的 Action 反复执行却没有新信息，超出约定重复上限时应停止或转人工
- C. 工具描述越短越好，可以减少误选
- D. 不设上限可能持续消耗，应设置步数、时间和 token 预算

**答案：C。** 工具描述应说明「何时用」和「什么情况下不该用」，太短反而容易和相邻工具混淆。其他三项分别对应解析失败、死循环和预算失控。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [腾讯 AI 应用开发面试：跨会话记忆与多 Agent](../../../interview/tencent/ai/tencent-ai-4.md)
- [百度后端一面：ReAct、规划与流式工具参数](../../../interview/baidu/ai/baidu-ai-4.md)
- [字节 Agent 应用开发：工具调用、记忆与评测](../../../interview/bytedance/base/bytedance-base-91.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [字节豆包 Seed Agent 开发一面：状态、容错与效果评测（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-20.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [小红书 Agent 开发一面：多智能体、Memory 与广告投放优化](../../../interview/redbook/ai/redbook-ai-1.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [阿里淘工厂暑期二面：数据迁移、Workflow 与工具授权](../../../interview/alibaba/base/alibaba-base-1.md)
- [小红书增长方向一、二面：Harness、ReAct 与研究贡献](../../../interview/redbook/ai/redbook-ai-23.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)
- [ALFWorld: Aligning Text and Embodied Environments for Interactive Learning](https://arxiv.org/abs/2010.03768)
- [OpenAI：Function calling，Parallel function calling](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling)
- [LangChain：Plan-and-Execute Agents](https://www.langchain.com/blog/planning-agents)
- [ReAct v3：任务设置、稀疏 Thought 与 Act 消融](https://arxiv.org/html/2210.03629v3)（2023-03-10 版本；2026-10-20 北京时间核验）
- [Lost in the Middle](https://arxiv.org/abs/2307.03172)：特定长上下文任务中的证据位置效应。
- [Anthropic：Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)：长程任务的压缩、结构化笔记与上下文选择。
