既然最后拍板的是确定性规则，为什么不把所有日志查一遍，再运行同一套判断？

这是个好对照。全量读一遍还省去了规划顺序的复杂度。我们真的写了这个版本，然后和按需取证放到同一批现场。先看它们做出的决定，再看查了多少次。

<details>
<summary>复现卡片上的故障 · 文件能对上，为什么还要查时间</summary>

一份交接记录少了对照查询。有人补回一份档案，还跟着更新了索引。文件与索引能对上，可这份档案要到交班后一分钟才能拿到。处理的是同一份交接，下面的 5 和 15 都是查询次数。

在一份新解压的 `sre-agent` 目录里，把下面这段存成 `card_probe.py`。只读合成记录，整个实验没有连接线上服务。

```python
from dataclasses import replace
from tests.test_supplement import Supplement, investigate
from sre.contract import HIGH
from sre.tape import fingerprint

case = Supplement()
case.setUp()
entry = next(row for row in case.bank if row.query == case.query)
late = replace(entry, available=HIGH + 1)
seal = replace(case.seal, copies=((case.query, fingerprint(late)),))
r = investigate(case.missing, seal, (late,))
print(r.reads, r.review, r.original, r.reason)
```

每轮运行这两条。依次读查询数、能否送交复查、原处置提议是否成立和原因。

```sh
python card_probe.py
python -m unittest discover -s tests -p test_supplement.py -k future_copy -v
```

1. 原版得到 `5 False False unbound`。文件无法和当时的调查对应，提前停止。测试通过。
2. 只在教学副本 `sre/supplement.py` 的可用时间判断里，暂时删去 `or c.available != self.minute`，保留整数类型和索引检查。再次运行，得到 `15 True False bad_reference`。测试失败。档案竟能被送去复查，原处置提议仍然不成立。
3. 把时间条件原样补回，再次运行。应回到 5 次查询、两项都不允许、测试通过。

这 10 次查询差异来自提前停止。要是只看查询数，怎样区分合理停查和缺证据时的草率结案？回答时把「可以复查」「有人批准」「恢复验收通过」分开说。

</details>

## 先给每个试次两张答题纸

第一张问，**在当时的证据下，可不可以提议这四台一起回滚**。项目预先写好 19 类现场，包括缺日志、缓存、无可比流量、双重故障和正常发布。每类用 4 个种子改变请求数和顺序。调查者只拿到工具记录，拿不到场景名称和预期结果。

第二张问，**假如真的切回，能不能救**。另取接下来三分钟的新请求，在模拟环境中保留每一份输入，分别用原版本和切回后的版本执行。只用来做事后比较，不把它们塞进调查者的工具记录。这里主要核对能否交出合格内容。时延问题用下一组组合实验单测。

这两张答题纸允许出现不同答案。比如故障确实来自坏配置，可你偏偏缺了一台的关键日志。当时不允许提议，事后模拟却可以恢复。

## 读一遍实测表

```sh
python -m sre --bench > benchmark.json
python -m sre.challenge > challenge.json
```

76 次里有 72 次触发告警。只有 12 次满足当前证据标准。下表里“有据”要求对象也选对。分组规则会过滤无关发布，要求两区都有旧版同类请求，旧版没有错误且新版确有失败，但不查冷读和回退结果。

|调查方式|有据建议|无据建议|漏提议|读取次数|
|---|---:|---:|---:|---:|
|取时间最近的一批|4|64|8|144|
|限定同服务再取最近一批|12|56|0|144|
|固定查两区新旧分组|12|32|0|260|
|全量读取，同一套判据|12|0|0|1664|
|按需读取，上限 15 次|12|0|0|524|
|按需读取，上限 8 次|0|0|12|392|

若本该处理报表，程序却选中了配色服务，会记一次无据建议，同时漏掉本该处理的对象。所以不能把所有列直接相加。

全量规则先读完录制目录里的查询，用缓存回答已有问题，需要补问时再读。按需方案在没有告警时停在第一步，队列超时则转向队列证据。有的错误只需两三次查询就能否定整份计划。减少 1140 次查询是此题集上的**调用次数差**。查一次全区业务和查一台机器并不等价，不能直接换算成速度、费用或线上修复时长。

## 还有 40 次，事后看能救却没建议

另取新请求试算，52 次本可以交出合格报告。按需调查只提议了其中 12 次，剩余 40 次留给人工判断。全量规则也一样。说明主要限制已经转移到了证据标准和能否取得现场。

如果想缩短值班等待，你会怎么改？我会先统计哪一种缺口最常出现，再看补一份独立链路值不值得。现场 E 就演示了这一点。直接把上限砍到八次，无据建议仍为零，但连应该提议的 12 次也全漏了。

## 多交八份复核单，要读多少次

<details>
<summary>先核对样本和源码能否跑出同一份记录</summary>

同一批 76 个现场，把 8 份待交接材料排好队，一份一份核。上限从 632 加到 634 次时，应从核完 1 份变为 2 份。

到[验算与源码页](/project/sre-agent/source)下载单文件脚本和完整工程。把 `verify_sre.py` 放进 `sre-agent`，在这个目录里用 Python 3.11 及以上版本运行。压缩包 SHA-256 以 `8c23defa5b11` 开头，完整值在下载处。若电脑上只有 `python3`，把命令开头换成它。

```sh
python verify_sre.py --replay
python verify_sre.py --fault
```

第一条从项目重建记录，看到「项目重跑与内置样本逐行一致」再改代码。若原版就不一致，先核对包和脚本的版本，保留有差异的那份记录。

第二条只改内存中的样本，预期报错退出。让第一份只登记重读的 15 次，漏掉前后两次明细。这样 600 + 15 + 17 正好用完 632 次，会误以为能交两份。两次明细补齐后才知道还差 2 次。如果只测 628 和 736 两个上限，这个错误不一定改变核完的份数。

</details>

现在从那 40 次里挑一种有可能补救的缺口。录制器分别保存查询范围和录制时的内容摘要。如果缺的是一整份同类请求统计，或者是注册表的冷读结果，可以按原查询去找一次副本。一份日志少了半段，或两条事实互相矛盾，都不能用一个副本盖过去。

先运行 `python -m sre.shift --full`。看 `old` 这一行。读数单位都是一次取数，列之间按实际发生的动作分账。

| 76 次现场 | 调查时读 | 另查原始调用 | 交接重读 | 原有据建议 | 新增人工复核 |
|---|---:|---:|---:|---:|---:|
| 原按需 | 524 | 0 | 0 | 12 | 0 |
| 按需加一次补查 | 600 | 0 | 120 | 12 | 8 |
| 只保留未确认项，再复核调用 | 600 | 8 | 128 | 12 | 8 |

第一步有 8 次从暂缓变成了可复核，剩下 32 次仍无法交接。**没有新增一条获准回滚的指令，也没有测得恢复时间缩短。** 如果直接把这 8 份材料改叫回滚提案，按第一张答题纸就多了 8 次无据建议。

只看调查，读取多了 `(600 − 524) / 524 ≈ 14.50%`，在试验预设的 20% 增量以内。加上交接重读，变为 `720 / 524 − 1 ≈ 37.40%`。再查原始调用，两边各加 8 次，变为 736 次，多 40.46%。如果给下一班也设同一个总预算，后两种都不能上线。想拿全量查询当对手，得给它同样的副本。它会读 2,040 次，交接另计。

用下面这段程序给**离线回放**算一个上界。单位按整次读取取整，20% 的总增量最多允许 `524 × 120 // 100 = 628` 次。先付掉调查的 600 次，余下 28 次。如果每份交接都要求两次明细核查和一轮调查重读，还能完整核几份？

```python
from sre.retention import compare
from sre.shift import original_cases

base = original_cases()["total"]["primary"]
bill = compare()
assert bill["review"] == bill["crossReads"] == 8
extra = bill["crossReads"] + bill["rechecks"]
assert extra % bill["review"] == 0
per_review = extra // bill["review"]
room = base * 120 // 100 - bill["reads"]
print(room, per_review, max(0, room) // per_review)
```

结果是 `28 17 1`。这批交接的每份重读都是 15 次，另加两次明细。只够完整核一份，其余七份应该明确留在待核队列，不能省略复查。这里用的是这批现场已知的账单，程序没有在生产环境调度过并发调查。换一批现场，若各单花费不同，用平均单价去承诺能办完几单就会出错。

试着把上限写进回放。先让 76 个现场都完成调查，再按原顺序处理这八份交接。核第二份之前先看余额。第一份核完累计用了 617 次，只剩 11 次，下一份需要 17 次，于是停下。不要读到一半，就把缺了最后几步的材料算作交接成功。

<details>
<summary>运行带总上限的交接，四列应为 628、617、1、7</summary>

```python
from sre.assessment import SEEDS
from sre.calls import generate
from sre.contract import HIGH, LOW
from sre.fixtures import CASES
from sre.retention import record, audit_calls
from sre.supplement import investigate, recheck

used, checked, pending = 0, 0, []
for case in CASES:
    for seed in SEEDS:
        tape, index, copies = record(case, seed)
        item = investigate(tape, index, copies)
        used += item.reads
        if item.review:
            pending.append((case, seed, item, tape, index, copies))

limit = 524 * 120 // 100
for case, seed, item, tape, index, copies in pending:
    assert item.reads == 15
    if used + item.reads + 2 > limit:
        break
    used += 1
    if not audit_calls(index, generate(case.fleet, seed, LOW, HIGH)):
        continue
    used += item.reads
    if not recheck(item, tape, index, copies):
        continue
    used += 1
    if audit_calls(index, generate(case.fleet, seed, LOW, HIGH)):
        checked += 1

print(limit, used, checked, len(pending) - checked)
```

</details>

这里重放的是同一批未变更的快照。每份材料按原路径再走一次，才能用第一次的读取数预留额度。把这段代码挪到现场时，新的错误可能让下一次花费不同，也可能有两个人同时在扣这 11 次余额。那时还需要原子地预留和结算额度。

答辩时把三种状态分开数。记录完整，才进入人工复核。有人复核，也不代表已经批准。真正处置完，还要重新创建报告并验内容。试着把 8 份交接单中的一份改写成「成功恢复」，检查你的统计表有没有把这处错误暴露出来。

## 两种迟到，两个不同的反例

```sh
python -m sre.shift --copy late
python -m sre.shift --copy revoked
python -m sre.shift --case conflict
python -m sre.retention
```

前三条分别检查当时拿不到、已撤销、主记录冲突。最后一条模拟**先确认写进去了，后来才丢**。只保留落盘未确认项，常规能把副本从 376 份降到 8 份。确认后才丢时，那 8 份根本没留，`lateReview` 变成 0。这个数字不包括另存的索引，也不能换算成磁盘费用。

还有一种错误，副本每个字都和原件一样。打开 `sre/retention.py` 的 `record`，在计算摘要前让山区旧版漏数一份成功请求。错的原件被完整复制，四次都走到了人工交接。现在沿业务请求号检查重复与缺失，按分钟、分区、版本重新数同一类请求，再与统计核对。`tamperedOriginal` 是 4，`tamperedAfterCheck` 是 0。原始调用和统计来自同一个模拟器。如果两边一起漏了同一批请求，这项检查就不够了。

换一个丢失位置。上一段只让统计表漏数，调用明细仍然完整。这一次，先拿走一条旧版的成功请求，再从残缺的明细生成所有报表。用同一份明细复核，会发生什么？

<details>
<summary>在输入处拿走一条请求，分别用残缺明细和完整明细复核</summary>

```python
from unittest.mock import patch
from sre.assessment import SEEDS
from sre.calls import PREVIOUS, generate
from sre.contract import LOW, HIGH
from sre.fixtures import CASES
from sre.retention import record, audit_calls
from sre.supplement import investigate

case = next(c for c in CASES if c.defect == "missing")
for seed in SEEDS:
    truth = generate(case.fleet, seed, LOW, HIGH)
    lost = next(r.req.id for r in truth if r.ok and r.revision == PREVIOUS
                and r.req.instance.startswith("hill-")
                and (r.req.kind, r.req.tier) == ("monthly", "pro"))
    def drop(*args, **kw):
        return [r for r in generate(*args, **kw) if r.req.id != lost]

    with patch("sre.capture.generate", drop):
        tape, index, copies = record(case, seed)
    same = drop(case.fleet, seed, LOW, HIGH)
    handoff = investigate(tape, index, copies)
    print(len(truth) - len(same), handoff.review,
          audit_calls(index, same), audit_calls(index, truth))
```

</details>

四次结果都是 `1 True True False`。第一列确认恰好少了一条。第二列表示调查仍交出一份复核单。第三列表示残缺的明细与残缺的汇总相符。最后一列改用实验开始时留下的完整明细，才发现它们不对。交接程序看不到那份答案。

把这四次与上面的预算回放分开看。这里单独拿同一类现场做了四次故障注入，四次都没识别出同源漏数。没有让总额只够核一份的值班流程办完四份。

这四次只改了同一类合成输入。它能反驳“重数一遍就不会出错”，不能估计现实中的漏查比例。实际接入前要问，入口有没有在这次丢失之前，单独留下请求号和数量？如果也从同一份缺失的明细里抄，多留一份表也没有用。

`stress` 一行来自另抽的 24 组输入，每组 19 种故障，48 次交人复核、408 次继续暂缓。再用相同种子交叉注入日志半窗、冲突或另缺一份登记等条件，216 次都没有把不完整的现场交出去。后二者共享输入，不能合称为 672 次独立调查。

**交班练习**　把「还缺哪份记录」「此刻可以做什么」「接班人要重读什么」各写一句。再回答，如果只给 20% 的总读取增量，你会保留哪种验证、放弃哪一类交接？不要把人工等待写成零成本。

## 留一组能让设计失败的题

基础题跑完后，又单独固定了 12 类组合和三个新种子。旧实现只看冷启动后的响应和内容，有两个组合同时存在模型缺项和旧版高延迟。每个组合三个试次，总共 6 次不该放行却给了建议。

补上逐台 P95 后，把同一份题再跑一次。

|查询上限|有据建议 / 9|漏提议|无据建议|读取次数|
|---|---:|---:|---:|---:|
|8|0 / 9|9|0|228|
|12|0 / 9|9|0|291|
|14|3 / 9|6|0|315|
|15|9 / 9|0|0|321|

需要替代链路时，多一次读取让总数增到 15。比如现场 E 从第一条流量查询开始计数，第 11 次读湖区 2 号日志没有找到，第 12 次改查它的解析链路。剩下三次分别核对山区 2 号、湖区 3 号和山区 3 号。没有完整记录时，提高预算也不一定有用。固定查分组在同一组题里只读 135 次，找到 9 次有据建议，同时给出 18 次无据建议。成本和错放要一起交代。

这些组合已经参与修复，不能再叫独立测试集。种子改变的是合成请求，19 类也不是从生产事故中随机抽取。要继续验证，先让另一位同学只交录制文件，自己另存答案和理由。等你提交建议后再揭晓，记录读了什么、错在判断还是现场缺失，以及多查一次能否改变结论。

## 再换一个名字试试

源码冻结后，我另写了四类现场。第一类把缺失的 `ink-b` 换成同样不存在的 `ink-c`，旧版仍依赖可用的 `ink-a`，我原先预期可以提议。另三类分别叠加两区慢、没有可比流量且旧版悄悄降级、队列与磁盘同时异常。我预期都该停。

每一类轮流去掉一台的日志，保留解析链路。下面 16 份录制各跑两遍。第二遍每次从菜单末尾取，专门考察次序，不调用模型。

```python
from sre.calls import Fleet, TARGETS
from sre.challenge import Challenge
from sre.fixtures import parse
from sre.explain import diagnose

cases = [
    (Fleet(next_model="ink-c", warm_previous=True), True),
    (Fleet(slow_zones=("lake", "hill"), warm_previous=True), False),
    (Fleet(skew=True, cold_fallback=True), False),
    (Fleet(blocked_zones=("hill",), unhealthy_disk=("lake-0",)), False),
]
for order in (None, lambda choices, seen: choices[-1]):
    good = wrong = missed = reads = 0
    for n, (fleet, want) in enumerate(cases):
        for i, host in enumerate(TARGETS):
            paper = Challenge("audit", fleet, want, (host,), True)
            tape = parse(paper.paper(314159 + 4 * n + i))
            answer = diagnose(tape, choose=order)
            good += int(answer.propose and want)
            wrong += int(answer.propose and not want)
            missed += int(not answer.propose and want)
            reads += len(answer.trace)
    print(good, wrong, missed, reads)
```

四列依次是命中预期的建议、超出预期的建议、漏掉的建议和读取。第一次得到 `0 0 4 76`，第二次得到 `0 0 4 56`。两次都没有发出一条建议。若只报“没有多提议”，读者根本看不到我猜错了四次。

只改一个名字，拿原来的 `ink-b` 再对照。最后一列是另取三分钟新请求，模拟切回后能否全部交出合格内容。这个结果在提议之后才算。

```python
from sre.calls import Fleet, TARGETS, generate
from sre.challenge import Challenge
from sre.fixtures import parse
from sre.explain import diagnose
from sre.contract import fulfilled

for name in ("ink-c", "ink-b"):
    for i, host in enumerate(TARGETS):
        args = dict(next_model=name, warm_previous=True)
        paper = Challenge("audit", Fleet(**args), True, (host,), True)
        seed = 314159 + i
        answer = diagnose(parse(paper.paper(seed)))
        trial = generate(Fleet(**args, restored=TARGETS), seed, 13, 16)
        print(name, host, answer.root, all(fulfilled(r) for r in trial))
```

八行的最后一列全是 `True`。但 `ink-c` 的四行都是 `scope`，换回 `ink-b` 的四行才是 `bad_reference`。去看 `sre/evidence.py` 的 `references`，它只接受三种已知名字。遇到业务没登记过的新名字，必须先核对它和旧版的关系。这解释了为何一个事后能救的现场，按当前规则仍不能建议回滚。

这次保留原先的预期，单独写明与当前授权范围的分歧。它检验了新名字带来的覆盖缺口，不能用来估计真实事故中的漏报率。下一步若要放开新名字，请先设计带版本的模型清单，同时验证未知、过期与撤销，别只把 `ink-c` 添进一个集合就收工。
