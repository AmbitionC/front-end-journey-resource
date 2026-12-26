![最小 Agent 运行时：运行循环依次调用模型、权限检查、执行工具、校验结果、写回状态、装配下一轮上下文；模型只提出动作，策略决定允许、拒绝或要确认，工具注册表提供 Schema 和超时，记忆在装配上下文时按需检索，状态保存进度和恢复点，遇到完成、失败或超预算就终止](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/build-agent-framework-runtime-boundaries-anim.dark.png)
*图：先看运行循环、工具与结果校验如何配合，再看 State、Memory 和策略输入；这是职责关系示意，校验过的结果才能推进正式业务状态，失败回执仍应作为观察或审计记录；预算、审批和轨迹记录仍须另行实现。*

---

「如果不用框架，你会怎么自己写一个 Agent」这道题，可以从一次算术调用讲起。计算器算出了 `38.0`，程序为什么还说「已达最大步数，无法得出结论」？在下面的循环里，工具算完以后，执行器还得把结果交回去，模型才有机会据此回答。

> **30 秒答法**　把任务和可用工具交给模型。模型提出动作，程序检查参数和权限，执行工具，把结果放进下一轮输入。模型给出答复后，按任务目标验收。用完步数、时间或费用就停，单独报告未完成。工具注册表可以管理名字、参数 Schema 和超时，还要考虑状态保存和上下文压缩。模型支持原生工具调用时，优先用它配对请求和结果。改完循环，用同一组任务比较通过率、token 用量和耗时。

第一次动手，先看 `tool.py` 和 `executor.py`，在执行器后面用一段固定回复检查循环。这条路只用 Python 标准库。接真实模型的步骤放在拼装一节。想了解什么时候值得加这一层循环，可读 [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)。

---

## Harness：把模型接成能执行任务的系统

Agent Harness（也称 scaffold）是让模型作为 Agent 工作的运行支撑系统：处理输入、编排工具调用并返回结果。模型提出动作，周围的软件负责把请求送到工具、带回观察并推进运行；[Anthropic 对 Agent Harness 的定义](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)明确区分了模型和这层支撑。框架提供可复用组件，实际系统可以用框架组装 Harness，也可以自行实现；这是理解职责的方式，不是统一的产品命名标准。

从零搭建时，可先检查六项职责：输入与上下文装配；调用模型并处理工具结果的循环；带输入输出契约的工具注册与执行；保存任务进度、工具结果和恢复位置的状态；在动作执行前生效的权限检查；明确的完成、失败、取消和预算耗尽出口。权限不能由模型自报，输出“完成”也不能代替读取实际产物。这里是自建系统的职责清单，各组件能否省略取决于任务，并非每个 SDK 已默认提供；[Claude Agent SDK 概览](https://code.claude.com/docs/en/agent-sdk/overview)展示了工具、Agent Loop、上下文管理以及权限等能力如何组合。

本文下面的 ReAct 示例用文本协议演示循环：请求模型、解析动作、执行受控工具、把观察交回下一轮，直到明确停止。它没有实现完整生产 Harness；工具参数校验、权限、超时取消、状态持久化和终态验收仍须补齐。示例中的 Thought 是要求输出的可见文本协议，不代表读取模型隐藏的推理。上下文压缩也不是无限记忆：长任务需要把可恢复进度保存在会话外，再在新会话读取；[Anthropic 的长程 Harness 实践](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)用初始化环境、进度文件、Git 和逐项验收衔接多轮工作，并指出仅靠压缩并不足够。

还要分清 Evaluation Harness：它启动评测用例、记录轨迹、读取结果并汇总评分；Agent Harness 则承载被测模型的实际行动。评测对象是模型与运行支撑的组合，不能把换模型、改工具或改循环后的结果都归因于模型本身。上述[评测术语说明](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)对这两类 Harness 分别给出了定义。

---

## 为什么要自己搭框架

成熟框架（LangChain、LangGraph、OpenAI Agents SDK 等）提供了极大的便利，但也带来了代价：

- **抽象是否合适**：任务很小时，额外组件可能增加理解与调试成本；复杂任务也可能因此减少重复实现。
- **升级成本**：应固定实际版本、读取变更并运行契约回归，不能只按框架名称推定兼容性。
- **状态是否可观察**：检查循环、节点输入输出、恢复位置与工具事件能否追踪，而非预设框架一定是黑盒。
- **依赖与集成**：核对实际依赖图、安全维护、许可证及现有部署约束，不以未经测量的依赖数量判断优劣。

自己写一个小循环，最容易看清两处交接。工具拿到的参数来自哪里？它返回的内容有没有真的出现在下一轮输入里？

---

## 核心抽象：Agent 的五块积木

本例用五个组件演示最小文本交互运行时。计算器与文本工具循环用于说明模块协作；真实模型适配与生产运行还需权限、持久化、超时、结果校验和审计边界：

<iframe
  src="/archify/build-agent-framework.html"
  title="最小 Agent 运行时交互架构图"
></iframe>

*图：沿“用户目标 → Planner → Executor → 最终回复”阅读主链路；可切换上方视图观察 LLM、Memory 与 Tool Registry 的协作，也可以[单独打开交互图](https://www.agent-journey.cn/archify/build-agent-framework.html)。图示是一般组件关系，后文离线计算器只依赖工具与执行器，不需要 Planner 或 Memory。*

### 1. LLM 接口（Model Layer）

这个例子把模型调用收在 `invoke(messages)` 里，执行器只读返回的文本。下面的 `llm.py` 用于联网路径。离线练习会用一个同样有 `invoke` 方法的对象替代它。

```python
# llm.py
import os
from openai import OpenAI
from typing import Iterator

class HelloAgentsLLM:
    """演示已确认兼容 Chat Completions 的文本接口"""

    def __init__(self, model: str = None, api_key: str = None, base_url: str = None):
        self.model = model or os.getenv("LLM_MODEL_ID", "gpt-4o-mini")
        self.api_key = api_key or os.getenv("LLM_API_KEY")
        self.base_url = base_url or os.getenv("LLM_BASE_URL", "https://api.openai.com/v1")
        self._client = OpenAI(api_key=self.api_key, base_url=self.base_url)

    def invoke(self, messages: list[dict]) -> str:
        """同步调用，返回完整响应文本"""
        resp = self._client.chat.completions.create(
            model=self.model, messages=messages
        )
        return resp.choices[0].message.content

    def stream_invoke(self, messages: list[dict]) -> Iterator[str]:
        """流式调用，逐文本片段返回；片段不等于一个 token"""
        stream = self._client.chat.completions.create(
            model=self.model, messages=messages, stream=True
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
```

这个适配器只覆盖已确认兼容 Chat Completions 的文本路径。`base_url` 和 `model` 是配置入口。切换服务时，鉴权、消息角色、工具协议、流式事件、错误码与能力仍需逐项适配和测试。[openai-python 官方示例](https://github.com/openai/openai-python)说明本 SDK 的请求方式，不证明其他服务自动兼容。

代码保留了原来的默认模型 `gpt-4o-mini`。按 [OpenAI 的停用时间表](https://developers.openai.com/api/docs/deprecations)，它已于 2026 年 10 月 14 日进入弃用期，计划在 2027 年 1 月 14 日停止服务。接这个接口前，显式把 `LLM_MODEL_ID` 设为你有权使用、支持该调用方式的模型。

---

### 2. Memory 记忆

记忆管理处理的核心问题是：**如何在上下文窗口有限的情况下，保留最有价值的信息**。

```python
# memory.py
from dataclasses import dataclass, field
from typing import Literal

MessageRole = Literal["user", "assistant", "system", "tool"]

@dataclass
class Message:
    role: MessageRole
    content: str

    def to_dict(self) -> dict:
        return {"role": self.role, "content": self.content}


class ConversationMemory:
    """滑动窗口短期记忆"""

    def __init__(self, max_turns: int = 20):
        self._messages: list[Message] = []
        self.max_turns = max_turns  # 保留最近 N 条

    def add(self, role: MessageRole, content: str):
        self._messages.append(Message(role=role, content=content))
        # 超出窗口时，从最早的非 system 消息开始裁剪
        non_system = [m for m in self._messages if m.role != "system"]
        if len(non_system) > self.max_turns * 2:
            self._messages = [m for m in self._messages if m.role == "system"] \
                           + non_system[-(self.max_turns * 2):]

    def to_messages(self) -> list[dict]:
        return [m.to_dict() for m in self._messages]

    def clear(self):
        self._messages = [m for m in self._messages if m.role == "system"]
```

这里 `max_turns=20` 实际按最多 40 条非 `system` 消息截取，只有一问一答时才刚好对应 20 轮。工具请求和结果可能占多条消息，接原生工具时还要成组保留。更长的任务可以另做摘要、向量检索或外部持久化。

---

### 3. Tool 工具

在这个例子里，程序只把注册过的动作交给工具执行。先注册一个计算器，就能观察它收到什么、拒绝什么、返回什么。

```python
# tool.py
from abc import ABC, abstractmethod
import ast
import math
import operator

class BaseTool(ABC):
    name: str        # 工具唯一名称，用于 LLM 识别
    description: str # 自然语言描述，影响 LLM 是否选择该工具

    @abstractmethod
    def run(self, input_text: str) -> str:
        """执行工具，输入输出均为字符串"""
        ...


class CalculatorTool(BaseTool):
    name = "calculator"
    description = "执行数学表达式计算，如 '2 + 3 * 4'。只传入合法的数学表达式。"

    def run(self, input_text: str) -> str:
        try:
            # 只解释受限算术 AST；不执行模型提供的 Python 代码。
            if len(input_text) > 128:
                raise ValueError("表达式过长")
            tree = ast.parse(input_text, mode="eval")
            if sum(1 for _ in ast.walk(tree)) > 64:
                raise ValueError("表达式节点过多")
            binary = {ast.Add: operator.add, ast.Sub: operator.sub,
                      ast.Mult: operator.mul, ast.Div: operator.truediv}
            unary = {ast.UAdd: operator.pos, ast.USub: operator.neg}

            def evaluate(node):
                if isinstance(node, ast.Expression):
                    return evaluate(node.body)
                if isinstance(node, ast.Constant) and type(node.value) in (int, float):
                    value = node.value
                elif isinstance(node, ast.UnaryOp) and type(node.op) in unary:
                    value = unary[type(node.op)](evaluate(node.operand))
                elif isinstance(node, ast.BinOp) and type(node.op) in binary:
                    value = binary[type(node.op)](evaluate(node.left), evaluate(node.right))
                else:
                    raise ValueError("只支持数字与加减乘除")
                if not math.isfinite(value) or abs(value) > 1e12:
                    raise ValueError("数值超过本例预算")
                return value

            return str(evaluate(tree))
        except Exception as e:
            return f"计算错误：{e}"


class ToolRegistry:
    """工具注册表，管理工具的注册与执行"""

    def __init__(self):
        self._tools: dict[str, BaseTool] = {}

    def register(self, tool: BaseTool):
        self._tools[tool.name] = tool

    def execute(self, tool_name: str, input_text: str) -> str:
        tool = self._tools.get(tool_name)
        if not tool:
            return f"错误：未找到工具 '{tool_name}'"
        return tool.run(input_text)

    def descriptions(self) -> str:
        return "\n".join(
            f"- {t.name}: {t.description}" for t in self._tools.values()
        )
```

解析成 AST 本身不构成完整沙箱。[Python AST 文档](https://docs.python.org/3/library/ast.html)提醒复杂输入可能消耗资源；上面长度、节点数和值域是本例策略，生产仍由宿主限制 CPU、内存与墙钟时间。Python 的 [eval 文档](https://docs.python.org/3/library/functions.html#eval)也明确指出不可信输入的代码执行风险。

---

### 4. Planner 规划器

规划器先给出一份计划，执行计划还需要别的代码。下面只演示生成和解析列表，解析后还需要检查列表里的每一项是否都是字符串。稍后的计算器循环不调用这个 `Planner`。可以对照 [Plan-and-Solve 论文](https://arxiv.org/abs/2305.04091)里先规划再求解的做法。

```python
# planner.py
import ast
import re

PLANNER_PROMPT = """
你是一个规划专家。请将下面的问题分解为若干独立、可执行的步骤。
输出格式必须是 Python 列表，例如：["步骤1", "步骤2", "步骤3"]

问题：{question}
"""

class Planner:
    def __init__(self, llm):
        self.llm = llm

    def plan(self, question: str) -> list[str]:
        prompt = PLANNER_PROMPT.format(question=question)
        response = self.llm.invoke([{"role": "user", "content": prompt}])

        # 从响应中解析 Python 列表
        match = re.search(r'\[.*?\]', response, re.DOTALL)
        if match:
            try:
                return ast.literal_eval(match.group())
            except Exception:
                pass
        # 解析失败时降级：整个问题作为单步骤
        return [question]
```

---

### 5. Executor 执行器

执行器是框架的"发动机"，它驱动 Agent 的核心循环（Agent Loop）：**Thought → Action → Observation → 循环**。

这里借用 [ReAct](https://arxiv.org/abs/2210.03629) 中行动和观察交替的思路。先看 `history.append` 的两行，再回头看下一轮构造 `prompt` 时用了什么。

```python
# executor.py
import re
from tool import ToolRegistry

REACT_PROMPT = """你是一个具备推理和行动能力的 AI 助手。

## 可用工具
{tools}

## 执行规则
每次回应只做一步，严格使用以下格式：
Thought: 分析当前情况，决定下一步
Action: tool_name[input]   （调用工具）
或
Action: Finish[最终答案]   （回答完毕）

## 问题
{question}

## 执行历史
{history}

现在开始："""

class ReActExecutor:
    def __init__(self, llm, tool_registry: ToolRegistry, max_steps: int = 8):
        self.llm = llm
        self.tools = tool_registry
        self.max_steps = max_steps

    def run(self, question: str) -> str:
        history = []

        for step in range(self.max_steps):
            prompt = REACT_PROMPT.format(
                tools=self.tools.descriptions(),
                question=question,
                history="\n".join(history) or "（无）"
            )
            response = self.llm.invoke([{"role": "user", "content": prompt}])

            # 解析 Action
            action_match = re.search(r'Action:\s*(.+?)(?:\n|$)', response)
            if not action_match:
                return "模型响应缺少 Action，任务未完成。"

            action = action_match.group(1).strip()

            if action.startswith("Finish"):
                # 提取 Finish[答案] 中的答案
                answer_match = re.search(r'Finish\[(.+)\]', action, re.DOTALL)
                return answer_match.group(1).strip() if answer_match else action

            # 解析工具调用 tool_name[input]
            tool_match = re.search(r'(\w+)\[(.+)\]', action, re.DOTALL)
            if tool_match:
                tool_name, tool_input = tool_match.group(1), tool_match.group(2)
                observation = self.tools.execute(tool_name, tool_input)
                history.append(f"Action: {action}")
                history.append(f"Observation: {observation}")

        return "已达最大步数，无法得出结论。"
```

**先离线跑两轮。** 用 Python 3.11 或更高版本，把上面的 `tool.py` 和 `executor.py` 分别保存到同一目录。把下面这段离线示例存为 `check_loop.py`，在该目录用 Python 3.11 或更高版本执行 `python3 check_loop.py`（此例已在 Python 3.12 离线验证）。两次模型调用，中间一次 Observation 回填：第一轮给固定动作，第二轮从实际收到的提示中提取并校验结果。它只验证宿主循环的接线，不评估真实模型判别、选工具或纠错的能力。

```python
from executor import ReActExecutor
from tool import CalculatorTool, ToolRegistry

class Replay:
    def __init__(self):
        self.calls = 0

    def invoke(self, messages):
        self.calls += 1
        if self.calls == 1:
            return "Action: calculator[(15 * 8 + 32) / 4]"
        _, marker, tail = messages[0]["content"].partition("\nObservation: ")
        if not marker:
            raise RuntimeError("第二轮没有收到工具结果")
        value = tail.splitlines()[0]
        print("第二轮读到", value)
        if value != "38.0":
            raise ValueError("本题的工具结果不符合预期")
        return f"Action: Finish[{value}]"

tools = ToolRegistry()
tools.register(CalculatorTool())
loop = ReActExecutor(Replay(), tools, max_steps=2)
print(loop.run("(15 * 8 + 32) / 4 等于多少？"))
```

预期先看到 `第二轮读到 38.0`，下一行是 `38.0`。只把 `max_steps=2` 改成 `1` 再跑，计算器仍被调用，结果也写进了本次的 `history`，但没有第二轮去读它。你只会看到步数耗尽的提示。想核实第一步确实算过，在 `history.append` 前临时加一行 `print(observation)`。这里的步数按调用 `invoke` 的轮次计算。

恢复两步，再试着去掉注册计算器的那一行（若已到最后一步，同样没有下一轮去读错误）。执行器会把「未找到工具」也写成观察，第二轮会打印错误内容，再抛出 `ValueError`。注册表只按名字查找工具，接入能改文件的工具之前，还得在实际调用前检查当前用户能否修改目标文件。

### 生产里换成原生工具调用

这段正则只取一行 `Action`。缺少它会直接返回未完成，写成 `Action: calculator` 又没有方括号时，不会调用工具，也没有观察写回，但仍耗掉一步。甚至 `Finish` 开头但格式不对的文本也可能原样返回，工具动作前后夹杂无关文字也可能被部分匹配。即使格式正确，`Action: Finish[99]` 也会直接返回 `99`，执行器没验算。这里的 `Thought` 没参与解析。

下面是 [Chat Completions 函数调用](https://developers.openai.com/api/docs/guides/function-calling)的接口示意，不能单独运行。`arguments` 是 JSON 编码的字符串，解析可能失败。例子只展示调用和结果怎么配对，`client`、工具定义、参数校验和接收字典的注册表需要调用方提供。

```python
import json

def run(client, model, messages, tools, registry, max_steps=8):
    for _ in range(max_steps):
        resp = client.chat.completions.create(model=model, messages=messages, tools=tools)
        msg = resp.choices[0].message
        if not msg.tool_calls:          # 本轮没有调用请求，仍须检查响应与任务验收条件
            return msg.content
        messages.append(msg)            # 先把模型的调用请求放回历史
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            result = registry.execute(call.function.name, args)   # 生产版 execute 接收参数字典
            messages.append({"role": "tool", "tool_call_id": call.id, "content": str(result)})
    return "预算用完，任务未完成。"
```

这里的 `registry` 是生产版注册表，和上文教学版不同：`execute(self, name: str, args: dict) -> str` 接收参数字典，先按该工具的 JSON Schema 校验，再做权限检查、带超时执行。上文教学版收的是字符串，两段代码不能直接拼在一起用。

先保留模型返回的调用请求，再给每个结果带上对应的 `tool_call_id`。没有工具调用只表示这次响应没提出调用，返回前还要检查拒答、截断、空内容和实际任务结果。这里没有捕获模型请求、JSON 解析或工具抛出的异常，它们不会自动变成下一轮的观察。

---

## 拼装一个最小可用框架

[OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/) 把运行循环、tools、handoffs、sessions、guardrails 与 tracing 作为可组合能力；自建 runtime 也应明确这些职责由谁拥有。


下面组装两种入口。`SimpleAgent` 使用 `ConversationMemory`。`ReActAgent.run` 直接把这次的问题交给执行器，每次都从空的 `history` 开始，基类保存的 `system_prompt` 也没有传进去。跨轮回填只发生在同一次 `run` 里。

```python
# agent.py
from abc import ABC, abstractmethod
from memory import ConversationMemory
from executor import ReActExecutor
from tool import ToolRegistry

class Agent(ABC):
    def __init__(self, name: str, llm, system_prompt: str = None):
        self.name = name
        self.llm = llm
        self.memory = ConversationMemory()
        if system_prompt:
            self.memory.add("system", system_prompt)

    @abstractmethod
    def run(self, input_text: str) -> str: ...


class SimpleAgent(Agent):
    """最简单的对话 Agent：无工具，纯对话"""

    def run(self, input_text: str) -> str:
        self.memory.add("user", input_text)
        response = self.llm.invoke(self.memory.to_messages())
        self.memory.add("assistant", response)
        return response


class ReActAgent(Agent):
    """带工具调用的 ReAct Agent"""

    def __init__(self, name, llm, tool_registry: ToolRegistry, **kwargs):
        super().__init__(name, llm, **kwargs)
        self.executor = ReActExecutor(llm, tool_registry)

    def run(self, input_text: str) -> str:
        return self.executor.run(input_text)
```

接真实模型时，把 `llm.py`、`memory.py`、`tool.py`、`executor.py`、`agent.py` 放在同一目录，下面这段另存为 `demo.py`。在隔离环境准备好 `openai` 与 `python-dotenv`，配好 `LLM_API_KEY`、`LLM_MODEL_ID`，按服务需要设置 `LLM_BASE_URL`，再运行 `python demo.py`。请求会发送给配置的服务，可能计费。真实模型未必按文本格式调用计算器，要核对调用记录，单看答案不能证明用过工具。

```python
from llm import HelloAgentsLLM
from agent import SimpleAgent, ReActAgent
from tool import ToolRegistry, CalculatorTool
from dotenv import load_dotenv
load_dotenv()

llm = HelloAgentsLLM()

# SimpleAgent
agent = SimpleAgent("助手", llm, system_prompt="你是一个有帮助的 AI 助手")
print(agent.run("Python 的 GIL 是什么？"))

# ReActAgent + 计算器
registry = ToolRegistry()
registry.register(CalculatorTool())

react = ReActAgent("计算专家", llm, tool_registry=registry)
print(react.run("(15 * 8 + 32) / 4 等于多少？"))
```

---

## 框架演进路线

下表是一种教学拆分，不是生产系统必经的版本顺序。MCP、模型工具调用、记忆和多 Agent 可以按任务独立组合；增加层数不等于能力或可靠性自然提高。

| 阶段 | 新增能力 | 关键技术 |
|------|----------|----------|
| v0 最小框架 | 单轮对话 | LLM + Message |
| v1 基础 Agent | 多轮记忆 + 工具调用 | Memory + ToolRegistry |
| v2 规划执行 | 复杂任务分解 | Planner + ReAct |
| v3 多 Agent | 上下文隔离与并行 | Subagent / A2A |
| v4 通信协议 | 工具生态互联 | MCP / Function Calling |

---

## 常见误区与最佳实践

**误区一：把 `max_steps` 设太大**
ReAct 循环不收敛时，高上限会放大无效调用。按任务评测选择步数，并结合墙钟、token、费用和无进展检测；本例的 8 步仅是教学参数。预算耗尽应返回未完成状态与已验证进展，不能把固定 5–8 步当成所有任务的默认。

**误区二：工具描述写得太含糊**
`description` 会影响模型选工具，但不能单独保证选对。应当写清楚"适用场景"和"入参格式"，并结合允许工具集合、参数校验与路由评测。

**误区三：Memory 无限增长**
Context Window 有限，不做裁剪会导致调用失败。滑动窗口、摘要压缩是标配。

**误区四：只看通过率，不看成本**
改 Prompt、加工具、换循环之后，除了看任务通过率，还要记录每个任务花了多少 Token、多少轮、多少秒。通过率涨 2 个点、成本翻倍的改动，未必值得上线。能写成测试的验收条件（文件是否生成、接口是否返回预期值）优先用确定性测试判定，比让另一个模型打分稳定，也更便宜。

**误区五：把框架当银弹**
复杂框架（LangChain 等）适合特定场景，但它们也增加了调试难度。原型阶段用裸 LLM + 少量工具往往更快。

---

## 面试常问

- **Agent Loop 的核心是什么？** 模型决策、受控动作与环境观察交替推进任务。本例收到 `Finish` 或耗尽步数时停止；生产中还要核验业务成功条件，并区分失败、取消与预算耗尽，模型输出 `Finish` 本身不能证明完成。
- **ReAct 与 Plan-and-Solve 的区别？** ReAct 是动态决策（每步根据 Observation 再规划）；Plan-and-Solve 先生成全局计划再逐步执行，适合步骤确定的任务。
- **为什么需要 ToolRegistry？** 解耦工具定义与 Agent 逻辑；LLM 只需要知道工具名和描述，不需要知道实现细节。
- **Memory 的三种策略？** 滑动窗口（最简单）、摘要压缩（节省 token）、向量检索（适合长期知识库）。

---

## LangChain 组件与 LangGraph 状态执行

“使用 LangGraph 自建”与“改造一个开源 Agent 应用”并不是框架和零框架的二选一。前者可能复用图执行、检查点与中断组件，自己定义任务状态和工具；后者还要核对现有应用的消息模型、权限、许可证、部署与升级路径。把同一任务的成功条件、状态恢复、副作用幂等、可观测、维护与迁移成本列成对照，再用小型可复现任务验证。没有指明开源项目与版本时，不能替它编造能力缺口，也不能断言自建必然更快或更简单。

[LangChain 概览](https://docs.langchain.com/oss/python/langchain/overview)提供模型、工具与 Agent 的集成组件；[LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)用 state、node、edge 描述执行：state 是跨步骤数据合同，node 读取状态并返回更新，edge 决定后续步骤，条件边表达分支。每个字段的 reducer 决定更新替换还是合并；累加 reducer 接到空列表不等于清空旧结果。

检查点保存运行状态，结合 thread 标识组织恢复与人工中断；选用持久后端和故障策略才能跨进程延续。恢复可能重放步骤，外部写操作仍需幂等与对账。状态字段要标明所有者与合并规则，并行节点不能任意同时覆盖同一业务事实。

固定的短线性任务可直接组合调用，清楚可查；复杂分支、等待、恢复与长期状态才更需要显式图。选择框架时比较状态可观察性、失败路径、持久化与集成成本，不能把“用了 LangGraph”当可靠执行的证明。本节解释当前文档概念，不保证任一旧版 SDK 调用形式相同。

## 用 Eino 对照组件、编排与回调

Eino 是面向 Go 的大模型应用开发框架。理解它可以先分两层：**组件封装单项能力，编排规定这些能力怎样连接和执行**。框架帮助组合模型、检索与工具，但工具权限、业务成功条件和故障恢复仍要由应用设计。下面按 2026-12-12 核验的官方文档说明概念，具体接口以项目 `go.mod` 锁定版本为准。

### 核心组件分别负责什么

| 组件 | 负责的能力 | 一个具体用途 |
| --- | --- | --- |
| ChatTemplate | 把变量组织成模型消息 | 把用户问题和检索片段填入提示模板 |
| ChatModel | 与聊天模型交互 | 生成回答，或提出工具调用 |
| Loader、Document Transformer | 加载和变换文档 | 读取资料并切分成片段 |
| Embedding、Indexer、Retriever | 向量化、建索引和检索 | 为问题找出相关证据 |
| Tool、ToolsNode | 定义工具能力、组织工具执行 | 按模型给出的调用参数查询订单 |
| Lambda | 封装自定义处理逻辑 | 校验输入、转换字段或检查输出 |

这些是能力抽象，不能把组件清单直接当成一次 Agent 运行的执行顺序。例如“检索 → 模板 → 模型 → 结果校验”可以是确定流程；需要模型反复选工具时，还要设计循环、状态和退出条件。模型提出“查询订单”也不代表获得读取该订单的权限，身份与权限检查应在真正调用工具时执行。[Eino 组件文档](https://www.cloudwego.io/docs/eino/core_modules/components/)

### Chain 与 Graph：看拓扑和循环

Eino 的 Graph 显式描述节点和连接，支持分支、并行与循环。**Chain 是对 Graph 的便捷封装，也支持分支和并行，不能把它概括成只能串行调用。** 官方说明它在不支持环的约束下封装了 Graph 的大部分能力；构建完成后可编译成可执行对象。[编排概览](https://www.cloudwego.io/docs/eino/core_modules/chain_and_graph_orchestration/)、[Chain 与 Graph 介绍](https://www.cloudwego.io/docs/eino/core_modules/chain_and_graph_orchestration/chain_graph_introduction/)

| 任务形态 | 选择与理由 |
| --- | --- |
| 已知步骤的检索问答，包含固定分支或并行检索 | 可先用 Chain，追加式表达更直接 |
| 模型选工具、观察结果后再次决策，直到满足退出条件 | 用 Graph 显式表达回路，并限制步数、时间和费用 |
| 多角色协作 | 先明确任务分工、状态合同与终止协议，再决定编排；画成图本身不等于多 Agent |

面试问“你们用了什么”时，要说明自己的真实拓扑：输入是什么、哪些节点分支、哪里回到模型、如何停止，以及为何值得这份复杂度。没有项目实现依据时，只解释选型原则，不能替原项目指定 Chain 或 Graph。持久化、重试和副作用幂等也需要按所用版本及应用实现逐项核实。

### 五类回调与流式完成的区别

Eino 的回调接口提供五个时机，可用于记录追踪信息和指标；组件是否触发某类回调取决于其实现及流式调用方式。[回调指南](https://www.cloudwego.io/docs/eino/core_modules/chain_and_graph_orchestration/callback_manual/)

| 回调 | 应怎样理解 |
| --- | --- |
| `OnStart` | 非流式输入进入处理时 |
| `OnEnd` | 非流式输出返回时 |
| `OnError` | 调用阶段返回错误时 |
| `OnStartWithStreamInput` | 输入是流时，接收对应的流读取器 |
| `OnEndWithStreamOutput` | 输出流已返回，尚不能据此断言整个流消费成功 |

例如模型已经返回输出流，后续网络中断才在 `Recv` 暴露错误；按官方接口约定，这类流中途错误不会再自动触发 `OnError`。因此统计完整回答成功率时，需要观察消费结束和错误，不能收到 `OnEndWithStreamOutput` 就记成功。回调得到的流副本还必须关闭，否则可能造成资源泄漏。[官方回调接口与流处理约定](https://github.com/cloudwego/eino/blob/main/callbacks/interface.go)

回调日志应关联运行与节点标识，按需记录耗时、错误和工具调用，并脱敏输入输出。它适合观测执行；业务鉴权、工具审批和成功判定仍应放在明确的执行边界，避免日志钩子承担隐含业务控制。

## 练一练

### 高频考点题 1：max_steps 设多大

ReAct 循环经常不收敛，有人建议把 `max_steps` 从 8 调到 100。下面哪种做法更合理？

- A. 调到 100，步数足够多，绝大多数任务总能跑完
- B. 按评测选步数，并加时间、费用上限和无进展检测
- C. 去掉上限，让模型自己决定什么时候停
- D. 把上限调到 1，避免浪费

**答案：B。** 循环不收敛时，高上限只会放大无效调用。停止条件要多维度，而且「到上限」和「任务完成」要分开报告。

### 高频考点题 2：ReAct 和 Plan-and-Solve

下面哪种说法正确？

- A. ReAct 先生成全局计划再逐步执行，Plan-and-Solve 每步动态决策
- B. Plan-and-Solve 不需要工具
- C. 两者完全一样，只是名字不同
- D. ReAct 每步看 Observation 再决策，Plan-and-Solve 先出全局计划

**答案：D。** ReAct 动态性强、适合中间结果会改变后续步骤的任务；Plan-and-Solve 更可预测，但计划一旦错了需要重新规划。

### 高频考点题 3：为什么需要 ToolRegistry

自建框架里引入 ToolRegistry（工具注册表）最主要的作用是？

- A. 让模型能直接执行任意 Python 代码
- B. 把工具定义和 Agent 逻辑解耦，执行和校验统一处理
- C. 提高模型的推理能力
- D. 替代权限控制，只有注册过的工具才能被调用，所以不用再授权

**答案：B。** 注册表还是统一做参数校验、白名单和错误处理的地方，但它不替代服务端的授权。

## 出现于（热度来源）

补充复习导航（不计热度）：

- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)

<!-- interview-source-history:start -->
- [字节大模型应用秋招一面：日志盲区、框架选择与 BFS](../../../interview/bytedance/base/bytedance-base-71.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [快手 AI 全栈一二面：Harness、沙箱与需求交付](../../../interview/kuaishou/ai/kuaishou-ai-8.md)
- [小红书 AI 全栈实习一面：多 Agent、Skill 与 Harness](../../../interview/redbook/ai/redbook-ai-22.md)
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../../interview/bytedance/base/bytedance-base-33.md)
- [蚂蚁 Agent 一二面：Code Agent 与应用开发](../../../interview/antfin/ai/antfin-ai-2.md)
- [字节火山引擎后端一面：DDD、Eino 编排与堆实现](../../../interview/bytedance/base/bytedance-base-90.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [小红书 AI 全栈业务交叉面与二面：MVP、运行稳定性和视频 Agent](../../../interview/redbook/ai/redbook-ai-5.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [腾讯混元后台一面：Java 并发、限流与 Agent 工程](../../../interview/tencent/ai/tencent-ai-28.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../../interview/vivo/ai/vivo-ai-1.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [京东后端一面：交付标准、Agent 选型与跨语言数据边界](../../../interview/jd/ai/jd-ai-1.md)
- [小红书增长方向一、二面：Harness、ReAct 与研究贡献](../../../interview/redbook/ai/redbook-ai-23.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [字节 Agent 开发实习一面：自进化与评测](../../../interview/bytedance/base/bytedance-base-8.md)
- [小红书大模型平台全栈一面：写边界、Harness 与意图澄清](../../../interview/redbook/ai/redbook-ai-7.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../../interview/bytedance/base/bytedance-base-76.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../../interview/bytedance/base/bytedance-base-49.md)
<!-- interview-source-history:end -->

## 学习阅读（不计专题频次）

- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)（原题是框架与语言选型；自行搭建 Python 最小框架仅作背景学习。不是完整专题被考察的证据，不计专题频次。）

## 参考资料

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [OpenAI Agents SDK documentation](https://openai.github.io/openai-agents-python/)
- [openai-python 官方仓库](https://github.com/openai/openai-python)（适配器示例范围，本次核验于 2026-10-14）。
- [Python：ast](https://docs.python.org/3/library/ast.html)（语法树与资源风险，本次核验于 2026-10-14）。
- [Python：eval](https://docs.python.org/3/library/functions.html#eval)（不可信代码风险，本次核验于 2026-10-14）。

- [Anthropic：Agent Harness 与 Evaluation Harness 的定义](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)（Harness 补充核验于 2026-11-13）。
- [Anthropic：Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)（长任务状态衔接，核验于 2026-11-13）。
- [Claude Agent SDK 概览](https://code.claude.com/docs/en/agent-sdk/overview)（循环、上下文、工具与权限能力，核验于 2026-11-13）。
- [Eino 核心组件](https://www.cloudwego.io/docs/eino/core_modules/components/)（组件职责，核验于 2026-12-12）。
- [Eino Chain / Graph 编排](https://www.cloudwego.io/docs/eino/core_modules/chain_and_graph_orchestration/chain_graph_introduction/)（Chain 支持分支与并行，Graph 支持环，核验于 2026-12-12）。
- [Eino 回调指南](https://www.cloudwego.io/docs/eino/core_modules/chain_and_graph_orchestration/callback_manual/)与[官方回调接口](https://github.com/cloudwego/eino/blob/main/callbacks/interface.go)（五类回调与流生命周期，核验于 2026-12-12）。
