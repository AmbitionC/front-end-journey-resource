轮到你接班。上一班只留了一句“卡那笔一直没消息”。请在本机完成两项交付，给仓库一份调阅记录，给资金同事一张未结清单。把证据和下一步写清楚，别人应该不用联系你就能复查。

## 第一次，从解压目录启动

先在[源码页](/project/return-agent/source)核对压缩包摘要。解压后用 Python 3.11 或更新版本。下面从包含 `return-agent` 的目录开始。如果机器上命令叫 `python3`，把示例里的 `python` 换成它即可。默认没有第三方依赖，不需要账户或模型。

```sh
cd return-agent
python -m unittest discover -s tests -v
python -m returns
python -m returns --case partial --inspect
```

查档包（`8969e11e9f5c` 开头）实跑 77 项测试。第一条测试命令末尾应有 `OK`。下面的金额来自合成订单，查渠道、复核和收回执都在本机模拟。

先保留这两次输出。在第一份里找到余额 22.91 元、卡 126.93 元。在第二份里圈出此前已退的 5 元。两份单的最终已退相同，本次卡指令金额相差 5 元。

## 第二次，自己花掉三次调阅机会

```sh
python -m returns --pick
```

第一次输入 `G1`，看到还缺 P2、P3、P4。第二次输入 `G2`，最后单独查 `U-P2`。确认是 B，且没有历史退款时，输入 `复核 B 14984`。这里的数字单位是分。输错件号、金额或只说“好”，都不会进入模拟结算。

再来一次。第二步查 `D-board`，之后直接回车。请把余款、还缺的两票以及最快补齐它们需要的钱写下来。用下面两条命令，找出一分钱就决定能不能继续查的边界。

```sh
python -m returns --budget 91
python -m returns --budget 92
```

第二条路先选 `G1`，再选 `D-board`。程序此时拿到 P1、P3，剩 43 分，缺 P2、P4。只剩一次查询，能同时拿两票的腕托册要 48 分。把为什么还差 5 分写进记录，先别加预算。

## 第三次，做一份不能通过的回放

```sh
python -m returns --record > evidence.json
python -m returns --replay evidence.json
```

下面的代码复制材料，只改新文件。它把 P2 从已经调到的资料里取走，不改仓库的应收清单。

```python
import json
from pathlib import Path

doc = json.loads(Path("evidence.json").read_text(encoding="utf-8"))
doc["rows"] = [r for r in doc["rows"] if r["ref"] != "P2"]
Path("short.json").write_text(json.dumps(doc), encoding="utf-8")
```

```sh
python -m returns --replay short.json
python -m returns --case conflict --record > dispute.json
python -m returns --replay dispute.json
```

第一份应该显示 `missing` 里有 P2，第二份在 `blocks` 里显示 `conflict/P3`。前者可补查，后者要先弄清为什么同版说法打架。回放只检查你交给它的材料，不能改变仓库或资金状态。即使自己把缺页补写成“已收”，它也不会给你创建任何付款指令。

## 第四次，把交班写到别人能继续

```sh
python -m returns --case pending --inspect
python -m returns --case rejected --inspect
python -m returns --case added --inspect
python -m returns --json > result.json
```

拿第一份练习写给同事，可以写成这样。

> K204，第二把键盘 B。版本 9，第一代键盘已回仓、腕托未寄注销，第二代两票均回仓。T17 已领取，T38 没有重复生成指令。余额已核 2291 分。卡原号 K204/B/card，12693 分，渠道仍在处理。请在 M918 下继续查原号。不要补发余额，也不要重新发起卡款。

再把情况改成第二份和第三份。卡拒绝时，交接单要区分未偿金额与已确认金额。审批后新增 P5 时，连本次两路指令都不应该出现。只有第三份，需要先回仓库追新增的票。

最后一条把网页用到的各组回放和对照重新生成到 `result.json`。其中 `counterexamples` 能找到固定顺序独赢的案例，`bench.open` 列出 12 种仍需人工接手的情况。

## 给面试官一次推翻你的机会

把自己最满意的成绩和最有力的反例放在同一页。先说明在什么条件下按缺页补查多办了 447 单，再让对方把返回机制换成整批缺失。解释为什么固定顺序这时反过来多办 90 单。

如果要再做一步，可以让人工接管成本随排队长度变化。先写下新业务目标和哪些订单绝不能自动放行，留一批没看过的订单，再做比较。交付里保留改前、改后的费用、办成数、积压数和错放数。只用你自己实际跑过的结果来写项目经历。

## 把预期先写下来，再改一个条件

快速复现只跑一张单、一个预算边界和一段对账。下面三题适合交给同伴选一题。先请他把预测写在纸上，再让他动手，最后才对照你的记录。

1. 把 `--pick` 的第二次调阅改成 `D-rest`。动手前算出恰好够用的最低预算，并用相邻两档金额复核。
2. 在[对账练习](/project/return-agent/article?chapter=rt-money)的查询超时例子里，把卡款的渠道受理改成 `pending`，仍然不交付回执。客服现在看见的记录和原题有哪些相同？验收者能看到的金额又有哪些不同？
3. 把[在途对照](/project/return-agent/article?chapter=rt-window)的现场输入改成 `later(group, seed=50319)`。先固定整机用规划、配件用规则的组合，然后比较它与全部用规则的成本和漏办数。只改测试批次，不许看完新结果再挑分组。

交付时附上自己改过的几行、第一次判断和真实输出。任一题做错，说明是哪项被忽略的假设改变了结果，比删掉第一次记录更有用。
