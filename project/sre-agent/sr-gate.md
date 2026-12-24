湖区可以操作，山区却刚刚冻结。值班长在十几秒前已经点了同意。湖区先改一台，等山区解冻再说，行不行？

先看承诺。这次送审的是同一份方案，两张发布单共同解释完整故障。批准时没人审过只改湖区的后果。要换成局部方案，得重新说明影响范围和停止条件。

## 审批时把范围写死

当前一共八台实例。lake-0、lake-1、hill-0、hill-1 已经运行 r17。只有另外四台在 r18。

|批次|湖区 rel-lake|山区 rel-hill|放行条件|
|---|---|---|---|
|第一批|lake-2|hill-2|两单均符合条件，两个分区的执行资格同时拿到|
|第二批|lake-3|hill-3|首批回执齐全，业务观察通过，故障仍存在且资格有效|

单区共有四台，一次操作一台，影响面恰好是 25%。如果分母变成三台，还是那一台，比例已经超过上限。若连分母都读不到，就无法证明这次操作符合约定。

<iframe src="https://www.agent-journey.cn/archify/project-sre-rollout.html" title="整组预检、审批占位和分批回执" width="100%" height="760" loading="lazy"></iframe>

## 第一遍检查，决定有没有资格送审

进入 `sre/console.py` 的 `preview`。控制台从内置现场重新读取调查结果，只接受完整的四台建议。外部修改过的 JSONL 只能重放，不能拿来生成处置单。

接着检查当前服务。两区都要能操作，旧版本得能读现有的数据和配置，目标确实仍在 r18，失败仍来自同一种请求。原有旧版也要正常。若新版一并改了存储格式，旧程序已经读不了，即使二进制版本可以切换也拒绝。

```sh
python -m sre --review
python -m sre --inject incompatible
python -m sre --inject unknown_capacity
```

第一条在本地等待你扮演值班长。只输入“同意”才批准。后两条使用课堂预设角色，分别注入不兼容和缺容量，最终都应看到 `BLOCKED`，已经切回的实例数为零。

## 同意的是哪一份计划

一个“同意”不能拿来批准任意方案。本地控制台将以下内容一起计算摘要。

- 计划编号和发起人。
- 调查证据、观测窗口、现场修订号和到期分钟。
- 从哪个版本回到哪个版本、目标实例和两批顺序。

审批接口核对编号、摘要和角色。发起人 `oncall` 不能自己审批。另一份看起来相同的提议也有不同编号。检查覆盖了误用，但两个角色名只是模拟身份，摘要也不是签名。接到真实平台时必须另外解决可信身份、授权、凭据保护和回调来源。

## 第二遍检查，决定能不能动手

一个很容易漏掉的情况是现场先变坏又改回来。审批时山区没冻结。后来冻结，核实后又解冻。三次读到的值是“否、是、否”。只比较最开始和最后一次，会把中间的变动抹掉。

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from sre.console import Console

with TemporaryDirectory() as folder:
    desk = Console.create(Path(folder) / "run.sqlite", "reference")
    p = desk.preview()
    desk.approve(p["id"], p["ticket"], "commander")
    desk.inject(hill_freeze=True)
    desk.inject(hill_freeze=False)
    print(desk.reserve(p["id"])["reason"])
    print(desk.snapshot()["restored"])
```

你会得到 `changed` 和空列表。每次注入现场变更都会提高修订号。即使字段已经回到原值，旧审批也不再生效。

还剩最后一个竞争窗口。两个值班人可以各自拿到审批，若先在锁外看两区都空闲，再分别写入，两份方案可能同时放行。这里用 SQLite 的 `BEGIN IMMEDIATE` 把检查和占用同一组资源放进一笔写事务，同时记下第一批两条命令。[SQLite 的事务说明](https://sqlite.org/lang_transaction.html)解释了写事务怎样竞争，遇到其他写者时仍有可能等待或失败。

这是一把为单次演练设置的组锁。它用较低并行度换来易验证的约束。要扩成多个业务，先想清同一分区的两套目标即使没有共同实例，会不会一起超过容量上限。
