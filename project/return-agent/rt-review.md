两位客服各自核对了四张票。T17 先点同意，T38 慢了几毫秒。两人都看见顾客还有 149.84 元可退。

如果程序给每个工单各发一个唯一流水号，两个请求都会是第一次。渠道没有理由把它们识别成重复。

## 唯一性应该放在哪里

一张工单描述谁在跟进。同一件货从不同窗口进来，会有多张工单。能领取的权益却只有一份。这个模拟文件只保存一张订单，所以 `claims` 表以件号为主键。扩成多订单库时，必须把商户与订单范围放回唯一约束里。

还要分清两个不同的重复。

- T17 提交了，返回结果时进程退出。重放同一份批准，应该拿到原来的指令号。
- T38 有另一份批准，试图重复领取 B。即使当时看到的金额相同，也只能返回已被领取。

```python
from returns.ledger import Ledger, Refused
from returns.orders import manifest_book, lookup, setup, approve_all

book = manifest_book()
with Ledger() as d:
    setup(d, book, (0, 0))
    first, second = approve_all(d, book, lookup(book), 2)
    ids = d.reserve(first)
    print(ids == d.reserve(first))
    try:
        d.reserve(second)
    except Refused as err:
        print(err)
    print(len(d.log("B", "reserved")))
```

你会看到 `True`、`owned` 和 `1`。同一份批准可以重读，第二份没有另开指令。上面的例子刻意按次序执行，方便理解。如果要真正让两个连接一起抢，看 `tests/test_deal.py` 的 `test_concurrent_tickets_one_entitlement`。两个线程各自打开同一个文件，在同一处等齐，再同时尝试领取。

## 批准之后，现场还会变化

模拟复核保存的是当时完整的事实。包括清单版本、正式意向、每张票的身份和状态、历史已退之后每一路还应退多少，以及这份同意在哪一槽到期。真正占用时，在同一个写事务里重读当前记录。

```sh
python -m returns --case added --inspect
python -m returns --case withdrawn --inspect
python -m returns --case expired --inspect
```

第一条在版本 9 批准后多出 P5，当前版本 10 还没有重新封单。第二条里顾客正式改回换货。第三条把时钟推到到期边界。三个现场都不应出现 `reserved` 事件。

再设想顾客先撤回，随后又同意。最后一个词重新变成“退款”，为什么还要重审？因为新一轮意向可能对应之后才发出的替换件。保留单调递增的版本，可以识别内容看上去绕回原点、事实上已经变化的情况。

## 第二条写坏了会留下半张申请吗

`returns/storage.py` 使用 [SQLite 的立即写事务](https://www.sqlite.org/lang_transaction.html)。先取得写入机会，再检查旧审批和当前余额。一个事务里同时落下三样东西。

1. B 已被哪份批准领取。
2. 余额与银行卡各自的待发指令。
3. 领取成功的审计记录。

`tests/test_deal.py` 在第二路插入时让数据库主动报错。测试逐表确认领取记录为零、待发指令为零、审计中也没有虚假的成功。撤去故障后，原批准还在有效期内，就可以重新领取。

这和[事务发件箱](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)处理的本地一致性问题相近。写入指令代表系统有一项必须继续处理的义务。下一章专门处理写入已经成功、渠道也确实给了钱，但程序没有来得及告诉客服的那一小段时间。
