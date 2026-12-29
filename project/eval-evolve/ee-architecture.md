这一章给出平台的全貌：有哪些部件、数据怎么流动、一个新版本从提出到合入要经过什么。后面每一章展开其中一个部件。

## 总体架构

![Agent 评测与自进化平台架构：左侧是被测对象和版本库；上半部分是评测链路，任务集经运行器和评分器产出报告，结果写入结果库，评分器另有审计；下半部分是自进化链路，失败分析读取结果库，优化器分四级提出修改，候选版本经准入检查后合入版本库](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/project-eval-evolve-architecture-v3.dark.png)

平台分三块。

**被测对象**是一个能在无头模式下运行的 Agent。平台把它看成一个“版本”：系统提示词、经验手册、配置与工具集、Harness 代码四层内容的一次快照。评测针对的是某个版本，进化产出的是新的版本。

**评测链路**负责回答“这个版本怎么样”：

| 部件 | 职责 |
|---|---|
| 任务集 | 定义考什么。分成训练集、验证集、回归集三套，互不重叠 |
| 运行器 | 在隔离环境里用指定版本逐条运行任务，每条运行多次 |
| 评分器 | 判定每次运行的结果。有代码判定、模型裁判、人工抽检三种 |
| 结果库 | 保存每次运行的轨迹、得分、用量、耗时 |
| 报告 | 汇总成可靠性、成本和版本对比 |
| 评分器审计 | 向评分器注入已知错误，检验它自己准不准 |

**自进化链路**负责回答“怎样变好”：

| 部件 | 职责 |
|---|---|
| 失败分析 | 读结果库里的失败轨迹，把失败归因到具体环节 |
| 优化器 | 针对归因结果提出修改，分四级，改动范围由小到大 |
| 候选版本池 | 保存尚未合入的候选版本，允许多个各有所长的版本并存 |
| 准入检查 | 候选版本验证分提高、超噪声阈值，稳定回归题无退步且用量不过限，才本地合入 |
| 版本库 | 保存所有已合入的版本，可以选择已留存版本回放或回退，完整复现仍需固定模型、任务数据与环境 |

## 三条设计约束

1. **进化链路不能绕过评测链路。** 优化器产出的任何东西都只是候选，决定它去留的唯一依据是准入检查用评测链路跑出来的结果。
2. **优化器只能看训练集。** 当前优化器取训练集正文和轨迹，验证/回归的正文和轨迹不主动传给模型。然而 `Store.rejected_notes` 返回拒绝理由，回归失败理由可能包含任务 ID，验证失败理由可能有汇总分数；这些反馈也会泄露信息，不能称完全隔离。
3. **一个版本是不可变的。** 版本一旦生成就不再修改，改动只能生成新版本。这样任何一次评测结果都能对应到确切的内容，也才谈得上回退。

## 版本由什么组成

```python
@dataclass(frozen=True)
class AgentVersion:
    system_prompt: str
    playbook: tuple[PlaybookItem, ...] = ()
    config: tuple[tuple[str, Any], ...] = ()
    code: str = ""               # 第四级：Harness 钩子源码
    parent: str | None = None
    note: str = ""
    # id 属性由四类内容计算 SHA-256 的前 10 个十六进制字符
```

四个字段正好对应四级进化的作用对象。级别越高，能改的字段越多：

![自进化的四个级别：第一级改提示词，对应 GEPA；第二级改经验手册，对应 ACE；第三级改配置与工具，对应 Self-Harness；第四级改 Harness 代码，对应 Meta-Harness；四级共用同一道准入检查](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/project-eval-evolve-levels-v3.dark.png)

## 一轮进化的完整流程

![一轮进化的完整流程：运行器让当前版本跑训练集，评分器给出判定理由，失败分析归因到具体环节，优化器生成若干候选版本；每个候选提交给准入检查，在验证集和回归集上运行并评分，验证集更好且回归集不退步的合入版本库，否则拒绝并把退步的任务交回优化器](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/project-ee-architecture-evolve-round-v2.dark.png)

*上面一行只用训练集；框里的验证对每个候选各跑一遍，用的是验证集和回归集。*

被拒绝候选留档，拒绝理由进入下一轮优化器输入；这有助于避免重复修改，但当前理由带有部分验收信息，是需明确的适应性反馈。图中退步任务反馈不是持出集完全隔离的证明。

## 被测对象的接入约定

平台对被测对象只有一个接口要求：

```python
class AgentUnderTest(Protocol):
    async def run(self, task_prompt: str, workdir: Path, version: AgentVersion, allow: list[str]) -> RunOutput: ...

@dataclass
class RunOutput:
    final_reply: str
    trajectory: list[dict]       # 完整消息列表，含工具调用和结果
    usage: Usage                 # 输入输出用量
    stopped: str                 # 正常结束 / 轮次上限 / 超时 / 出错
```

第一个项目的无头模式天然满足这个约定。接别的 Agent 时写一个适配器即可。

## 数据怎么存

```sql
CREATE TABLE run (
  id          INTEGER PRIMARY KEY,
  version_id  TEXT NOT NULL,
  task_id     TEXT NOT NULL,
  split       TEXT NOT NULL,     -- evolve | accept | regress
  attempt     INTEGER NOT NULL,  -- 同一任务的第几次运行
  passed      INTEGER,           -- 评分结果
  grader      TEXT,              -- 用的哪个评分器及其版本
  input_tokens INTEGER, output_tokens INTEGER, seconds REAL,
  stopped     TEXT,
  trajectory_path TEXT           -- 轨迹文件位置
);
```

`grader` 一列要带评分器的版本。评分器本身会被修改（审计一章会改它），改过之后旧分数和新分数不能直接比较。

## 代码目录

下图是职责分组的示意目录；当前仓库中 tasks.py、runner.py、graders.py、audit.py、store.py、report.py 是同级模块，evolve/ 是子包。

```text
evo/
  tasks/         任务定义与三套划分
  runner/        隔离环境、并发、重复运行
  graders/       代码判定、模型裁判、抽检队列
  audit/         故障注入与评分器审计
  store/         结果库与版本库
  report/        可靠性、成本、版本对比
  evolve/
    diagnose.py  失败分析
    prompt.py    第一级
    playbook.py  第二级
    config.py    第三级
    code.py      第四级
    gate.py      准入检查
  cli.py
```

## 面试时怎么讲这张图

先说定位：一个给 Agent 用的评测和持续改进平台。再讲三条约束，重点是第二条，即进化用的数据和验证用的数据严格分开。然后挑评测或进化里你做得最深的一块展开。

常见追问和对应章节：

- 评测集怎么建？见任务集一章。
- 模型当裁判可信吗？见评分器和审计两章。
- 怎么知道提升是真的？见可靠性一章。
- 自动改出来的版本改坏了怎么办？见副作用一章。

延伸阅读：[发布质量门禁与回归阻断](../../knowledge/llm/production/agent-quality-gates.md)、[Trace、Span、Run 与工具调用事件模型](../../knowledge/llm/production/agent-trace-model.md)。
