既然最后拍板的是确定性规则，为什么不把所有日志查一遍，再运行同一套判断？

这是个好对照。全量读一遍还省去了规划顺序的复杂度。我们真的写了这个版本，然后和按需取证放到同一批现场。先看它们做出的决定，再看查了多少次。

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
