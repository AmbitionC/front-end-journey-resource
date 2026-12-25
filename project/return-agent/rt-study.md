假设交班前还剩三次调阅。给两个程序同样的预算、目录和档案，固定程序先把顺序写下来，另一个先读一份，看见哪里缺页再改下一查。你希望后者能多解决一些单子。

第一个容易做错的实验，是让固定方案只查两次。它可能刚好两次就覆盖了目录上的全部票号，可真遇到缺页时，明明还有一次调阅机会。

<details>
<summary>复现卡片上的故障 · 日预算填 0 和没填有何区别</summary>

今天不许再花调档费。另一组给 250 元。两组都跑同一天的 200 单，单笔费用上限仍是 1.25 元。先猜一个默认值能不能让第一组偷偷花出去钱。

在一份新解压的 `return-agent` 目录里，把这段存成 `card_probe.py`。只计算模拟账单，不发退款请求。

```python
from returns.backlog import replay

for limit in (0, 25000):
    day = replay(31, "single", 80, pool=limit)["capped"]
    print(limit, day["ready"], day["readFen"])
```

每轮运行下面两条。三列分别是日预算（分）、核清单数、调档费（分）。这里没有把移交人工的费用混进调档费。

```sh
python card_probe.py
python -m unittest discover -s tests -p test_backlog.py -k nonbinding -v
```

1. 原版输出 `0 0 0` 和 `25000 116 15856`，测试通过。第二行表示花了 158.56 元，核清 116 单。
2. 在副本 `returns/backlog.py` 的 `remaining = pool` 前面加一行 `pool = pool or 16000`，和下一行对齐。再运行，第一行变成 `0 116 15856`，第二行不变。测试应失败。Python 把整数 0 当作假值，错误地补了 160 元默认预算。
3. 只删掉新加的那一行，再次运行。第一行应恢复为全零，第二行仍相同，测试重新通过。

为什么要保留第二行？如果有人把程序改成一律停止查询，只测 0 元也能通过。对照组能拦住这样的修法。

这批订单还藏着一个盲区。只按单笔上限查也就花 158.56 元。即使把默认限额错放大一百倍，拿 160 元那一档也看不出来。换成编号 0 的模拟日，整册回单率调为 96%。下面三次都在 `return-agent` 目录运行。看各次结果里的 `methods → single → 0 → capped`。

```sh
python -m returns.backlog --day 0 --rate 96 --pool 10000 --json
python -m returns.backlog --day 0 --rate 96 --pool 16000 --json
python -m returns.backlog --day 0 --rate 96 --pool 1600000 --json
```

100 元、160 元、16,000 元分别核清 95、149、158 单，`readFen` 依次为 9998、15958、16828 分。第三次故意放大单位，能多花 870 分。把第二条的 `--pool 16000` 去掉，按默认值运行也该得到 149 单和 15958 分。这样才真正测到了默认限额。

</details>

## 先给固定顺序用足三次的机会

第一批一千单里，固定最小覆盖在 80% 返回率下收齐 226 单，按缺页调整收齐 574 单。先选整组查询总价最低的组合、每次重算，也收齐 574 单。后两个方法在三档返回率下的总成本都相同。拿第一组来衬托复杂算法，回答不了到底是多查了一次有用，还是知道缺哪一张有用。

于是做第二批。固定方案提前知道每张回单的真实返回概率，最多选三次，费用总和不超过 125 分。提前收齐或查到冲突也允许停。把所有合法顺序列出来，选收齐概率最高的。

举例说，P1 分别出现在两份不同的批量档案里，每份独立返回它的概率是 80%。两次都拿不到的概率是 `0.2 × 0.2 = 0.04`。所以至少拿到一次的概率是 96%。逐票单查保证返回。只有在不同票、不同档案的缺页相互独立时，才可以把每张票成功率直接相乘。源码 `returns/adapt.py` 里的 `completeness` 用分数保留这些概率。

```sh
python -m returns.archive_study > first.json
python -m returns.adapt > paired.json
python -m returns.witness > losses.json
```

新种子 80053 生成 2000 笔不同的订单，按实物和档案状态有 1672 笔可办。每单给两种策略使用相同的档案内容。两边都遵守核销约束，收齐代表拿到合格资料，不能直接算钱已到账。

|每票返回率|固定收齐|动态收齐|固定独赢|动态独赢|每单平均省费（分）|
|---|---:|---:|---:|---:|---:|
|64%|318|584|32|298|59.441|
|80%|685|1132|9|456|73.563|
|96%|1378|1632|0|254|48.661|

每单费用包括调阅费和未办结时的 260 分人工费。80% 这档动态多办 `456 − 9 = 447` 单，仍漏了 540 笔可办单。对 2000 笔费用差配对重抽 1500 次，95% 区间是每单 68.800 至 77.731 分。只能把这个区间用于这份题目里的两种办法。

## 从固定独赢的 X0 开始反驳

```python
from returns.witness import example

case = example()
print(case["order"])
for k in ("fixed", "adaptive"):
    for step in case[k]:
        print(k, step["key"], step["received"], step["left"])
```

X0 的固定方案直接逐票查 P1、P2，再合查第二代，82 分读完。动态方案第一查 G1，空手。还剩 91 分，两次机会。两份按部件查要 96 分，第一代档案又不能重复查，已经没有能覆盖四票的组合了。

再把缺页从“每张票各自抽签”改成“整本档案一起有或一起没有”。两边都保留原来学到的选择，单票边际返回率仍是 80%。这次固定收齐 1152 单，动态 1062 单。**固定多办 90 单，动态却平均少花 16.618 分。** 同一批更容易整批落空，动态会更早停止。单看查询成本，甚至看不出办成数量已经翻转。

## 人工接手到底算多少钱

第三批独立使用种子 96823。我们把目标换成总费用最低。固定方案可以在运行前就选零次，也可以遇到缺页后提前放弃，但不能重新排列余下动作。动态方案有相同的停止机会，还能重选下一次。

```sh
python -m returns.frontier > prices.json
```

在 64% 回单率、125 分调阅上限下，按费用选的固定方案有 1320 单一次都不查。它收齐 229 单，花 34808 分调阅费。默认的按缺页查收齐 600 单，花 155922 分。给每次人工接管记作 `h` 分，暂时保持动作不变。

```python
from returns.frontier import compare

rows = compare(64, 125)["summary"]
a, b = rows["script"], rows["greedy"]
cross = (b["readFen"] - a["readFen"]) / (b["ready"] - a["ready"])
print(round(cross, 2))
```

临界值是 326.45 分。在[成本对照](/project/return-agent/playground)里选「策略对照 → 人工成本」，把 326 调到 327，看哪一边更省。滑块只重算原动作的账。若允许策略随价格重新求解，这个临界值也会变。

同一分布下还可以算一个知道真概率的参照。`returns/frontier.py` 对每次调阅的回单子集分别计价。发现冲突就交人工，没冲突就对剩余票继续求解，再和现在交人工的 260 分比较。它在这档平均花 237.783 分，收齐 367 单，仍有 1320 单连档案都不看。实际队列积压、等待时间和服务承诺都没计入。给业务方看这张表时，必须把人工数量也带上。

## 换成一整天，给两种查法同一笔钱

<details>
<summary>先核对样本和源码能否跑出同一份记录</summary>

重新生成整册回单率 80% 和 96% 的两份 24 天记录。每一天先核调阅费，再把剩下的单数乘以 260 分人工费。最后才把两种查法相减。

到[验算与源码页](/project/return-agent/source)下载单文件脚本和完整工程。把 `verify_returns.py` 放进 `return-agent`，在这个目录里用 Python 3.11 及以上版本运行。压缩包 SHA-256 以 `8969e11e9f5c` 开头，完整值在下载处。若电脑上只有 `python3`，把命令开头换成它。

```sh
python verify_returns.py --replay
python verify_returns.py --fault
```

第一条从项目重建记录，看到「项目重跑与内置样本逐行一致」再改代码。若原版就不一致，先核对包和脚本的版本，保留有差异的那份记录。

第二条只改内存中的样本，预期报错退出。逐张收尾第一天，核清 117 单、调阅花 155.80 元。另 83 单转人工，应付 155.80 + 83 × 2.60 = 371.60 元。把总额多记 1 分，看看是哪一天被拦下。如果第 2 天再少记 1 分，只核 24 天总额就会放过这个错误。

</details>

前面的 2,000 单已经暴露了一个漏洞。同一本档案中的票可能一起缺页。现在把每次调阅想成打开一本册子。假设回单率是 80%，一本有两张待查票的册子，如果各张独立回，恰好回一张的概率是 `2 × 0.8 × 0.2 = 0.32`。如果整本一起回或者一起丢，恰好回一张的概率就是 0。

可以拿**另一批历史订单的首查**估计两种机制的比例。只用首查，因为第二次查什么已经受第一次结果影响。`returns/service.py` 还试了更费算力的做法，枚举下一查会补齐哪些票，先比较最终查齐的概率，再比较期望调阅费。它只替眼前这一单着想。

在四天探索数据里，不设日上限，这种先估再选的办法核清 1,965 单，逐张收尾核清 1,849 单。加上相同日上限，前者降到 1,807 单，后者仍是 1,849 单。看到这里先停。用这四天决定下一次比较什么，就不能再拿它们证明新主张。

```sh
python -m returns.days
python -m returns.handoff
python -m returns.backlog --all
```

重新固定方法和通过条件，另抽 24 个合成日。每天 200 单，共 4,800 单，凭证有可能核清的只有 4,052 单。两套策略用相同的档案、相同的先后顺序，每套每天都有 160 元调阅费。未核清的进入人工队列，每笔另计 2.60 元，不从调阅限额里扣。

| 缺页方式 | 低价优先 | 逐张收尾 | 收尾相对低价的日均核清差和 95% 区间 |
|---|---:|---:|---:|
| 80% 整册回 | 2612 | 2841 | +9.54 单，7.97 到 11.12 |
| 96% 整册回 | 3656 | 3538 | −4.92 单，−5.70 到 −4.13 |
| 80% 逐票回 | 2501 | 2504 | +0.13 单，−0.46 到 +0.71 |
| 80% 两种混合 | 2743 | 2791 | +2.00 单，1.12 到 2.88 |

前一单的花费会影响后一单，不能把 4,800 单当作彼此独立。每天先算两套策略的差，最后才用 24 个日差做配对 t 区间。预先指定的主问题是第一行，要同时多核清、总费用更低，两个区间都得在有利的一侧。

第一行多核清 229 单，多花了 147.20 元调阅费。少交给人工 229 笔，净省 `229 × 2.60 − 147.20 = 448.20` 元。日均总费用差是 −18.68 元，95% 区间从 −22.87 到 −14.48 元。这个条件下可以复审逐张收尾。若事先知道回单分布，最好的固定顺序也核清了 2,841 单。别把效果全归给动态决策。

第二行反过来少核清 118 单，含移交多花 309.64 元。把移交单价换成 1.30 或 5.20 元再算，两行各自的方向都没变。这个反事实固定了调阅动作，没有让程序按新单价重新学习。

## 第 191 单，怎样查明日限的影响

回到[查档练习](/project/return-agent/playground?practice=1)里的 96% 整册回单。先撤掉日限，逐张收尾本来比低价优先多核清 54 单。再加回日限，逐笔核对两种查法各丢了多少。

- 逐张收尾有 248 笔从核清变成移交。反过来 0 笔。
- 低价优先有 76 笔从核清变成移交。反过来也是 0 笔。

因此 `54 − 248 + 76 = −118`。这个等式解释了前面的翻转。它能指出哪些订单被日限挡住，不能断定前面某一笔支出就该为第 191 单负责。真实的到件量也未必能事先知道。我们保留原来的低价优先，把逐张收尾留给明确知道回单机制和日限的试验。

把 24 个数对交给下一班时，再留一行自己还不知道的事。这 118 单会多等多久？只知道移交数量和单价还不够。得知道人工多久接单、一天能处理几笔、队里已有多少旧单，才能开始回答。

要判断 180 元够不够，先看程序究竟花了多少。第 0 天，逐张收尾在 160 元日限下实际只花了 159.58 元。把上限放宽到 250 元，实际花了 168.28 元。只看这一天可以预测，180 元已经够用。换成全部 24 天，还会一样吗？

下面这段代码每次只改日限。它沿用相同的订单顺序和 96% 整册回单，打印两种查法的核清量，最后一列是逐张收尾减低价优先。

```python
from json import loads
from returns.backlog import SEEDS, replay

pairs = loads(SEEDS.read_text(encoding="utf-8"))
for yuan in (120, 160, 180, 200, 240):
    counts = []
    for method in ("greedy", "single"):
        rows = [replay(seed, method, 96, yuan * 100) for _, seed in pairs]
        counts.append(sum(day["capped"]["ready"] for day in rows))
    print(yuan, *counts, counts[1] - counts[0])
```

120 元时少 93 单，160 元时少 118 单，180、200、240 元时都多 54 单。可以用 `python -m returns.backlog --all --pool 18000` 核对两种方法各自被挤出的单数。这几档是看完数据之后才追加的解释性试验，不能把 180 元写成下一家店的最低预算。

180 元下的净差刚好等于撤掉上限的净差，有可能只是两边恰好挤掉了同样多的单。逐日检查两个方向，才能排除这件事。

<details>
<summary>检查 24 天有没有一笔被挤出，再算第 191 单的最低开销</summary>

```python
from json import loads
from returns.backlog import SEEDS, replay
from returns.archive import plans
from returns.archive_study import batch

pairs = loads(SEEDS.read_text(encoding="utf-8"))
for method in ("greedy", "single"):
    rows = [replay(seed, method, 96, 18000) for _, seed in pairs]
    fees = [day["regular"]["readFen"] for day in rows]
    assert all(day["capped"] == day["regular"] and day["lost"] == day["gained"] == 0 for day in rows)
    print(method, min(fees), max(fees), round(sum(fees) / len(fees)))

_, seed = pairs[0]
catalog = list(batch(200, seed))[190][0]
need = frozenset(r.ref for r in catalog.view.items)
options = plans(catalog.menu, need, 125, 3)
print(len(need), sum(r.fee for r in options[0]), len(plans(catalog.menu, need, 42, 3)))
```

</details>

这 24 天里，低价优先不限日额时，单日调阅费在 157.20 到 167.98 元之间，逐张收尾在 165.84 到 176.66 元之间。逐日对账也确认，180 元时两边都没有被挤出的单。换一天或换一批到件，上界可能会变。

最后一行打印 `6 96 0`。有六张凭证需要核对。假定每次都能拿到目录里声称覆盖的全部凭证，三查以内最低也要 96 分。给它 42 分，连一组可能查齐的方案都找不到。原低价优先已经会用 `plans` 先做这道筛选，逐张查不完时也会回到它。能断言的只有这一刻还差 54 分。若有人提议从前 190 单省出这笔钱，要先指定换哪几次查询，再查原本核清的单会不会丢。后面也可能碰到只差一张票的订单，42 分仍够花 24 分单查。

## 剩下的 42 单为什么没过

拿第 0 天的 200 单逐笔分组。先看能否核清。没有核清，但放宽日限后能过，才归入「日限挤出」。其余只按眼前可见的证据，区分已发现问题和未能收齐。档案没查到的地方，即使模拟器知道有冲突，程序也不能提前下结论。

```python
from collections import Counter
from json import loads
from random import Random
from returns.archive_study import batch, read_archive
from returns.backlog import SEEDS
from returns.queue import correlated, dispatch

_, seed = loads(SEEDS.read_text(encoding="utf-8"))[0]
rng = Random(seed ^ 241)
totals = {16000: Counter(), 25000: Counter()}
for catalog, rows, draws, _, conflict in batch(200, seed):
    rolls = correlated(draws, catalog.menu, 100, rng)

    def read(reader):
        return read_archive(reader, rows, rolls, conflict, 96)

    outcomes = {}
    for cap, bill in totals.items():
        budget = min(125, cap - bill["spent"])
        result = dispatch(catalog, read, "single", 96, None, budget)
        bill["spent"] += result.spent
        assert bill["spent"] <= cap
        outcomes[cap] = result.audit

    for cap, audit in outcomes.items():
        if audit.ok:
            label = "核清"
        elif outcomes[25000].ok:
            label = "日限挤出"
        elif audit.blocks:
            label = "凭证有问题"
        else:
            label = "未能收齐"
        totals[cap][label] += 1

for cap, counts in totals.items():
    assert sum(counts.values()) - counts["spent"] == 200
    print(cap, counts)
```

| 上限 | 核清 | 日限挤出 | 已发现凭证问题 | 未能收齐 |
|---|---:|---:|---:|---:|
| 160 元 | 149 | 9 | 25 | 17 |
| 250 元 | 158 | 0 | 26 | 16 |

每一行都应加到 200。放宽限额后还有 42 单没过，其中 26 单发现了凭证问题，16 单没收齐。多查一次有时带来的收获，是终于知道这笔不能继续办。

**留给下一班**　每单查齐概率更高、平均少花钱、顾客少等几天，这三个目标各需要哪些证据？这里只有调阅账和移交数量。要估计等待时长，还缺人工处理能力、交接时间和队列次序。
