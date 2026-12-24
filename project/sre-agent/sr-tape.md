同一时间段有两份互相矛盾的录制。一份说请求 `10/lake-2/2` 在日志里出现过，另一份把它换成一个完全不同的编号。两份的行数一样多，你信哪一份？

打开[现场 H](/project/sre-agent/playground)，选「请求和日志对得上吗」。这里应该停下来，交给能查原始来源的人。换一下文件读取顺序就得到相反结论的规则，不能交给值班台。

## 先确定你在问哪件事

故障当晚，程序查的是湖区 2 号实例的错误日志。复盘时换成 3 号实例，哪怕时间戳只差一秒，也是另一个问题。

```python
from sre.capture import lookup
from sre.fixtures import find

tape = find("partial").record(7)
q = lookup("logs", "lake-2", level="error")
answer = tape.ask(q)
print(q.start, q.end, answer.status, answer.covered)
```

在源码目录的 Python 交互窗口中运行，结果为 `10 12 partial 1`。这里用左闭右开的分钟区间，`[10, 12)` 包含第 10、11 分钟。读取只覆盖了其中一个，所以不能用于支持整段判断。

在 `sre/tape.py`，匹配按下面的次序进行。

|先核对|不满足时的记录|下一步|
|---|---|---|
|工具名|`tool`|检查版本或是否采过这个工具|
|实例或服务|`object`|查该对象的其他来源，不能换实例|
|其余参数|`parameters`|冷读与读缓存不能混用|
|窗口|`window` 或 `partial`|保留缺口和实际覆盖分钟数|
|同等覆盖的内容|`conflict`|保留冲突，不任选一份|

两个窗口的重叠长度，可以先取结束时间中较早的一个，再减去开始时间中较晚的一个。小于等于零就没有交集。在参数完全相同的候选中选择重叠最多的。这里比一般检索再收紧一步，覆盖不足就不给调查者返回那些不完整的行。

## 为什么命中可以是空的

向一台健康实例索要错误日志，采集器可以明确回报“两个分钟都录了，错误列表为空”。这与“第二分钟采集器已退出”有完全不同的含义。

```python
from sre.capture import lookup
from sre.fixtures import find

tape = find("reference").record(7)
empty = tape.ask(lookup("logs", "lake-0", level="error"))
print(empty.status, empty.covered, len(empty.rows))
```

输出 `hit 2 0`。它只说明这份错误日志没有记录，仍得去入口流量表确认实例有没有接到请求。直接把 `len(rows) == 0` 翻译为健康，会同时吞掉缺录和无流量。

## 换一个来源需要什么代价

现场 E 里，湖区 2 号的日志整份没录，解析模型的调用链仍完整。调查者先记录一次对象未命中，再去读 `spans/lake-2`，核对同一实例、请求编号、版本、错误和实际引用。这个分支把 14 次读取变成了 15 次。

```sh
python -m sre --case rescue --inspect
python -m sre --case rescue --record > rescue.jsonl
python -m sre --replay rescue.jsonl
```

在输出中找到第 11 步和第 12 步。前一步没有湖区 2 号的日志，后一步拿到 21 条解析记录，里面还包括成功请求。程序先筛失败，再和入口失败清单逐条核对。

把录制复制为 `changed.jsonl`，仅删除工具是 `spans`、对象是 `lake-2` 的那一整行。再运行 `python -m sre --replay changed.jsonl`，检查 `proposed` 是否为空。重放不会接到处置台。

这里刻意不允许用另一份材料盖住已经出现的冲突。整份缺录时可以另找齐全证据，半截或相互矛盾时保留风险。实际系统可以加入人工核实或带来源的合并策略，但要为每一种拼接说明时钟、采样和重复事件如何对齐。

这个取舍来自[《淘天 SRE Agent 实践》的录制回放部分](https://www.aixq.cc/94293.html)。文中强调对象、查询条件、时间交叠和录制覆盖。本项目只实现结构化工具记录，没有录制真实进程，也没有在回放中执行采集命令。
