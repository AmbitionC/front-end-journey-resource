假设面试官当场改了条件。今天还有一位访客在比价，活动有效、库存也够，刚好有一张券。你准备发。下一秒订单状态更新，显示已付。你能不用口头保证，给他看原决定为什么没有执行吗？

把这次练习当作一段可以复查的小型工程交付。带一份能重跑的输入、一份带版本的回执、一张对照表，最后写清你自己改过什么。

## 先跑通原版

从[项目源码](/project/data-agent/source)下载压缩包，核对页面上的 SHA-256。解压，打开终端，进入解压目录里的 `data-agent`。使用 Python 3.11 及以上版本，不用启动数据库，也不用设置模型密钥。Windows 若没有 `python` 命令，可把开头换成 `py -3.11`。

```sh
python -m unittest discover -s tests -v
python -m data --case examples/late-payment.json
python -m data --failures
python -m data --inspect 8
```

这份发券包（`2e0e8c95f902` 开头）实跑 44 项测试。先看末尾有没有 `OK`，再核对版本。第二条命令先得到 `coupon`，最后是 `stale`，余额 1200 分。第三条里看 `lastCoupon`，确认重试没有第二次扣钱。第四条看 `branches.wait`，这位顾客走完三步才付款。

如果提示找不到 `data`，先确认当前目录下能看见 `data/__main__.py` 和 `tests`。把某个内部模块单独拖到别处运行，会丢掉它依赖的同包模块。

## 动手改两次

先复制示例，不要改原件。下面这段存为 `variants.py`，运行 `python variants.py`。

```python
import json
from pathlib import Path

case = json.loads(Path("examples/late-payment.json").read_text(encoding="utf-8"))
case["paymentBeforeCommit"] = False
Path("still-open.json").write_text(json.dumps(case), encoding="utf-8")
case["facts"] = [f for f in case["facts"] if f[1] != "consent"]
Path("unknown.json").write_text(json.dumps(case), encoding="utf-8")
```

```sh
python -m data --case still-open.json
python -m data --case unknown.json
```

第一份让支付消息不再抢先到达，回执应为 `recorded`，余额变成 0。第二份又删去了授权，选择只能是 `wait`，额度完整保留。`scores` 留空，因为这次决定已经被资格规则确定。顾客仍有可能自然付款。

把三份输出并排放。先查 `eligible.actions` 决定能不能发，再看 `choice` 这一次想做什么，最后看 `commit` 和 `remaining`。第三份里 `commit` 也是 `recorded`，被记录的却是 `wait`，余额仍为 1200 分。只搜一个成功词，容易把等待也算成已发券。

再做一个自己的改动。比如让商品多一个父类，先写测试说明打算允许多父还是交给人工，再修改类目遍历。把当前图里重复走到同一祖先和真正形成环的情况分开验证。只有亲手做过这部分，才能在简历里写你扩展了类目推理。

## 复算一批，保留反例

```sh
python -m data --json > result.json
python -m data.refund_curve --points 0 2 5 10 40 > curve.json
python -m data.recording > demo.json
```

这三条命令分别生成完整实验、指定的退货压力表和网页所需记录。最后一条会自己重跑默认配置，要用没有改过的原示例。可以先用 `python -m data --batches 3` 验证流程，短跑结果不能代替 80 批报告。

核对 `result.json` 中的 `capacity.groups.mixed.profits` 和 `demo.json` 中的 `groups.mixed.profits`。比较两份数据的 80 个日差，别只核对平均数。再把比价顾客移到队首，查看哪些天出现亏损。调整触达成本时用 `regimes.normal`，这一组没有每天 40 次的上限。

## 按这个顺序做一次现场答辩

**第一分钟，拿出一张账单。** 同一位准备下单的顾客，等待留下 60 元，给券只剩 47.55 元。交代这是模拟器里的同一份随机输入，真实订单没有第二个可观察的结局。

**第二分钟，交给对方改条件。** 删掉授权，或者让付款消息在提交前抵达。讲清楚判断资格、预测后果和实际扣款分别由哪段代码负责。

**最后一分钟，讲一次放弃。** 只看单人机会时，40 次上限让规划输给了时机表。加入后来者价值，混合客流的区间仍跨零。保留便宜的时机规则，把额外复杂度留给能证明值得的地方。

如果对方问「这是不是跟着教程做的」，直接说明原始题目和程序来自课程，再展示你修改的输入、失败测试和修复。只运行过原版，就说复现了实验。不要把合成净毛利换成公司营收，也不要把开发机上的耗时写成在线接口延迟。

## 自查交付

交给另一个人一份干净源码和你的改动记录。他应能在不询问你环境变量的情况下重现三件事，哪一笔不该发、哪一种顺序会输、哪一个监测指标看起来正常却没挡住损失。能说明这三个问题，再去做[面试追问](/project/data-agent/interview)。
