请交一份下一班拿到就能复查的事故报告。要求很小。用一个请求编号解释故障，重现一次成功处置，再重现一次必须交给人的现场。不要把屏幕上的“完成”当作结论。

## 准备工作

从[源码页](/project/sre-agent/source)下载压缩包。展开页面的校验值，核对下载内容后再解压。本版只用 Python 3.11 或更高版本的标准库。所有请求都由本地函数产生，默认不连接任何服务。

```sh
cd sre-agent
python -m unittest discover -s tests -v
python -m sre
```

发布调查包（`8c23defa5b11` 开头）实跑 48 项测试。先核对末尾的 `OK`。命令行模拟了审批和执行，使用临时数据库。重复运行会新开一轮。要在结束后查账，用下面的 `--json` 输出保留记录。

## 第一轮，自己做一次判断

```sh
python -m sre --case reference --inspect
python -m sre --case reference --review
```

找出 `10/lake-2/2`。说清它的实例、目标模型和失败分钟。列出两张发布单上的四台目标，再说明为何配色服务不在其中。第二条命令让你扮演模拟值班长。第一次可以故意拒绝，确认 `DECLINED` 且已切回零台。重开后输入“同意”，检查 `RESTORED` 和连续三个全量窗口。

把现场换成 `python -m sre --case skew --inspect`。同样有 42 次错误，旧版的分母却是零。把你推翻自己判断的那一句话写进报告。

## 第二轮，在消息最不可靠的地方断开

```sh
python -m sre --inject lost
python -m sre --inject partial --json > handoff.json
python -m sre --inject silent_fallback --json > wrong.json
```

第一条要求查账恢复，迟到的重复回执不增加平台效果。第二条结束时，已经切回的一台必须出现在 `restored`，占位仍是 `p001`。第三条要解释为什么最后一分钟接口成功了 89 次，合格报告却只有 69 份。

```python
import json
from pathlib import Path

run = json.loads(Path("wrong.json").read_text(encoding="utf-8"))
last = run["plans"]["p001"]["observations"][-1]
for cell in last["cells"]:
    if cell["success"] != cell["ok"]:
        print(cell["instance"], cell["success"] - cell["ok"])
```

四台数字相加应为 20。再执行 `python -m sre --inject quiet`，这次没有把错误报告当成成功，却同样不能关单。把两种情况要找谁、补什么数据分开写。

拿到不同结果时，先看文件里有没有 `plans.p001`。单次故障要指定 `--inject silent_fallback`。在这次模拟中，接口最后一分钟返回成功 89 次，合格 69 次。把差的 20 份列给接班人，说明为什么达不到连续三个全量窗口合格的条件。这是单次验收演练，别和 76 个现场的调查次数放在一起算。

## 第三轮，给同学出道新题

```sh
python -m sre --case rescue --seed 29 --record > field.jsonl
python -m sre --replay field.jsonl
python -m sre --bench > benchmark.json
python -m sre.challenge > challenge.json
python -m sre --json > result.json
```

把合成的 `field.jsonl` 单独交给调查者，先不给他看生成命令。让对方把假设、查询次数、建议目标和拒绝理由写完，再对照。你也可以在 `sre/challenge.py` 的组合表里加一项，先单独记下判据，再跑。不要接入真实事故文件。

注意最后一条命令没有指定单个现场，所以输出的是网页演示使用的整份记录。前面的 `handoff.json` 则只记录一次处置，两者结构不同。

## 一页交接示例

|字段|可以这样填|
|---|---|
|触发与范围|第 10、11 分钟入口共 42/180 失败，四台新版实例的专业月报为 42/42。|
|证据与反证|请求对应 ink-b，注册表缺项，旧版冷启动对同一批输入交付正确。配色服务没有处理失败请求。|
|动作与限制|只提议两张报表单，每区每批一台。旧版兼容性未知或审批后现场变化时拒绝。|
|当前进度|局部失败剧本中 lake-2 已切回，hill-2 失败。控制台保留占位，请值班人核对两张单后重新决定。|
|恢复口径|逐台请求足量、版本与内容正确、P95 达标。三分钟只支持当期判断。|

面试时可以从最后一行讲起。假如有人问你为什么不给模型直接执行权限，拿出一次迟到回执和一次旧版冷启动交错报告的记录。先让对方看到这两条证据解决的是不同问题，再讲自己的选择。
